import { expect, test, type Locator, type Page } from "@playwright/test";

/** 070: um só botão de criar por tela. Cada teste cria a própria conta, com dados inventados. */
test.describe.configure({ mode: "default", timeout: 180_000 });

const hoje = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
const MES = hoje.slice(0, 7);
const [anoAtual, mesAtual] = MES.split("-").map(Number) as [number, number];
const OUTRO_MES = mesAtual === 1 ? `${anoAtual - 1}-12` : `${anoAtual}-${String(mesAtual - 1).padStart(2, "0")}`;

const lateral = (page: Page) => page.locator("#registrar-lateral");
const flutuante = (page: Page) => page.locator("#registrar-flutuante");
const registro = (page: Page) => page.getByRole("dialog", { name: "Registrar lançamento" });
const menu = (page: Page) => page.getByRole("menu", { name: "Novo" });
const folha = (page: Page) => page.getByRole("dialog", { name: "Novo" });

type Item = { id: string; nome: string };

async function novaConta(page: Page): Promise<Item> {
  const email = `n070-${Date.now()}-${Math.random().toString(36).slice(2)}@test.local`;
  const cadastro = await page.request.post("/api/auth/sign-up/email", {
    headers: { origin: "http://localhost:3000" },
    data: { name: "Lote 6 criar", email, password: "senha-de-teste" },
  });
  expect(cadastro.ok()).toBeTruthy();
  const { itens } = (await (await page.request.get("/api/v1/itens")).json()) as { itens: Item[] };
  const item = itens.find((i) => i.nome === "Supermercado");
  if (!item) throw new Error("sem Supermercado");
  return item;
}

async function lancar(page: Page, item: Item, mes: string, pagamento = "pix"): Promise<void> {
  const dados = { itemId: item.id, descricao: "Compra de teste", valorCentavos: 1234, dataISO: `${mes}-05`, pagamento };
  expect((await page.request.post("/api/v1/lancamentos", { data: dados })).ok()).toBeTruthy();
}

async function abrir(page: Page, largura: number, rota: string): Promise<void> {
  await page.setViewportSize({ width: largura, height: 900 });
  await expect(async () => {
    await page.goto(rota);
  }).toPass({ timeout: 60_000 });
  await expect(page.locator(".mo-skeleton")).toHaveCount(0, { timeout: 30_000 });
  await expect(page.locator("body[data-registrar='pronto']")).toHaveCount(1);
}

async function opcoesDoMenu(page: Page, botao: Locator): Promise<string[]> {
  await botao.click();
  await expect(menu(page).getByRole("menuitem")).toHaveCount(2);
  const textos = await menu(page).getByRole("menuitem").allInnerTexts();
  await page.keyboard.press("Escape");
  await expect(menu(page)).toHaveCount(0);
  return textos.map((t) => t.trim());
}

test("CA1: '+ Registrar' direto em Resumo, Lançamentos, Ano, Ajustes e Arquivados", async ({ page }) => {
  await novaConta(page);
  for (const rota of ["/app/resumo", "/app/lancamentos", "/app/ano", "/app/ajustes", "/app/ajustes/categorias?aba=arquivados"]) {
    await abrir(page, 1280, rota);
    const botao = lateral(page);
    await expect(botao, rota).toHaveText("+ Registrar");
    await expect(botao).toHaveAccessibleName("Registrar lançamento");
    await botao.click();
    await expect(registro(page), rota).toBeVisible();
    await registro(page).getByRole("button", { name: "Cancelar" }).click();
    await expect(registro(page)).toHaveCount(0);
  }
});

test("CA2, CA3: '+ Novo' com Lançamento e a ação da tela, acompanhando o tipo", async ({ page }) => {
  await novaConta(page);
  await abrir(page, 1280, `/app/orcamento?mes=${MES}&tipo=V`);
  await expect(lateral(page)).toHaveText("+ Novo");
  await expect(lateral(page)).toHaveAccessibleName("Novo, abre opções");
  expect(await opcoesDoMenu(page, lateral(page))).toEqual(["Lançamento", "Item em Variáveis"]);
  await abrir(page, 1280, `/app/orcamento?mes=${MES}&tipo=F`);
  expect(await opcoesDoMenu(page, lateral(page))).toEqual(["Lançamento", "Item em Fixas"]);
  await lateral(page).click();
  await menu(page).getByRole("menuitem", { name: "Item em Fixas" }).click();
  await expect(page.getByRole("dialog", { name: "Novo item" })).toBeVisible();
  await page.keyboard.press("Escape");

  await abrir(page, 1280, "/app/ajustes/cartoes");
  expect(await opcoesDoMenu(page, lateral(page))).toEqual(["Lançamento", "Cartão"]);
  await lateral(page).click();
  await menu(page).getByRole("menuitem", { name: "Cartão" }).click();
  await expect(page.getByRole("dialog", { name: "Adicionar cartão" })).toBeVisible();
  await page.keyboard.press("Escape");

  await abrir(page, 1280, "/app/ajustes/categorias?tipo=E");
  expect(await opcoesDoMenu(page, lateral(page))).toEqual(["Lançamento", "Categoria em Anuais"]);
  await lateral(page).click();
  await menu(page).getByRole("menuitem", { name: "Lançamento" }).click();
  await expect(registro(page)).toBeVisible();
});

