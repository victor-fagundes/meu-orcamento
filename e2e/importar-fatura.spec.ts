import { expect, test, type Page } from "@playwright/test";
import { desativarCartao } from "./apoio/dados";
import { CABECALHO, FATURA_F, LINHAS_F, PAGINA_1 } from "./apoio/fatura-f";
import { pdfComLinhas, pdfComPaginas } from "./apoio/pdf";

test.describe.configure({ mode: "default", timeout: 120_000 });

const CARTAO = "Cartao fatura 050";

async function entrar(page: Page) {
  await page.goto("/login");
  if (page.url().includes("/app/")) return;
  await page.locator('input[name="email"]').fill("demo@local.test");
  await page.locator('input[name="password"]').fill("demo1234");
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL("**/app/**");
}

async function garantirCartao(page: Page) {
  await page.goto("/app/ajustes/cartoes");
  await expect(page.getByRole("button", { name: "Adicionar cartão" })).toBeVisible();
  if ((await page.getByText(CARTAO).count()) > 0) return;
  await page.getByRole("button", { name: "Adicionar cartão" }).click();
  const painel = page.getByRole("dialog", { name: "Adicionar cartão" });
  await painel.getByLabel("Apelido").fill(CARTAO);
  await painel.getByRole("button", { name: "Salvar" }).click();
  await expect(painel).toHaveCount(0);
}

async function abrirPrevia(page: Page, linhas: string[]) {
  await entrar(page);
  await garantirCartao(page);
  await page.goto("/app/ajustes/importar-fatura");
  await page.getByLabel("Cartão destino *").selectOption({ label: CARTAO });
  await page.locator('input[type="file"]').setInputFiles({
    name: "fatura.pdf",
    mimeType: "application/pdf",
    buffer: pdfComLinhas([CABECALHO, ...linhas]),
  });
  await expect(campo(page, 1)).toBeVisible({ timeout: 30_000 });
}

function campo(page: Page, n: number) {
  return page.getByLabel(`Valor da linha ${n}`);
}

function linha(page: Page, n: number) {
  return page.getByRole("row").filter({ has: campo(page, n) });
}

async function digitar(page: Page, n: number, texto: string) {
  await campo(page, n).fill(texto);
  await campo(page, n).blur();
}

async function confirmar(page: Page) {
  await page.getByRole("button", { name: "Confirmar importação do PDF" }).click();
}

test("CA1: formata ao sair e grava 123456 centavos", async ({ page }) => {
  const descricao = `MERCADO UM ${Date.now()}`;
  await abrirPrevia(page, [`12/11/2026 ${descricao} 186,40`]);
  await expect(campo(page, 1)).toHaveValue("R$ 186,40");
  await campo(page, 1).fill("186,");
  await expect(campo(page, 1)).toHaveValue("186,");
  await expect(linha(page, 1).getByRole("alert")).toHaveCount(0);
  await campo(page, 1).fill("1.234,56");
  await campo(page, 1).blur();
  await expect(campo(page, 1)).toHaveValue("R$ 1.234,56");
  await confirmar(page);
  await expect(page.getByText("PDF: importados 1 · ignorados 0 · rejeitados 0")).toBeVisible();
  await page.goto("/app/lancamentos?mes=2026-11");
  await expect(page.getByRole("row").filter({ hasText: descricao })).toContainText("R$ 1.234,56");
});

test("CA2: cada entrada dá o resultado previsto ao sair", async ({ page }) => {
  await abrirPrevia(page, ["12/11/2026 MERCADO ENTRADAS DE VALOR 186,40"]);
  for (const [texto, erro] of [
    ["", "Informe o valor."],
    ["abc", "Valor inválido."],
    ["186,", "Valor inválido."],
    ["186.40", "Valor inválido."],
    ["0", "O valor precisa ser diferente de zero."],
  ] as const) {
    await digitar(page, 1, texto);
    await expect(linha(page, 1).getByRole("alert")).toHaveText(erro);
    await expect(campo(page, 1)).toHaveValue(texto);
  }
  await digitar(page, 1, "1.234");
  await expect(campo(page, 1)).toHaveValue("R$ 1.234,00");
  await expect(linha(page, 1).getByRole("alert")).toHaveCount(0);
});

