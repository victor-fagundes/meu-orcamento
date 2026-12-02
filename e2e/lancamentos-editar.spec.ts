import { expect, test, type Page } from "@playwright/test";
import { apagarLancamentos, desativarCartao } from "./apoio/dados";
import { CABECALHO } from "./apoio/fatura-f";
import { pdfComLinhas } from "./apoio/pdf";

/** 057: editar só recalcula o mês quando a data muda; excluir e desfazer devolve igual. */

test.describe.configure({ mode: "default", timeout: 120_000 });

type Linha = { id: string; descricao: string; competencia: string };

const cartoes: string[] = [];
const criados: string[] = [];
const MESES = ["2026-05", "2026-06", "2026-07", "2026-11"];

test.beforeEach(async ({ page }) => {
  await page.goto("/login");
  await page.locator('input[name="email"]').fill("demo@local.test");
  await page.locator('input[name="password"]').fill("demo1234");
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL("**/app/**");
});

test.afterEach(async ({ page }) => {
  for (const descricao of criados.splice(0)) {
    for (const mes of MESES) await apagarLancamentos(page, mes, descricao);
  }
  for (const apelido of cartoes.splice(0)) await desativarCartao(page, apelido);
});

const conteudo = (page: Page) => page.locator("main#conteudo");
const linha = (page: Page, descricao: string) => conteudo(page).getByRole("row").filter({ has: page.getByRole("button", { name: `Editar ${descricao}` }) });
const edicao = (page: Page) => page.getByRole("dialog", { name: "Editar lançamento" });

async function criarCartao(page: Page): Promise<{ id: string; apelido: string }> {
  const apelido = `Editar 057 ${Date.now()}`;
  const resposta = await page.request.post("/api/v1/cartoes", {
    data: { apelido, diaFechamento: 20, diaVencimento: 28, instituicao: "Teste", ultimos4: "0570" },
  });
  expect(resposta.ok()).toBeTruthy();
  cartoes.push(apelido);
  const { cartoes: todos } = (await (await page.request.get("/api/v1/cartoes")).json()) as {
    cartoes: { id: string; apelido: string }[];
  };
  const cartao = todos.find((c) => c.apelido === apelido);
  if (!cartao) throw new Error("cartão não criado");
  return cartao;
}

/** P: só a 02/03 de 10/05, importada da fatura de junho (055, CA1). */
async function importarP(page: Page): Promise<string> {
  const { apelido } = await criarCartao(page);
  const descricao = `LOJA ZETA ${Date.now()}`;
  const mercado = `MERCADO ALFA ${Date.now()}`;
  criados.push(descricao, mercado);
  await page.goto("/app/ajustes/importar-fatura");
  await page.getByLabel("Cartão destino *").selectOption({ label: apelido });
  await page.locator('input[type="file"]').setInputFiles({
    name: "fatura.pdf",
    mimeType: "application/pdf",
    buffer: pdfComLinhas([CABECALHO, `10/06/2026 ${mercado} 150,90`, `10/05/2026 ${descricao} 02/03 33,33`]),
  });
  await expect(page.getByLabel("Valor da linha 2")).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "Confirmar importação do PDF" }).click();
  await expect(page.getByText(/importados 2/)).toBeVisible();
  return descricao;
}

/** Z: ZETA à mão, R$ 100,00 em 3×, 10/05/2026. */
async function criarZ(page: Page): Promise<string> {
  const cartao = await criarCartao(page);
  const descricao = `ZETA ${Date.now()}`;
  criados.push(descricao);
  const { itens } = (await (await page.request.get("/api/v1/itens")).json()) as {
    itens: { id: string; nome: string; arquivado?: number | boolean }[];
  };
  const item = itens.find((i) => i.nome === "Supermercado") ?? itens[0];
  if (!item) throw new Error("sem item");
  const resposta = await page.request.post("/api/v1/lancamentos", {
    data: { itemId: item.id, descricao, valorCentavos: 10000, dataISO: "2026-05-10", pagamento: cartao.id, parcelas: 3 },
  });
  expect(resposta.ok()).toBeTruthy();
  return descricao;
}

async function doMes(page: Page, competencia: string, descricao: string): Promise<Linha[]> {
  const resposta = await page.request.get(`/api/v1/lancamentos?competencia=${competencia}`);
  const { lancamentos } = (await resposta.json()) as { lancamentos: Linha[] };
  return lancamentos.filter((l) => l.descricao === descricao);
}

test("CA22: mudar o valor mantém a parcela em junho; mudar a data leva a maio", async ({ page }) => {
  const descricao = await importarP(page);
  await page.goto("/app/lancamentos?mes=2026-06");
  await linha(page, descricao).click();
  await edicao(page).getByLabel("Valor (R$)").fill("40,00");
  await edicao(page).getByRole("button", { name: "Salvar" }).click();
  await expect(edicao(page)).toHaveCount(0);
  await expect(page.getByText("Lançamento salvo.")).toBeVisible();
  await expect(linha(page, descricao)).toContainText("R$ 40,00");
  await expect(linha(page, descricao)).toContainText("2/3");
  await expect(conteudo(page).getByRole("button", { name: `Editar ${descricao}` })).toBeFocused();
  expect(await doMes(page, "2026-05", descricao)).toEqual([]);

  await linha(page, descricao).click();
  // Parcela e fatura só no painel (066, R2).
  await expect(edicao(page)).toContainText("Parcela 2 de 3 · restam 1 · Fatura 06/2026");
  await edicao(page).getByLabel("Data").fill("2026-05-11");
  await edicao(page).getByRole("button", { name: "Salvar" }).click();
  await expect(edicao(page)).toHaveCount(0);
  await expect(linha(page, descricao)).toHaveCount(0);
  await expect(page.locator("#registrar-lateral:visible, #registrar-flutuante:visible")).toBeFocused();
  await page.goto("/app/lancamentos?mes=2026-05");
  await expect(linha(page, descricao)).toContainText("R$ 40,00");
});