test("CA4: em 390, o flutuante '+ Novo' abre a folha 'Novo'; Ajustes e Conta sem flutuante", async ({ page }) => {
  await novaConta(page);
  const casos: Array<[string, string]> = [
    [`/app/orcamento?mes=${MES}&tipo=V`, "Item em Variáveis"],
    ["/app/ajustes/cartoes", "Cartão"],
    ["/app/ajustes/categorias?tipo=E", "Categoria em Anuais"],
  ];
  for (const [rota, acao] of casos) {
    await abrir(page, 390, rota);
    await expect(flutuante(page), rota).toHaveText("+ Novo");
    await flutuante(page).click();
    await expect(folha(page).locator(".mo-folha-opcoes__opcao")).toHaveCount(2);
    const opcoes = await folha(page).locator(".mo-folha-opcoes__opcao").allInnerTexts();
    expect(opcoes.map((t) => t.trim()), rota).toEqual(["Lançamento", acao]);
    await folha(page).getByRole("button", { name: "Fechar" }).click();
    await expect(folha(page)).toHaveCount(0);
  }
  for (const rota of ["/app/ajustes", "/app/ajustes/conta"]) {
    await abrir(page, 390, rota);
    await expect(flutuante(page), rota).toHaveCount(0);
  }
});

test("CA5: Esc, toque fora e voltar fecham sem abrir nada; teclado com setas", async ({ page }) => {
  await novaConta(page);
  await abrir(page, 1280, `/app/orcamento?mes=${MES}`);
  const botao = lateral(page);
  await botao.click();
  await page.keyboard.press("Escape");
  await expect(menu(page)).toHaveCount(0);
  await expect(botao).toBeFocused();
  await botao.click();
  await page.mouse.click(900, 600);
  await expect(menu(page)).toHaveCount(0);
  await botao.click();
  await page.goBack();
  await expect(menu(page)).toHaveCount(0);
  await expect(page).toHaveURL(/\/app\/orcamento/);
  await botao.focus();
  await page.keyboard.press("Enter");
  await expect(menu(page).getByRole("menuitem", { name: "Lançamento" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(menu(page).getByRole("menuitem", { name: /^Item em/ })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", { name: "Novo item" })).toBeVisible();

  await abrir(page, 390, `/app/orcamento?mes=${MES}`);
  await flutuante(page).click();
  await page.goBack();
  await expect(folha(page)).toHaveCount(0);
  await expect(registro(page)).toHaveCount(0);
  await expect(flutuante(page)).toBeFocused();
});

test("CA6, CA7: sem botões próprios de criar; os vazios mantêm o seu", async ({ page }) => {
  await novaConta(page);
  for (const largura of [1280, 390]) {
    await abrir(page, largura, `/app/orcamento?mes=${MES}&tipo=V`);
    await expect(page.getByRole("button", { name: /^Novo item em/ })).toHaveCount(0);
    await abrir(page, largura, "/app/ajustes/categorias");
    await expect(page.getByRole("button", { name: "+ Nova categoria" })).toHaveCount(0);
  }
  // Conta nova sem cartão: o vazio tem o seu botão, que abre o mesmo formulário (R5).
  await abrir(page, 1280, "/app/ajustes/cartoes");
  const vazio = page.locator(".mo-cartao-vazio");
  await expect(vazio).toContainText("Nenhum cartão ativo.");
  await vazio.getByRole("button", { name: "Adicionar cartão" }).click();
  await expect(page.getByRole("dialog", { name: "Adicionar cartão" })).toBeVisible();
  await page.keyboard.press("Escape");
  await abrir(page, 1280, `/app/lancamentos?mes=${OUTRO_MES}`);
  await page.locator(".mo-cartao-vazio").getByRole("button").click();
  await expect(registro(page)).toBeVisible();
});

test("CA8: Lançamentos de outro mês com filtro de item e Pix abre preenchido e grava assim", async ({ page }) => {
  const item = await novaConta(page);
  await lancar(page, item, OUTRO_MES);
  await abrir(page, 1280, `/app/lancamentos?mes=${OUTRO_MES}&item=${item.id}&pagamento=pix`);
  await lateral(page).click();
  const p = registro(page);
  await expect(p.getByLabel("Data")).toHaveValue(`${OUTRO_MES}-01`);
  await expect(p.getByLabel("Item")).toHaveValue(item.id);
  await expect(p.getByLabel("Pagamento")).toHaveValue("pix");
  await p.getByLabel("Valor (R$)").fill("7,89");
  await p.getByLabel("Descrição").fill("Padaria 070");
  await p.getByRole("button", { name: "Salvar" }).click();
  await expect(p).toHaveCount(0);
  const lista = (await (await page.request.get(`/api/v1/lancamentos?competencia=${OUTRO_MES}`)).json()) as {
    lancamentos: { descricao: string; itemId: string; valorCentavos: number; dataTransacao: string; meio: string }[];
  };
  const novo = lista.lancamentos.find((l) => l.descricao === "Padaria 070");
  expect(novo).toBeTruthy();
  expect(novo?.itemId).toBe(item.id);
  expect(novo?.valorCentavos).toBe(789);
  expect(String(novo?.dataTransacao).slice(0, 10)).toBe(`${OUTRO_MES}-01`);
  expect(novo?.meio).toBe("pix");
});

test("CA9: filtro de item arquivado e busca não preenchem item nem pagamento", async ({ page }) => {
  const item = await novaConta(page);
  await lancar(page, item, MES);
  await abrir(page, 1280, `/app/lancamentos?mes=${MES}&q=uber`);
  await lateral(page).click();
  await expect(registro(page).getByLabel("Item")).toHaveValue("");
  await expect(registro(page).getByLabel("Pagamento")).toHaveValue("deb");
  await page.keyboard.press("Escape");

  const { categorias } = (await (await page.request.get("/api/v1/categorias")).json()) as { categorias: { id: string; nome: string }[] };
  const alimentacao = categorias.find((c) => c.nome === "Alimentação");
  if (!alimentacao) throw new Error("sem Alimentação");
  expect((await page.request.post(`/api/v1/categorias/${alimentacao.id}/arquivar`)).ok()).toBeTruthy();
  await abrir(page, 1280, `/app/lancamentos?mes=${MES}&item=${item.id}`);
  await lateral(page).click();
  await expect(registro(page).getByLabel("Item")).toHaveValue("");
});

test("CA10: o foco volta ao '+ Novo' e o aviso fica acima do flutuante", async ({ page }) => {
  await novaConta(page);
  await abrir(page, 1280, `/app/orcamento?mes=${MES}`);
  await lateral(page).click();
  await menu(page).getByRole("menuitem", { name: "Lançamento" }).click();
  await expect(registro(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(registro(page)).toHaveCount(0);
  await expect(lateral(page)).toBeFocused();
  await lateral(page).click();
  await menu(page).getByRole("menuitem", { name: /^Item em/ }).click();
  await page.getByRole("dialog", { name: "Novo item" }).getByRole("button", { name: "Cancelar" }).click();
  await expect(lateral(page)).toBeFocused();

  await abrir(page, 390, `/app/orcamento?mes=${MES}`);
  await flutuante(page).click();
  await folha(page).getByRole("button", { name: "Lançamento" }).click();
  const p = registro(page);
  await p.getByLabel("Item").selectOption({ label: "Supermercado · Alimentação" });
  await p.getByLabel("Valor (R$)").fill("5,00");
  await p.getByLabel("Data").fill(hoje);
  await p.getByRole("button", { name: "Salvar" }).click();
  const aviso = page.getByText("Lançamento salvo.");
  await expect(aviso).toBeVisible();
  const [a, b] = await Promise.all([aviso.boundingBox(), flutuante(page).boundingBox()]);
  if (!a || !b) throw new Error("sem caixa");
  expect(a.y + a.height).toBeLessThanOrEqual(b.y);
  await expect(flutuante(page)).toBeFocused();
});

test("CA11: sem sessão, Orçamento leva a Entrar, sem '+ Novo'", async ({ page }) => {
  await abrir(page, 1280, "/app/orcamento").catch(() => undefined);
  await expect(page).toHaveURL(/\/login/);
  await expect(lateral(page)).toHaveCount(0);
});
