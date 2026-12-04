import { expect, test, type Page } from "@playwright/test";
import { criarPeloNovo } from "./apoio/novo";
import { apagarLancamentos, desativarCartao } from "./apoio/dados";

/** 060: compra parcelada em andamento. */

test.describe.configure({ mode: "default", timeout: 120_000 });

const cartoes: string[] = [];
const criados: string[] = [];
const MESES = ["2026-05", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12", "2027-01", "2027-02"];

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
const painel = (page: Page) => page.getByRole("dialog", { name: "Registrar lançamento" });
const linha = (page: Page, descricao: string) => conteudo(page).getByRole("row").filter({ has: page.getByRole("button", { name: `Editar ${descricao}` }) });
const erro = (page: Page, texto: string) => painel(page).getByRole("alert").filter({ hasText: texto });

async function criarCartao(page: Page): Promise<string> {
  const apelido = `Parcela 060 ${Date.now()}`;
  const resposta = await page.request.post("/api/v1/cartoes", {
    data: { apelido, diaFechamento: 20, diaVencimento: 28, instituicao: "Teste", ultimos4: "0600" },
  });
  expect(resposta.ok()).toBeTruthy();
  cartoes.push(apelido);
  return apelido;
}

async function preencher(page: Page, dados: { valor: string; parcelas: string; inicial: string }): Promise<string> {
  const apelido = await criarCartao(page);
  const descricao = `ZETA ${Date.now()}`;
  await page.goto("/app/lancamentos?mes=2026-08");
  await page.locator("#registrar-lateral:visible, #registrar-flutuante:visible").click();
  const p = painel(page);
  await p.getByLabel("Item").selectOption({ label: "Supermercado · Alimentação" });
  await p.getByLabel("Valor (R$)").fill(dados.valor);
  await p.getByLabel("Data").fill("2026-05-10");
  await p.getByLabel("Descrição").fill(descricao);
  await p.getByLabel("Pagamento").selectOption({ label: "Crédito" });
  await p.getByLabel("Cartão").selectOption({ label: apelido });
  await p.getByRole("switch", { name: "Parcelar" }).click();
  await p.getByLabel("Parcelas").fill(dados.parcelas);
  await p.getByLabel("Começa na parcela").fill(dados.inicial);
  return descricao;
}

async function doMes(page: Page, mes: string, descricao: string): Promise<{ descricao: string }[]> {
  const resposta = await page.request.get(`/api/v1/lancamentos?competencia=${mes}`);
  const { lancamentos } = (await resposta.json()) as { lancamentos: { descricao: string }[] };
  return lancamentos.filter((l) => l.descricao === descricao);
}

async function nadaGravado(page: Page, descricao: string): Promise<void> {
  for (const mes of MESES) expect(await doMes(page, mes, descricao)).toEqual([]);
}

/** Em 390 px, toque de verdade: se algo cobre o botão, o teste falha (051). */
async function salvar(page: Page): Promise<void> {
  const botao = painel(page).getByRole("button", { name: "Salvar" });
  if ((page.viewportSize()?.width ?? 0) < 720) await botao.tap();
  else await botao.click();
}

async function foto(page: Page, nome: string): Promise<void> {
  const largura = page.viewportSize()?.width;
  for (const tema of ["light", "dark"] as const) {
    await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), tema);
    await page.screenshot({
      path: `tests/visual/out/060-${nome}-${largura}-${tema === "light" ? "claro" : "escuro"}.png`,
      animations: "disabled",
      style: "nextjs-portal { display: none }",
    });
  }
  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
}