test("esta e as próximas: meses mantidos e foco na parcela aberta", async ({ page }) => {
  const descricao = await criarZ(page);
  await page.goto("/app/lancamentos?mes=2026-06");
  await linha(page, descricao).click();
  await edicao(page).getByLabel("Valor (R$)").fill("40,00");
  await edicao(page).getByRole("button", { name: "Salvar" }).click();
  const alcance = page.getByRole("dialog", { name: "Corrigir parcelamento" });
  await alcance.getByText("Esta e as próximas").click();
  await alcance.getByRole("button", { name: "Salvar" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(linha(page, descricao)).toContainText("R$ 40,00");
  await expect(conteudo(page).getByRole("button", { name: `Editar ${descricao}` })).toBeFocused();
  for (const [mes, valorCentavos] of [["2026-05", 3334], ["2026-06", 4000], ["2026-07", 4000]] as const) {
    expect(await doMes(page, mes, descricao)).toMatchObject([{ valorCentavos, dataTransacao: "2026-05-10" }]);
  }
});

test("CA23: falha ao gravar deixa o painel aberto e os campos preenchidos", async ({ page }) => {
  const descricao = await criarZ(page);
  await page.goto("/app/lancamentos?mes=2026-06");
  await linha(page, descricao).click();
  await edicao(page).getByLabel("Valor (R$)").fill("40,00");
  // O servidor recusa: o parcelamento deixou de existir com o painel aberto.
  await apagarLancamentos(page, "2026-06", descricao);
  await edicao(page).getByRole("button", { name: "Salvar" }).click();
  const alcance = page.getByRole("dialog", { name: "Corrigir parcelamento" });
  await alcance.getByText("Esta e as próximas").click();
  await alcance.getByRole("button", { name: "Salvar" }).click();
  // 051, R3: a falha mantém a pergunta aberta; Cancelar volta ao formulário preenchido.
  await expect(alcance.getByRole("alert")).toHaveText("Não foi possível salvar. Os campos continuam preenchidos.");
  await expect(alcance.getByLabel("Esta e as próximas")).toBeChecked();
  await alcance.getByRole("button", { name: "Cancelar" }).click();
  await expect(edicao(page).getByLabel("Valor (R$)")).toHaveValue(/40,00/);
  await expect(edicao(page).getByLabel("Descrição")).toHaveValue(descricao);
});

async function excluirEDesfazer(page: Page, mes: string, descricao: string) {
  const antes = await doMes(page, mes, descricao);
  expect(antes).toHaveLength(1);
  await page.goto(`/app/lancamentos?mes=${mes}`);
  const textoAntes = await linha(page, descricao).innerText();

  await linha(page, descricao).click();
  await edicao(page).getByRole("button", { name: "Excluir lançamento" }).click();
  const exclusao = page.getByRole("dialog", { name: "Excluir lançamento?" });
  await exclusao.getByRole("button", { name: "Excluir lançamento" }).click();
  const inicio = Date.now();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(linha(page, descricao)).toHaveCount(0);
  expect(await doMes(page, mes, descricao)).toEqual([]);

  await conteudo(page).getByRole("button", { name: "Desfazer" }).click();
  expect(Date.now() - inicio).toBeLessThan(10_000);
  await expect(linha(page, descricao)).toHaveCount(1);
  expect(await linha(page, descricao).innerText()).toBe(textoAntes);
  // Igual em todos os campos: id, valor, data, mês, item, cartão e parcela.
  expect(await doMes(page, mes, descricao)).toEqual(antes);
  await page.reload();
  await expect(linha(page, descricao)).toHaveCount(1);
  expect(await linha(page, descricao).innerText()).toBe(textoAntes);
}

test("excluir e desfazer em até 10 s: parcela importada volta igual, em junho", async ({ page }) => {
  const descricao = await importarP(page);
  await excluirEDesfazer(page, "2026-06", descricao);
  expect(await doMes(page, "2026-05", descricao)).toEqual([]);
});

test("excluir e desfazer em até 10 s: compra à vista volta igual, em novembro", async ({ page }) => {
  const descricao = `Cafe 057 ${Date.now()}`;
  criados.push(descricao);
  const { itens } = (await (await page.request.get("/api/v1/itens")).json()) as { itens: { id: string }[] };
  const resposta = await page.request.post("/api/v1/lancamentos", {
    data: { itemId: itens[0]?.id, descricao, valorCentavos: 18640, dataISO: "2026-11-12", pagamento: "deb" },
  });
  expect(resposta.ok()).toBeTruthy();
  await excluirEDesfazer(page, "2026-11", descricao);
});
