import { expect, test, type Page } from "@playwright/test";
import { desativarCartao } from "./apoio/dados";
import { CABECALHO, FATURA_F, LINHAS_F, PAGINA_1 } from "./apoio/fatura-f";
import { FATURA_I, LINHAS_I } from "./apoio/fatura-i";
import { FATURA_J, FATURA_J_SEM_CABECALHO, LINHAS_J } from "./apoio/fatura-j";
import { pdfComLinhas, pdfComPaginas } from "./apoio/pdf";

test.describe.configure({ mode: "default", timeout: 120_000 });

async function entrar(page: Page) {
  await page.goto("/login");
  if (page.url().includes("/app/")) return;
  await page.locator('input[name="email"]').fill("demo@local.test");
  await page.locator('input[name="password"]').fill("demo1234");
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL("**/app/**");
}

const criados: string[] = [];

test.afterEach(async ({ page }) => {
  for (const apelido of criados.splice(0)) await desativarCartao(page, apelido);
});

/** Cartão próprio a cada prévia: as mesmas linhas no mesmo cartão são duplicatas (054). */
async function abrirPrevia(page: Page, linhas: string[]) {
  await entrar(page);
  const apelido = await criarCartao(page);
  criados.push(apelido);
  await page.goto("/app/ajustes/importar-fatura");
  await page.getByLabel("Cartão destino *").selectOption({ label: apelido });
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
  // O cartão fecha no dia 2: 12/11 vai para a fatura de dezembro.
  await page.goto("/app/lancamentos?mes=2026-12");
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

async function criarCartao(page: Page, diaFechamento = 2): Promise<string> {
  const apelido = `Fatura 052 ${Date.now()}-${criados.length}`;
  const resposta = await page.request.post("/api/v1/cartoes", {
    data: { apelido, diaFechamento, diaVencimento: 9, instituicao: "Teste", ultimos4: "0520" },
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

const CONFIRMAR = "Confirmar importação do PDF";

function caixa(page: Page, n: number) {
  return linha(page, n).getByRole("checkbox");
}

function situacao(page: Page, n: number) {
  return linha(page, n).getByRole("cell").last();
}

async function novoCartao(page: Page, diaFechamento?: number): Promise<string> {
  const apelido = await criarCartao(page, diaFechamento);
  criados.push(apelido);
  return apelido;
}

async function importarF(page: Page, cartao: string) {
  await enviarPdf(page, cartao, FATURA_F);
  await expect(page.getByText(/7 linha\(s\) ativas/)).toBeVisible({ timeout: 30_000 });
  await confirmar(page);
  await expect(page.getByText("PDF: importados 7 · ignorados 1 · rejeitados 0", { exact: true })).toBeVisible();
}

test("054 CA1 e CA2: a mesma fatura vem desmarcada; importar mesmo assim grava só a marcada", async ({ page }) => {
  await entrar(page);
  const cartao = await novoCartao(page);
  await importarF(page, cartao);

  await enviarPdf(page, cartao, FATURA_F);
  const resumo = page.getByText("7 compras desta fatura já estão neste cartão e vieram desmarcadas.");
  await expect(resumo).toBeVisible({ timeout: 30_000 });
  for (let n = 1; n <= 7; n += 1) {
    await expect(situacao(page, n)).toHaveText("Duplicata");
    await expect(caixa(page, n)).not.toBeChecked();
  }
  await expect(situacao(page, 8)).toHaveText("Ignorada");
  await confirmar(page);
  await expect(page.getByText("PDF: importados 0 · ignorados 1 · rejeitados 0 · duplicatas 7")).toBeVisible();
  expect(await doCartao(page, cartao, "2026-06")).toHaveLength(7);

  await enviarPdf(page, cartao, FATURA_F);
  await expect(resumo).toBeVisible({ timeout: 30_000 });
  await caixa(page, 1).check();
  await expect(situacao(page, 1)).toHaveText("Duplicata · será importada");
  await confirmar(page);
  await expect(page.getByText("PDF: importados 1 · ignorados 1 · rejeitados 0 · duplicatas 6")).toBeVisible();
  const gravados = await doCartao(page, cartao, "2026-06");
  expect(gravados).toHaveLength(8);
  expect(gravados.reduce((total, l) => total + l.valorCentavos, 0)).toBe(167561);
});

test("054 CA3 e CA4: outro cartão avisa; trocar o cartão refaz a comparação e tira o pedido", async ({ page }) => {
  await entrar(page);
  const x = await novoCartao(page);
  const y = await novoCartao(page);
  // Compras só deste teste: F já está em cartões de outros testes da mesma conta.
  const marca = Date.now();
  const paginas = [[CABECALHO, `10/05/2026 ALFA ${marca} 150,90`, `11/05/2026 BETA ${marca} 45,05`]];
  await enviarPdf(page, x, paginas);
  await expect(campo(page, 2)).toBeVisible({ timeout: 30_000 });
  await confirmar(page);
  await expect(page.getByText(/importados 2/)).toBeVisible();

  await enviarPdf(page, y, paginas);
  const aviso = page.getByText(`Todas as compras desta fatura já estão no cartão ${x}. Confira o cartão antes de confirmar.`);
  await expect(aviso).toBeVisible({ timeout: 30_000 });
  await expect(caixa(page, 1)).toBeChecked();

  const seletor = page.getByLabel("Cartão destino *");
  await seletor.selectOption({ label: x });
  await expect(situacao(page, 1)).toHaveText("Duplicata");
  await expect(situacao(page, 2)).toHaveText("Duplicata");
  await expect(aviso).toHaveCount(0);
  await caixa(page, 1).check();
  await seletor.selectOption({ label: y });
  await expect(aviso).toBeVisible();
  await expect(situacao(page, 1)).toHaveText("R$ 150,90");
  await seletor.selectOption({ label: x });
  await expect(situacao(page, 1)).toHaveText("Duplicata");
  await expect(caixa(page, 1)).not.toBeChecked();
});

test("054 CA8: editar o valor refaz a comparação; resumo no singular; confirmar logo após editar", async ({ page }) => {
  await entrar(page);
  const cartao = await novoCartao(page);
  const paginas = [[CABECALHO, `10/05/2026 ALFA ${Date.now()} 150,90`]];
  await enviarPdf(page, cartao, paginas);
  await expect(campo(page, 1)).toBeVisible({ timeout: 30_000 });
  await confirmar(page);
  await expect(page.getByText("PDF: importados 1 · ignorados 0 · rejeitados 0", { exact: true })).toBeVisible();

  await enviarPdf(page, cartao, paginas);
  const resumo = page.getByText("1 compra desta fatura já está neste cartão e veio desmarcada.");
  await expect(resumo).toBeVisible({ timeout: 30_000 });
  await digitar(page, 1, "150,91");
  await expect(situacao(page, 1)).toHaveText("R$ 150,91");
  await expect(caixa(page, 1)).toBeChecked();
  await expect(resumo).toHaveCount(0);
  await digitar(page, 1, "150,90");
  await expect(situacao(page, 1)).toHaveText("Duplicata");
  await expect(caixa(page, 1)).not.toBeChecked();
  // Sem esperar a comparação: o clique não se perde.
  await campo(page, 1).fill("150,91");
  await confirmar(page);
  await expect(page.getByText("PDF: importados 1 · ignorados 0 · rejeitados 0", { exact: true })).toBeVisible();
  const valores = (await doCartao(page, cartao, "2026-06")).map((l) => l.valorCentavos).sort();
  expect(valores).toEqual([15090, 15091]);
});

test("054: erro na comparação bloqueia o confirmar até tentar de novo", async ({ page }) => {
  await entrar(page);
  const cartao = await novoCartao(page);
  await page.goto("/app/ajustes/importar-fatura");
  let chamadas = 0;
  await page.route("**/app/ajustes/importar-fatura", async (rota) => {
    if (rota.request().method() !== "POST") return rota.continue();
    chamadas += 1;
    // 1ª chamada lê o PDF; a 2ª é a comparação.
    return chamadas === 2 ? rota.abort() : rota.continue();
  });
  await page.getByLabel("Cartão destino *").selectOption({ label: cartao });
  await page.locator('input[type="file"]').setInputFiles({
    name: "fatura.pdf",
    mimeType: "application/pdf",
    buffer: pdfComPaginas([[CABECALHO, PAGINA_1[0]]]),
  });
  const erro = page.getByText("Não foi possível comparar com os lançamentos já gravados. Tente de novo.");
  await expect(erro).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("button", { name: CONFIRMAR })).toBeDisabled();
  await page.getByRole("button", { name: "Tentar de novo" }).click();
  await expect(erro).toHaveCount(0);
  await expect(page.getByRole("button", { name: CONFIRMAR })).toBeEnabled();
  await confirmar(page);
  await expect(page.getByText(/importados 1/)).toBeVisible();
});

test("054: em 390 px os avisos cabem na tela", async ({ page }) => {
  await entrar(page);
  const cartao = await novoCartao(page);
  await importarF(page, cartao);
  await page.setViewportSize({ width: 390, height: 844 });
  await enviarPdf(page, cartao, FATURA_F);
  const resumo = page.getByText("7 compras desta fatura já estão neste cartão e vieram desmarcadas.");
  await expect(resumo).toBeVisible({ timeout: 30_000 });
  const faixa = await resumo.boundingBox();
  expect(faixa!.x).toBeGreaterThanOrEqual(0);
  expect(faixa!.x + faixa!.width).toBeLessThanOrEqual(390);
});

/** Segura a próxima chamada ao servidor (a comparação) por esse tempo. */
async function atrasarProxima(page: Page, ms: number) {
  let usada = false;
  await page.route("**/app/ajustes/importar-fatura", async (rota) => {
    if (rota.request().method() === "POST" && !usada) {
      usada = true;
      await new Promise((resolve) => setTimeout(resolve, ms));
    }
    await rota.continue();
  });
}

async function centroDoConfirmar(page: Page) {
  const botao = page.getByRole("button", { name: CONFIRMAR });
  await botao.scrollIntoViewIfNeeded();
  const caixaDoBotao = (await botao.boundingBox())!;
  return { x: caixaDoBotao.x + caixaDoBotao.width / 2, y: caixaDoBotao.y + caixaDoBotao.height / 2 };
}

/** Aperta o mouse, espera e só depois solta, sem mover o ponteiro. */
async function cliqueEmDoisTempos(page: Page, esperaMs: number) {
  const { x, y } = await centroDoConfirmar(page);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.waitForTimeout(esperaMs);
  await page.mouse.up();
}

/** Prévia com uma compra que já está no cartão: o resumo aparece e some conforme a edição. */
async function previaComDuplicata(page: Page) {
  await entrar(page);
  const cartao = await novoCartao(page);
  const paginas = [[CABECALHO, `10/05/2026 ALFA ${Date.now()} 150,90`]];
  await enviarPdf(page, cartao, paginas);
  await expect(campo(page, 1)).toBeVisible({ timeout: 30_000 });
  await confirmar(page);
  await expect(page.getByText(/importados 1/)).toBeVisible();
  await enviarPdf(page, cartao, paginas);
  await expect(situacao(page, 1)).toHaveText("Duplicata", { timeout: 30_000 });
}

for (const [caso, texto, atraso, espera, relatorio] of [
  ["comparação ainda em andamento ao soltar", "150,91", 2000, 400, "PDF: importados 1 · ignorados 0 · rejeitados 0"],
  ["comparação termina antes de soltar", "150,91", 0, 2000, "PDF: importados 1 · ignorados 0 · rejeitados 0"],
  ["valor inválido, que abre a linha de erro", "abc", 2000, 400, "PDF: importados 0 · ignorados 1 · rejeitados 0"],
] as const) {
  test(`054: o clique em Confirmar logo após editar não se perde (${caso})`, async ({ page }) => {
    if (texto === "abc") await abrirPrevia(page, ["12/11/2026 MERCADO EM EDICAO 20,00"]);
    else await previaComDuplicata(page);
    await expect(page.getByText("Comparando com os lançamentos já gravados…")).toHaveCount(0);
    await atrasarProxima(page, atraso);
    await campo(page, 1).fill(texto);
    await cliqueEmDoisTempos(page, espera);
    await expect(page.getByText(relatorio, { exact: true })).toBeVisible({ timeout: 15_000 });
  });
}

test("054: o botão não se move durante a comparação", async ({ page }) => {
  await previaComDuplicata(page);
  await atrasarProxima(page, 3000);
  const antes = await page.getByRole("button", { name: CONFIRMAR }).evaluate((b) => b.getBoundingClientRect().top + scrollY);
  await digitar(page, 1, "150,91");
  await expect(page.getByText("Comparando com os lançamentos já gravados…")).toBeVisible();
  const durante = await page.getByRole("button", { name: CONFIRMAR }).evaluate((b) => b.getBoundingClientRect().top + scrollY);
  expect(durante).toBe(antes);
  await expect(page.getByText("Comparando com os lançamentos já gravados…")).toHaveCount(0, { timeout: 15_000 });
});

const CAMPO_MES = "Mês desta fatura *";
const ERRO_MES = "Escolha o mês desta fatura.";

function campoMes(page: Page) {
  return page.getByLabel(CAMPO_MES);
}

/** Opções que a pessoa pode escolher, sem o texto de vazio. */
async function opcoesDoMes(page: Page): Promise<string[]> {
  return campoMes(page).locator("optgroup option").allTextContents();
}

async function soParcela(page: Page, cartao: string, data = "10/05/2026") {
  const descricao = `LOJA ZETA ${Date.now()}`;
  await enviarPdf(page, cartao, [[CABECALHO, `${data} ${descricao} 02/03 33,33`]]);
  await expect(campoMes(page)).toBeVisible({ timeout: 30_000 });
  return descricao;
}

test("055 CA11: fatura só de parcelas pede o mês, e sem ele não importa", async ({ page }) => {
  const erros: string[] = [];
  // Arquivo que falta (favicon) não é erro da tela.
  page.on("console", (m) => m.type() === "error" && !m.text().startsWith("Failed to load") && erros.push(m.text()));
  page.on("pageerror", (e) => erros.push(e.message));
  await entrar(page);
  const cartao = await novoCartao(page, 20);
  const descricao = await soParcela(page, cartao);
  await expect(campoMes(page)).toHaveValue("");
  await expect(campoMes(page).locator("option").first()).toHaveText("Escolha o mês");
  expect(await opcoesDoMes(page)).toEqual(["maio de 2026", "junho de 2026", "julho de 2026"]);
  await expect(page.getByText("Esta fatura só tem parcelas. Confirme o mês para importar.")).toBeVisible();

  await confirmar(page);
  await expect(page.getByRole("alert").filter({ hasText: ERRO_MES })).toBeVisible();
  await expect(campoMes(page)).toHaveAttribute("aria-invalid", "true");
  await expect(campoMes(page)).toBeFocused();
  for (const mes of ["2026-05", "2026-06", "2026-07"]) expect(await doCartao(page, cartao, mes)).toEqual([]);

  await campoMes(page).selectOption({ label: "junho de 2026" });
  await expect(page.getByText(ERRO_MES)).toHaveCount(0);
  await confirmar(page);
  await expect(page.getByText("PDF: importados 1 · ignorados 0 · rejeitados 0", { exact: true })).toBeVisible();
  expect(await doCartao(page, cartao, "2026-06")).toMatchObject([{ descricao, valorCentavos: 3333 }]);
  expect(await doCartao(page, cartao, "2026-05")).toEqual([]);
  expect(erros).toEqual([]);
});

test("055 CA11: cartão com fechamento 5 tem as suas opções", async ({ page }) => {
  await entrar(page);
  const cinco = await novoCartao(page, 5);
  await soParcela(page, cinco);
  expect(await opcoesDoMes(page)).toEqual(["junho de 2026", "julho de 2026", "agosto de 2026"]);
});

test("055 CA24: com referência não há campo; a parcela aparece em junho, não em maio", async ({ page }) => {
  await entrar(page);
  const cartao = await novoCartao(page, 20);
  const descricao = `LOJA ZETA ${Date.now()}`;
  await enviarPdf(page, cartao, [
    [CABECALHO, "10/06/2026 MERCADO ALFA 150,90", `10/05/2026 ${descricao} 02/03 33,33`],
  ]);
  await expect(campo(page, 2)).toBeVisible({ timeout: 30_000 });
  await expect(campoMes(page)).toHaveCount(0);
  await confirmar(page);
  await expect(page.getByText("PDF: importados 2 · ignorados 0 · rejeitados 0", { exact: true })).toBeVisible();
  await page.goto("/app/lancamentos?mes=2026-06");
  const naLista = page.getByRole("row").filter({ hasText: descricao });
  await expect(naLista).toContainText("R$ 33,33");
  // A fatura aparece ao abrir o lançamento (066, R2).
  await naLista.click();
  await expect(page.getByRole("dialog", { name: "Editar lançamento" })).toContainText("Fatura 06/2026");
  await page.goto("/app/lancamentos?mes=2026-05");
  await expect(page.getByRole("heading").first()).toBeVisible();
  await expect(page.getByRole("row").filter({ hasText: descricao })).toHaveCount(0);
});

test("055 CA28: o mês refaz a comparação; trocar o cartão ou o PDF limpa a escolha", async ({ page }) => {
  await entrar(page);
  const x = await novoCartao(page, 20);
  const y = await novoCartao(page, 20);
  const descricao = `LOJA ZETA ${Date.now()}`;
  await enviarPdf(page, x, [[CABECALHO, `10/05/2026 ${descricao} 01/03 33,34`]]);
  await expect(campo(page, 1)).toBeVisible({ timeout: 30_000 });
  await confirmar(page);
  await expect(page.getByText(/importados 3/)).toBeVisible();

  const pagina = [[CABECALHO, `10/06/2026 ${descricao} 02/03 33,33`]];
  await enviarPdf(page, x, pagina);
  await expect(campoMes(page)).toBeVisible({ timeout: 30_000 });
  await expect(situacao(page, 1)).toHaveText("R$ 33,33");
  await campoMes(page).selectOption({ label: "junho de 2026" });
  await expect(situacao(page, 1)).toHaveText("Duplicata");
  await campoMes(page).selectOption({ label: "julho de 2026" });
  await expect(situacao(page, 1)).toHaveText("R$ 33,33");
  await campoMes(page).selectOption({ label: "junho de 2026" });
  await expect(situacao(page, 1)).toHaveText("Duplicata");

  await page.getByLabel("Cartão destino *").selectOption({ label: y });
  await expect(campoMes(page)).toHaveValue("");
  await expect(situacao(page, 1)).toHaveText("R$ 33,33");
  await campoMes(page).selectOption({ label: "junho de 2026" });
  await page.locator('input[type="file"]').setInputFiles({
    name: "fatura.pdf",
    mimeType: "application/pdf",
    buffer: pdfComPaginas(pagina),
  });
  await expect(campoMes(page)).toHaveValue("", { timeout: 30_000 });

  await page.getByLabel("Cartão destino *").selectOption({ label: x });
  await campoMes(page).selectOption({ label: "junho de 2026" });
  await confirmar(page);
  await expect(page.getByText("PDF: importados 0 · ignorados 0 · rejeitados 0 · duplicatas 1")).toBeVisible();
});

test("055: editar a data tira a escolha que saiu das opções; desmarcar a parcela esconde o campo e guarda o mês", async ({ page }) => {
  await entrar(page);
  const cartao = await novoCartao(page, 20);
  await soParcela(page, cartao);
  await campoMes(page).selectOption({ label: "junho de 2026" });
  await caixa(page, 1).uncheck();
  await expect(campoMes(page)).toHaveCount(0);
  await caixa(page, 1).check();
  await expect(campoMes(page)).toHaveValue("2026-06");
  await linha(page, 1).locator('input[type="date"]').fill("2026-09-10");
  await expect(campoMes(page)).toHaveValue("");
  expect(await opcoesDoMes(page)).toEqual(["setembro de 2026", "outubro de 2026", "novembro de 2026"]);
});

test("055: em 390 px o campo cabe na tela e funciona pelo teclado", async ({ page }) => {
  await entrar(page);
  const cartao = await novoCartao(page, 20);
  await page.setViewportSize({ width: 390, height: 844 });
  await soParcela(page, cartao);
  const caixaDoCampo = (await campoMes(page).boundingBox())!;
  expect(caixaDoCampo.x).toBeGreaterThanOrEqual(0);
  expect(caixaDoCampo.x + caixaDoCampo.width).toBeLessThanOrEqual(390);
  await expect(campoMes(page)).toBeEnabled();
  await campoMes(page).focus();
  await page.keyboard.press("ArrowDown");
  await expect(campoMes(page)).not.toHaveValue("");
});

async function abrirI(page: Page, cartao: string, ativas: number) {
  await enviarPdf(page, cartao, FATURA_I);
  await expect(page.getByText(`confiança 100% · ${ativas} linha(s) ativas`)).toBeVisible({ timeout: 30_000 });
}

test("058 CA9 e CA11: crédito com + R$ é estorno ignorado; de novo, tudo é duplicata", async ({ page }) => {
  await entrar(page);
  const cartao = await novoCartao(page, 20);
  await abrirI(page, cartao, 5);
  for (const [i, [, descricao, , , ignorada]] of LINHAS_I.entries()) {
    await expect(linha(page, i + 1).locator(`input[title="${descricao}"]`)).toHaveValue(descricao);
    if (ignorada) await expect(situacao(page, i + 1)).toHaveText("Ignorada");
  }
  await expect(campo(page, 6)).toHaveValue("−R$ 179,00");
  await expect(situacao(page, 6)).toHaveText("−R$ 179,00");
  await confirmar(page);
  await expect(page.getByText("PDF: importados 6 · ignorados 7 · rejeitados 0", { exact: true })).toBeVisible();
  const junho = await doCartao(page, cartao, "2026-06");
  expect(junho.map((l) => l.descricao).sort()).toEqual(["LOJA ETA", "LOJA ZETA", "MERCADO ALFA", "PADARIA BETA"]);
  expect(junho.reduce((total, l) => total + l.valorCentavos, 0)).toBe(24928);

  await abrirI(page, cartao, 1);
  await expect(page.getByText("4 compras desta fatura já estão neste cartão e vieram desmarcadas.")).toBeVisible();
  await confirmar(page);
  await expect(page.getByText("PDF: importados 0 · ignorados 7 · rejeitados 0 · duplicatas 4")).toBeVisible();
});

test("058 CA10: como receita, o crédito é gravado uma vez", async ({ page }) => {
  await entrar(page);
  const cartao = await novoCartao(page, 20);
  for (const [ativas, relatorio] of [
    [5, "importados 7 · ignorados 6 · rejeitados 0"],
    [0, "importados 0 · ignorados 6 · rejeitados 0 · duplicatas 5"],
  ] as const) {
    await abrirI(page, cartao, ativas);
    await page.getByLabel("Estornos").selectOption("R");
    await confirmar(page);
    await expect(page.getByText(`PDF: ${relatorio}`, { exact: true })).toBeVisible();
  }
  const credito = (await doCartao(page, cartao, "2026-06")).filter((l) => l.descricao === "MANUAL");
  expect(credito.map((l) => l.valorCentavos)).toEqual([17900]);
});

/** Os 14 meses da 056 (R8), pelo mês de hoje em Brasília. */
function mesesParaEscolher(): string[] {
  const hoje = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
  const [ano, mes] = hoje.split("-").map(Number) as [number, number];
  return Array.from({ length: 14 }, (_, i) => {
    const data = new Date(Date.UTC(ano, mes - 1 - 12 + i, 1));
    const nome = new Intl.DateTimeFormat("pt-BR", { month: "long", timeZone: "UTC" }).format(data);
    return `${nome} de ${data.getUTCFullYear()}`;
  });
}

const dataDaLinha = (page: Page, n: number) => linha(page, n).getByRole("cell").nth(1);

test("056 CA19: J com vencimento grava 6; de novo, 4 duplicatas; aparece em janeiro de 2027", async ({ page }) => {
  await entrar(page);
  const cartao = await novoCartao(page, 20);
  await enviarPdf(page, cartao, FATURA_J);
  await expect(page.getByText("confiança 100% · 5 linha(s) ativas")).toBeVisible({ timeout: 30_000 });
  await expect(campoMes(page)).toHaveCount(0);
  for (const [i, [data]] of LINHAS_J.entries()) {
    await expect(linha(page, i + 1).locator('input[type="date"]')).toHaveValue(data);
  }
  await confirmar(page);
  await expect(page.getByText("PDF: importados 6 · ignorados 4 · rejeitados 0", { exact: true })).toBeVisible();
  const janeiro = await doCartao(page, cartao, "2027-01");
  expect(janeiro.map((l) => l.descricao).sort()).toEqual(["LOJA ETA", "LOJA ZETA", "MERCADO ALFA", "PADARIA BETA"]);
  expect(janeiro.reduce((total, l) => total + l.valorCentavos, 0)).toBe(24928);
  for (const mes of ["2027-02", "2027-03"]) {
    expect(await doCartao(page, cartao, mes)).toMatchObject([{ descricao: "LOJA ETA", valorCentavos: 2000 }]);
  }

  await enviarPdf(page, cartao, FATURA_J);
  await expect(page.getByText("4 compras desta fatura já estão neste cartão e vieram desmarcadas.")).toBeVisible({ timeout: 30_000 });
  await confirmar(page);
  await expect(page.getByText("PDF: importados 0 · ignorados 4 · rejeitados 0 · duplicatas 4")).toBeVisible();

  await page.goto("/app/lancamentos?mes=2027-01");
  const naLista = page.getByRole("row").filter({ hasText: "MERCADO ALFA" }).filter({ hasText: cartao });
  await naLista.click();
  await expect(page.getByRole("dialog", { name: "Editar lançamento" })).toContainText("Fatura 01/2027");
});

test("056 CA4 e CA14: sem vencimento com ano, pede o mês; trocar o cartão limpa a escolha", async ({ page }) => {
  await entrar(page);
  const x = await novoCartao(page, 20);
  const y = await novoCartao(page, 20);
  await enviarPdf(page, x, FATURA_J_SEM_CABECALHO);
  await expect(page.getByText("confiança 100% · 5 linha(s) ativas")).toBeVisible({ timeout: 30_000 });
  await expect(campoMes(page)).toHaveValue("");
  const opcoes = mesesParaEscolher();
  expect(await opcoesDoMes(page)).toEqual(opcoes);
  await expect(page.getByText("As datas desta fatura não têm ano. Confirme o mês para importar.")).toBeVisible();
  for (const [i, data] of ["28/12", "30/12", "12/10", "29/12", "10/01", "05/01"].entries()) {
    await expect(dataDaLinha(page, i + 1)).toHaveText(data);
  }
  for (const n of [1, 3, 4, 5]) await expect(situacao(page, n)).toHaveText("Falta o mês");
  await expect(situacao(page, 2)).toHaveText("−R$ 179,00");
  await expect(situacao(page, 6)).toHaveText("Ignorada");
  await page.getByLabel("Estornos").selectOption("R");
  await expect(situacao(page, 2)).toHaveText("Falta o mês");
  await page.getByLabel("Estornos").selectOption("ignore");

  await confirmar(page);
  await expect(page.getByRole("alert").filter({ hasText: ERRO_MES })).toBeVisible();
  await expect(campoMes(page)).toBeFocused();

  const escolhido = opcoes[12]!;
  const ano = Number(escolhido.slice(-4));
  await campoMes(page).selectOption({ label: escolhido });
  await expect(page.getByText(ERRO_MES)).toHaveCount(0);
  await expect(situacao(page, 1)).toHaveText("R$ 150,90");
  // 05/01 nunca passa do último dia do mês escolhido.
  await expect(linha(page, 6).locator('input[type="date"]')).toHaveValue(`${ano}-01-05`);
  for (const n of [1, 3, 4, 5]) await caixa(page, n).uncheck();
  await expect(campoMes(page)).toHaveCount(0);
  await caixa(page, 1).check();
  await expect(campoMes(page).locator("option:checked")).toHaveText(escolhido);
  for (const n of [3, 4, 5]) await caixa(page, n).check();

  await page.getByLabel("Cartão destino *").selectOption({ label: y });
  await expect(campoMes(page)).toHaveValue("");
  await expect(dataDaLinha(page, 1)).toHaveText("28/12");
  await campoMes(page).selectOption({ label: escolhido });
  await confirmar(page);
  await expect(page.getByText("PDF: importados 6 · ignorados 2 · rejeitados 0", { exact: true })).toBeVisible();

  await enviarPdf(page, y, FATURA_J_SEM_CABECALHO);
  await expect(situacao(page, 1)).toHaveText("Falta o mês", { timeout: 30_000 });
  await campoMes(page).selectOption({ label: escolhido });
  await expect(page.getByText("4 compras desta fatura já estão neste cartão e vieram desmarcadas.")).toBeVisible();
  await expect(situacao(page, 1)).toHaveText("Duplicata");
});

test("056: confiança baixa não esconde o erro do mês", async ({ page }) => {
  await entrar(page);
  const cartao = await novoCartao(page, 20);
  await enviarPdf(page, cartao, [["28 de dez. MERCADO ALFA - R$ 150,90", "29 de dez. LOJA A 12345", "30 de dez. LOJA B 12345"]]);
  await expect(page.getByText(/confiança 33%/)).toBeVisible({ timeout: 30_000 });
  await confirmar(page);
  await expect(page.getByRole("alert").filter({ hasText: ERRO_MES })).toBeVisible();
});

test("056: em 390 px o campo e a data sem ano cabem na tela", async ({ page }) => {
  await entrar(page);
  const cartao = await novoCartao(page, 20);
  await page.setViewportSize({ width: 390, height: 844 });
  await enviarPdf(page, cartao, FATURA_J_SEM_CABECALHO);
  await expect(campoMes(page)).toBeVisible({ timeout: 30_000 });
  const caixaDoCampo = (await campoMes(page).boundingBox())!;
  expect(caixaDoCampo.x).toBeGreaterThanOrEqual(0);
  expect(caixaDoCampo.x + caixaDoCampo.width).toBeLessThanOrEqual(390);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await expect(dataDaLinha(page, 1)).toHaveText("28/12");
});