test("CA2: cartão sem fechamento avisa e usa o mês da compra", async ({ page }) => {
  // Pela tela: a API grava dia 1 quando o fechamento falta (GAP-027).
  const apelido = `Parcela 060 ${Date.now()}`;
  await page.goto("/app/ajustes/cartoes");
  await criarPeloNovo(page, "Cartão");
  const novo = page.getByRole("dialog", { name: "Adicionar cartão" });
  await novo.getByLabel("Apelido").fill(apelido);
  await novo.getByRole("button", { name: "Salvar" }).click();
  await expect(novo).toHaveCount(0);
  cartoes.push(apelido);
  await page.goto("/app/lancamentos?mes=2026-08");
  await page.locator("#registrar-lateral:visible, #registrar-flutuante:visible").click();
  const p = painel(page);
  await p.getByLabel("Item").selectOption({ label: "Supermercado · Alimentação" });
  await p.getByLabel("Valor (R$)").fill("1000,00");
  await p.getByLabel("Data").fill("2026-05-10");
  await p.getByLabel("Pagamento").selectOption({ label: "Crédito" });
  await p.getByLabel("Cartão").selectOption({ label: apelido });
  await p.getByRole("switch", { name: "Parcelar" }).click();
  await p.getByLabel("Parcelas").fill("10");
  await p.getByLabel("Começa na parcela").fill("4");
  await expect(p.getByText("Sem dia de fechamento, a competência é o mês da compra.")).toBeVisible();
  await expect(p.getByText("Ago/2026 · R$ 100,00")).toBeVisible();
});