test("CA3: estorno mostra sinal no campo e no Status", async ({ page }) => {
  await abrirPrevia(page, ["12/11/2026 ESTORNO DA LOJA CENTRAL 20,00-"]);
  await expect(campo(page, 1)).toHaveValue("−R$ 20,00");
  await expect(linha(page, 1).getByRole("cell").last()).toHaveText("−R$ 20,00");
  await campo(page, 1).focus();
  await campo(page, 1).blur();
  await expect(linha(page, 1)).toContainText("estorno");
  await digitar(page, 1, "40,00");
  await expect(linha(page, 1).getByRole("cell").nth(4)).not.toContainText("estorno");
  await digitar(page, 1, "-40,00");
  await expect(campo(page, 1)).toHaveValue("−R$ 40,00");
  await confirmar(page);
  await expect(page.getByText("PDF: importados 0 · ignorados 1 · rejeitados 0")).toBeVisible();
});

test("CA4: inválida conta como ignorada; a data não a reativa; corrigida volta", async ({ page }) => {
  const linhas = ["12/11/2026 MERCADO PRIMEIRA COMPRA 10,00", "13/11/2026 MERCADO SEGUNDA COMPRA 20,00"];
  await abrirPrevia(page, linhas);
  await digitar(page, 2, "abc");
  await linha(page, 2).locator('input[type="date"]').fill("2026-11-20");
  await expect(linha(page, 2).getByRole("alert")).toHaveText("Valor inválido.");
  await confirmar(page);
  await expect(page.getByText("PDF: importados 1 · ignorados 1 · rejeitados 0")).toBeVisible();

  await abrirPrevia(page, linhas);
  await digitar(page, 2, "abc");
  await digitar(page, 2, "30,00");
  await confirmar(page);
  await expect(page.getByText("PDF: importados 2 · ignorados 0 · rejeitados 0")).toBeVisible();
});

test("desmarcada continua desmarcada depois de corrigida; confirmar lê o campo em edição", async ({ page }) => {
  await abrirPrevia(page, ["12/11/2026 MERCADO DESMARCADO AQUI 10,00", "13/11/2026 MERCADO EM EDICAO 20,00"]);
  await linha(page, 1).getByRole("checkbox").uncheck();
  await digitar(page, 1, "abc");
  await digitar(page, 1, "30,00");
  await expect(linha(page, 1).getByRole("checkbox")).not.toBeChecked();
  await campo(page, 2).fill("abc");
  await confirmar(page);
  await expect(page.getByText("PDF: importados 0 · ignorados 2 · rejeitados 0")).toBeVisible();
});

async function enviarPdf(page: Page, cartao: string, paginas: readonly (readonly string[])[]) {
  await page.goto("/app/ajustes/importar-fatura");
  await page.getByLabel("Cartão destino *").selectOption({ label: cartao });
  await page.locator('input[type="file"]').setInputFiles({
    name: "fatura.pdf",
    mimeType: "application/pdf",
    buffer: pdfComPaginas(paginas),
  });
}

async function criarCartao(page: Page): Promise<string> {
  const apelido = `Fatura 052 ${Date.now()}`;
  const resposta = await page.request.post("/api/v1/cartoes", {
    data: { apelido, diaFechamento: 2, diaVencimento: 9, instituicao: "Teste", ultimos4: "0520" },
  });
  expect(resposta.ok()).toBeTruthy();
  return apelido;
}

async function doCartao(page: Page, apelido: string, competencia: string) {
  const resposta = await page.request.get(`/api/v1/lancamentos?competencia=${competencia}`);
  const { lancamentos } = (await resposta.json()) as {
    lancamentos: { descricao: string; valorCentavos: number; cartaoApelido: string | null }[];
  };
  return lancamentos.filter((l) => l.cartaoApelido === apelido);
}

test("052 CA12: importa F inteira no cartão escolhido e a conta B não vê", async ({ page, browser }) => {
  await entrar(page);
  const apelido = await criarCartao(page);
  try {
    await enviarPdf(page, apelido, FATURA_F);
    await expect(page.getByText(/confiança 100% · 7 linha\(s\) ativas/)).toBeVisible({ timeout: 30_000 });
    for (const [i, [data, descricao]] of LINHAS_F.entries()) {
      await expect(linha(page, i + 1).locator('input[type="date"]')).toHaveValue(data);
      await expect(linha(page, i + 1).locator(`input[title="${descricao}"]`)).toHaveValue(descricao);
    }
    await expect(linha(page, 8).getByRole("checkbox")).not.toBeChecked();
    await expect(linha(page, 8).getByRole("cell").last()).toHaveText("Ignorada");
    await confirmar(page);
    await expect(page.getByText("PDF: importados 7 · ignorados 1 · rejeitados 0")).toBeVisible();

    const gravados = await doCartao(page, apelido, "2026-06");
    expect(gravados).toHaveLength(7);
    expect(gravados.reduce((total, l) => total + l.valorCentavos, 0)).toBe(152471);

    const outra = await browser.newContext();
    const contaB = await outra.newPage();
    const cadastro = await contaB.request.post("/api/auth/sign-up/email", {
      headers: { origin: "http://localhost:3000" },
      data: { name: "Conta B", email: `b-${Date.now()}@test.local`, password: "senha-de-teste" },
    });
    expect(cadastro.ok()).toBeTruthy();
    const deB = await contaB.request.get("/api/v1/lancamentos?competencia=2026-06");
    expect(((await deB.json()) as { lancamentos: unknown[] }).lancamentos).toEqual([]);
    await outra.close();
  } finally {
    await desativarCartao(page, apelido);
  }
});