for (const width of [1280, 390]) {
  test.describe(`${width} px`, () => {
    test.use({ viewport: { width, height: 900 }, hasTouch: width < 720 });

    test("CA18: registrar começando na 4 de 10", async ({ page }) => {
      const descricao = await preencher(page, { valor: "1000,00", parcelas: "10", inicial: "4" });
      criados.push(descricao);
      const p = painel(page);
      await expect(p.getByText("Valor total da compra, com as parcelas anteriores.")).toBeVisible();
      await expect(p.getByText("Prévia: 7 parcelas de R$ 100,00")).toBeVisible();
      await expect(p.getByText(/^[A-Z][a-z]{2}\/\d{4} · R\$ 100,00$/)).toHaveText([
        "Ago/2026 · R$ 100,00",
        "Set/2026 · R$ 100,00",
        "Out/2026 · R$ 100,00",
        "Nov/2026 · R$ 100,00",
        "Dez/2026 · R$ 100,00",
        "Jan/2027 · R$ 100,00",
        "Fev/2027 · R$ 100,00",
      ]);
      await p.getByText("Fev/2027 · R$ 100,00").scrollIntoViewIfNeeded();
      await foto(page, "previa");
      await p.getByLabel("Valor (R$)").scrollIntoViewIfNeeded();
      await foto(page, "ajuda-valor");

      // Desligar e ligar volta a 2 parcelas, começando na 1.
      const parcelar = p.getByRole("switch", { name: "Parcelar" });
      await parcelar.click();
      await expect(p.getByLabel("Começa na parcela")).toHaveCount(0);
      await parcelar.click();
      await expect(p.getByLabel("Parcelas")).toHaveValue("2");
      await expect(p.getByLabel("Começa na parcela")).toHaveValue("1");
      await expect(p.getByText("Valor total da compra, com as parcelas anteriores.")).toHaveCount(0);
      await foto(page, "padrao");
      await p.getByLabel("Parcelas").fill("10");
      await p.getByLabel("Começa na parcela").fill("4");

      await salvar(page);
      await expect(p).toHaveCount(0);
      await expect(page.getByText("Lançamento salvo.")).toBeVisible();
      await expect(page.locator("#registrar-lateral:visible, #registrar-flutuante:visible")).toBeFocused();
      await expect(linha(page, descricao)).toContainText("4/10");
      await foto(page, "lista-agosto");
      await linha(page, descricao).click();
      // Parcela e fatura por extenso, só no painel (066, R2).
      await expect(page.getByRole("dialog", { name: "Editar lançamento" })).toContainText("Parcela 4 de 10 · restam 6 · Fatura 08/2026");
      await page.goto("/app/lancamentos?mes=2026-07");
      await expect(conteudo(page)).toBeVisible();
      await expect(linha(page, descricao)).toHaveCount(0);
    });

    test("CA8 e CA21: erros no campo, sem prévia e sem gravar", async ({ page }) => {
      const descricao = await preencher(page, { valor: "1000,00", parcelas: "10", inicial: "4" });
      const p = painel(page);
      for (const inicial of ["0", "11", "", "2,5", "abc"]) {
        await p.getByLabel("Começa na parcela").fill(inicial);
        await expect(p.getByText(/^Prévia/)).toHaveCount(0);
        await salvar(page);
        await expect(erro(page, "Comece entre a parcela 1 e a 10.")).toBeVisible();
      }
      await erro(page, "Comece entre a parcela 1 e a 10.").scrollIntoViewIfNeeded();
      await foto(page, "erro-inicial");
      await p.getByLabel("Parcelas").fill("61");
      await salvar(page);
      await expect(erro(page, "Parcelas devem ser entre 1 e 60.")).toBeVisible();
      await expect(erro(page, "Comece entre")).toHaveCount(0);
      await p.getByLabel("Parcelas").fill("3");
      await p.getByLabel("Começa na parcela").fill("4");
      await salvar(page);
      await expect(erro(page, "Comece entre a parcela 1 e a 3.")).toBeVisible();
      await p.getByLabel("Parcelas").fill("1");
      await salvar(page);
      await expect(erro(page, "Em 1 parcela, comece na 1.")).toBeVisible();

      await p.getByLabel("Valor (R$)").fill("0,09");
      await p.getByLabel("Parcelas").fill("10");
      for (const inicial of ["1", "4", "10"]) {
        await p.getByLabel("Começa na parcela").fill(inicial);
        await expect(p.getByText(/^Prévia/)).toHaveCount(0);
        await salvar(page);
        await expect(erro(page, "O valor precisa ser de pelo menos R$ 0,01 por parcela.")).toBeVisible();
      }
      await erro(page, "O valor precisa ser").scrollIntoViewIfNeeded();
      await foto(page, "erro-valor");
      await nadaGravado(page, descricao);
    });

    test("CA20: a prévia mostra o valor de cada parcela", async ({ page }) => {
      await preencher(page, { valor: "1509,00", parcelas: "10", inicial: "4" });
      const p = painel(page);
      await expect(p.getByText("Prévia: 7 parcelas de R$ 150,90")).toBeVisible();
      await expect(p.getByText(/· R\$ 150,90$/)).toHaveCount(7);
      await p.getByLabel("Valor (R$)").fill("100,00");
      await p.getByLabel("Parcelas").fill("6");
      await expect(p.getByText("Prévia: 3 parcelas", { exact: true })).toBeVisible();
      for (const texto of ["Ago/2026 · R$ 16,67", "Set/2026 · R$ 16,66", "Out/2026 · R$ 16,66"]) {
        await expect(p.getByText(texto)).toBeVisible();
      }
      await p.getByLabel("Valor (R$)").fill("1000,00");
      await p.getByLabel("Parcelas").fill("10");
      await p.getByLabel("Começa na parcela").fill("10");
      await expect(p.getByText("Prévia: 1 parcela de R$ 100,00")).toBeVisible();
      await expect(p.getByText("Fev/2027 · R$ 100,00")).toBeVisible();
    });
  });
}

test("CA10: falha ao salvar mantém o painel e os campos", async ({ page }) => {
  const descricao = await preencher(page, { valor: "1000,00", parcelas: "10", inicial: "4" });
  const p = painel(page);
  // O servidor recusa: o cartão foi desativado com o painel aberto.
  for (const apelido of cartoes.splice(0)) await desativarCartao(page, apelido);
  await salvar(page);
  await expect(erro(page, "Não foi possível salvar. Os campos continuam preenchidos.")).toBeVisible();
  await expect(p.getByLabel("Descrição")).toHaveValue(descricao);
  await expect(p.getByLabel("Parcelas")).toHaveValue("10");
  await expect(p.getByLabel("Começa na parcela")).toHaveValue("4");
  await nadaGravado(page, descricao);
});