test("052 CA7: a tela mostra a linha 120", async ({ page }) => {
  await entrar(page);
  const apelido = await criarCartao(page);
  try {
    const paginas = Array.from({ length: 4 }, (_, p) =>
      Array.from({ length: 30 }, (__, i) => {
        const n = p * 30 + i + 1;
        return `10/05/2026 COMPRA ${n} ${(n / 100).toFixed(2).replace(".", ",")}`;
      }),
    );
    await enviarPdf(page, apelido, paginas);
    await expect(page.getByText(/120 linha\(s\) ativas/)).toBeVisible({ timeout: 30_000 });
    await expect(campo(page, 120)).toHaveValue("R$ 1,20");
    await expect(campo(page, 121)).toHaveCount(0);
  } finally {
    await desativarCartao(page, apelido);
  }
});

test("052 CA9 e CA11: inválida avisa e volta ao corrigir; IOF ignorada pode ser marcada", async ({ page }) => {
  await entrar(page);
  const apelido = await criarCartao(page);
  try {
    await enviarPdf(page, apelido, [
      [CABECALHO, PAGINA_1[0], PAGINA_1[1], "10/05/2026 LOJA 10,00 55,30", "11/05/2026 IOF 3,20"],
    ]);
    await expect(page.getByText(/confiança 67%/)).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText("Confiança baixa — revise cada linha antes de confirmar.")).toBeVisible();
    await expect(linha(page, 3).getByRole("cell").last()).toHaveText("Valor inválido");
    await digitar(page, 3, "55,30");
    await expect(linha(page, 3).getByRole("cell").last()).toHaveText("R$ 55,30");
    await expect(linha(page, 4).getByRole("checkbox")).not.toBeChecked();
    await linha(page, 4).getByRole("checkbox").check();
    await confirmar(page);
    await expect(page.getByText("PDF: importados 4 · ignorados 0 · rejeitados 0")).toBeVisible();
    const gravados = await doCartao(page, apelido, "2026-06");
    expect(gravados.map((l) => l.valorCentavos).sort((a, b) => a - b)).toEqual([320, 4505, 5530, 15090]);
  } finally {
    await desativarCartao(page, apelido);
  }
});

test("052 CA10: PDF com texto e sem compras não abre a prévia", async ({ page }) => {
  await entrar(page);
  const apelido = await criarCartao(page);
  try {
    await enviarPdf(page, apelido, [[CABECALHO, "Total da fatura 1.524,71"]]);
    await expect(
      page.getByText("Nenhuma compra encontrada neste PDF. Confira o arquivo ou lance manualmente."),
    ).toBeVisible({ timeout: 30_000 });
    await expect(page.getByRole("table")).toHaveCount(0);
  } finally {
    await desativarCartao(page, apelido);
  }
});

test("052 T7a: falha ao gravar mostra a mensagem, mantém a prévia e não grava nada", async ({ page }) => {
  await entrar(page);
  const apelido = await criarCartao(page);
  try {
    await enviarPdf(page, apelido, FATURA_F);
    await expect(campo(page, 5)).toBeVisible({ timeout: 30_000 });
    // Maior que o inteiro do banco: força o erro na gravação.
    await digitar(page, 5, "99.999.999,99");
    await confirmar(page);
    await expect(page.getByText("Não foi possível importar a fatura. Nada foi gravado.")).toBeVisible();
    await expect(campo(page, 1)).toBeVisible();
    expect(await doCartao(page, apelido, "2026-06")).toEqual([]);
  } finally {
    await desativarCartao(page, apelido);
  }
});
