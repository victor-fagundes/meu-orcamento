import { expect, test, type Locator, type Page } from "@playwright/test";

/** 066: Lançamentos no celular e no computador. Cada teste cria a própria conta, com dados inventados. */
test.describe.configure({ mode: "default", timeout: 180_000 });

const hoje = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
const MES = hoje.slice(0, 7);
type Item = { id: string; nome: string };

const conteudo = (page: Page) => page.locator("main#conteudo");
const editar = (page: Page, descricao: string) => conteudo(page).getByRole("button", { name: `Editar ${descricao}`, exact: true });
const linha = (page: Page, descricao: string) =>
  conteudo(page).getByRole("row").filter({ has: page.getByRole("button", { name: `Editar ${descricao}`, exact: true }) });

/** Conta com 3 lançamentos à vista e uma compra em 3 parcelas no cartão. */
async function novaConta(page: Page): Promise<void> {
  const email = `l066-${Date.now()}-${Math.random().toString(36).slice(2)}@test.local`;
  const cadastro = await page.request.post("/api/auth/sign-up/email", {
    headers: { origin: "http://localhost:3000" },
    data: { name: "Lote 6", email, password: "senha-de-teste" },
  });
  expect(cadastro.ok()).toBeTruthy();
  const { itens } = (await (await page.request.get("/api/v1/itens")).json()) as { itens: Item[] };
  const id = (nome: string) => {
    const achado = itens.find((i) => i.nome === nome);
    if (!achado) throw new Error(`sem ${nome}`);
    return achado.id;
  };
  for (const [nome, descricao, valorCentavos, pagamento] of [
    ["Supermercado", "Mercado da semana com uma descrição bem comprida para quebrar a linha", 74590, "deb"],
    ["Aluguel", "Aluguel", 180000, "pix"],
    ["Salário", "Salário do mês", 650000, "pix"],
  ] as const) {
    const dados = { itemId: id(nome), descricao, valorCentavos, dataISO: `${MES}-02`, pagamento };
    expect((await page.request.post("/api/v1/lancamentos", { data: dados })).ok()).toBeTruthy();
  }
  expect((await page.request.post("/api/v1/cartoes", {
    data: { apelido: "Cartão 066", diaFechamento: 20, diaVencimento: 28, instituicao: "Teste", ultimos4: "6606" },
  })).ok()).toBeTruthy();
  const { cartoes } = (await (await page.request.get("/api/v1/cartoes")).json()) as { cartoes: { id: string }[] };
  const cartao = cartoes[0];
  if (!cartao) throw new Error("sem cartão");
  const parcelado = { itemId: id("Supermercado"), descricao: "Geladeira", valorCentavos: 300000, dataISO: `${MES}-01`, pagamento: cartao.id, parcelas: 3 };
  expect((await page.request.post("/api/v1/lancamentos", { data: parcelado })).ok()).toBeTruthy();
}

async function abrir(page: Page, largura: number, rota = "/app/lancamentos"): Promise<void> {
  await page.setViewportSize({ width: largura, height: 900 });
  // O site local às vezes aborta a primeira carga enquanto compila: tenta de novo.
  await expect(async () => {
    await page.goto(rota);
  }).toPass({ timeout: 60_000 });
  await expect(page.locator(".mo-skeleton")).toHaveCount(0, { timeout: 30_000 });
  await expect(editar(page, "Geladeira")).toBeVisible();
}

type Tipo = { tamanho: string; peso: string; cor: string };
const tipo = (alvo: Locator): Promise<Tipo> =>
  alvo.evaluate((el) => {
    const s = getComputedStyle(el);
    return { tamanho: s.fontSize, peso: s.fontWeight, cor: s.color };
  });
const corDoToken = (page: Page, token: string) =>
  page.evaluate((t) => {
    const sonda = document.createElement("span");
    sonda.style.color = `var(${t})`;
    document.body.append(sonda);
    const cor = getComputedStyle(sonda).color;
    sonda.remove();
    return cor;
  }, token);

test("CA1: em 1280, tipografia e grade do artboard web-lanc-lista", async ({ page }) => {
  await novaConta(page);
  await abrir(page, 1280);
  const [texto, cinza, acao] = await Promise.all(["--md-text", "--md-text-muted", "--md-action"].map((t) => corDoToken(page, t)));
  const tabela = conteudo(page).getByRole("table", { name: /Lançamentos de / });
  for (const th of await tabela.locator("thead th").all()) expect(await tipo(th)).toEqual({ tamanho: "12px", peso: "700", cor: cinza });
  const cabecalho = tabela.locator("thead tr");
  expect(await cabecalho.evaluate((el) => getComputedStyle(el).padding)).toBe("12px 16px");
  expect(await cabecalho.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(await page.evaluate(() => {
    const sonda = document.createElement("span");
    sonda.style.backgroundColor = "var(--md-field)";
    document.body.append(sonda);
    const cor = getComputedStyle(sonda).backgroundColor;
    sonda.remove();
    return cor;
  }));
  const celulas = linha(page, "Aluguel").getByRole("cell");
  expect(await tipo(celulas.nth(0))).toEqual({ tamanho: "14px", peso: "400", cor: texto });
  expect(await tipo(celulas.nth(1).locator(".mo-tabela__destaque"))).toEqual({ tamanho: "14px", peso: "700", cor: texto });
  expect(await tipo(celulas.nth(2))).toEqual({ tamanho: "14px", peso: "400", cor: texto });
  expect(await tipo(celulas.nth(3))).toEqual({ tamanho: "14px", peso: "400", cor: texto });
  expect(await tipo(celulas.nth(4))).toEqual({ tamanho: "14px", peso: "400", cor: texto });
  expect(await tipo(editar(page, "Aluguel"))).toEqual({ tamanho: "14px", peso: "700", cor: acao });
  const colunas = await linha(page, "Aluguel").evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").map((v) => Math.round(parseFloat(v))));
  expect(colunas[0]).toBe(100);
  expect(colunas[4]).toBeGreaterThanOrEqual(130);
  expect(Math.abs((colunas[1] ?? 0) / (colunas[3] ?? 1) - 1.4)).toBeLessThan(0.05);
  expect(await linha(page, "Aluguel").evaluate((el) => [getComputedStyle(el).padding, getComputedStyle(el).borderTopWidth])).toEqual(["12px 16px", "1px"]);
});

test("CA2 e CA3: em 390, cartão por lançamento, sem tabela nem rolagem lateral", async ({ page }) => {
  await novaConta(page);
  await abrir(page, 390);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await expect(conteudo(page).locator("thead")).not.toBeInViewport();
  const cartao = linha(page, "Geladeira");
  const descricao = cartao.locator(".mo-tabela__destaque");
  const valor = cartao.getByText("R$ 1.000,00");
  expect(await tipo(descricao)).toMatchObject({ tamanho: "16px", peso: "700" });
  expect(await tipo(valor)).toMatchObject({ tamanho: "16px" });
  expect(await tipo(editar(page, "Geladeira"))).toMatchObject({ tamanho: "12px", peso: "700", cor: await corDoToken(page, "--md-action") });
  const meta = cartao.locator(".mo-tabela__meta").first();
  expect(await tipo(meta)).toMatchObject({ tamanho: "12px", cor: await corDoToken(page, "--md-text-muted") });
  const [caixaDescricao, caixaValor, caixaMeta] = await Promise.all([descricao, valor, meta].map((alvo) => alvo.boundingBox()));
  expect((caixaValor?.y ?? 0) + (caixaValor?.height ?? 0)).toBeLessThanOrEqual((caixaMeta?.y ?? 0) + 1);
  expect(caixaDescricao?.x ?? 1).toBeLessThan(caixaValor?.x ?? 0);
  await expect(cartao.locator(".mo-tabela__marca:visible")).toHaveText("1/3");
  // 2ª linha: "data · item · pagamento"; o "·" é desenhado pelo CSS entre as partes.
  await expect(cartao.locator(".mo-tabela__meta")).toHaveText([/^\d{2}\/\d{2}\/\d{4}$/, "Supermercado", "Cartão 066"]);
  const separadores = await cartao.locator(".mo-tabela__meta").evaluateAll((partes) => partes.map((el) => getComputedStyle(el, "::before").content));
  expect(separadores).toEqual(["none", '"·"', '"·"']);
  await expect(cartao).not.toContainText("Fatura");
  await expect(cartao).not.toContainText("restam");
  // Descrição longa quebra sem empurrar o valor para fora.
  const longo = linha(page, "Mercado da semana com uma descrição bem comprida para quebrar a linha");
  const caixaLongo = await longo.getByText("R$ 745,90").boundingBox();
  expect((caixaLongo?.x ?? 999) + (caixaLongo?.width ?? 0)).toBeLessThanOrEqual(390);
});

test("CA3 e CA4: em 1280, marca 1/3 ao lado da descrição; fatura e parcela só no painel", async ({ page }) => {
  await novaConta(page);
  await abrir(page, 1280);
  const marca = linha(page, "Geladeira").locator(".mo-tabela__marca:visible");
  await expect(marca).toHaveText("1/3");
  expect(await tipo(marca)).toMatchObject({ tamanho: "12px", peso: "400" });
  await expect(linha(page, "Geladeira")).not.toContainText("Fatura");
  await editar(page, "Geladeira").click();
  const painel = page.getByRole("dialog", { name: "Editar lançamento" });
  await expect(painel.locator(".mo-formulario__apoio")).toHaveText(/^Parcela 1 de 3 · restam 2 · Fatura \d{2}\/\d{4}$/);
  await painel.getByRole("button", { name: "Cancelar" }).click();
  await editar(page, "Aluguel").click();
  await expect(painel).toBeVisible();
  await expect(painel.locator(".mo-formulario__apoio")).toHaveCount(0);
});

test("CA5: uma parada de Tab por lançamento; linha, cartão e Editar abrem o painel; foco volta ao Editar", async ({ page }) => {
  await novaConta(page);
  await abrir(page, 1280);
  const focaveis = await conteudo(page).locator("tbody").evaluate((corpo) =>
    [...corpo.querySelectorAll<HTMLElement>("a, button, input, select, [tabindex]")].filter((el) => el.tabIndex >= 0).map((el) => el.getAttribute("aria-label")),
  );
  expect(focaveis).toHaveLength(4);
  expect(focaveis).toContain("Editar Geladeira");
  const painel = page.getByRole("dialog", { name: "Editar lançamento" });

  await linha(page, "Geladeira").getByText("Supermercado").click();
  await expect(painel).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(editar(page, "Geladeira")).toBeFocused();

  await editar(page, "Aluguel").focus();
  await page.keyboard.press("Enter");
  await expect(painel).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(editar(page, "Aluguel")).toBeFocused();

  await abrir(page, 390);
  await linha(page, "Geladeira").locator(".mo-tabela__meta").first().click();
  await expect(painel).toBeVisible();
});

test("CA6: rodapé com quantos aparecem do total do mês", async ({ page }) => {
  await novaConta(page);
  await abrir(page, 1280);
  const rodape = conteudo(page).locator(".mo-lancamentos__rodape");
  await expect(rodape).toHaveText("Mostrando 4 de 4 lançamentos do mês.");
  expect(await tipo(rodape)).toMatchObject({ tamanho: "12px", cor: await corDoToken(page, "--md-text-muted") });
  await page.getByLabel("Buscar por descrição").fill("aluguel");
  await expect(rodape).toHaveText("Mostrando 1 de 4 lançamentos do mês.");
  await page.getByLabel("Buscar por descrição").fill("não existe");
  await expect(conteudo(page).getByText('Nenhum resultado para "não existe"')).toBeVisible();
  await expect(rodape).toHaveCount(0);
});

test("CA7: filtros em botões; menu em 1280, folha em 390; o endereço não muda de forma", async ({ page }) => {
  await novaConta(page);
  await abrir(page, 1280);
  const item = page.locator("#filtro-item");
  await expect(item).toHaveAccessibleName("Item: Todos os itens");
  await expect(item).toHaveText(/^Todos os itens\s*›$/);
  await item.click();
  const menu = page.getByRole("menu", { name: "Item" });
  await expect(menu).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await menu.getByRole("menuitemradio", { name: "Aluguel" }).click();
  await expect(page).toHaveURL(/[?&]item=/);
  await expect(item).toHaveAccessibleName("Item: Aluguel");
  await expect(item).toBeFocused();
  await expect(conteudo(page).locator(".mo-lancamentos__rodape")).toHaveText("Mostrando 1 de 4 lançamentos do mês.");

  await abrir(page, 390);
  const pagamento = page.locator("#filtro-pagamento");
  await pagamento.click();
  const folha = page.getByRole("dialog", { name: "Pagamento" });
  await expect(folha).toBeVisible();
  await expect(page.getByRole("menu")).toHaveCount(0);
  // A folha sobe de baixo: mede depois da animação, encostada no pé da tela.
  await expect.poll(async () => {
    const caixa = await folha.boundingBox();
    return Math.round((caixa?.y ?? 0) + (caixa?.height ?? 0));
  }).toBe(900);
  for (const opcao of await folha.getByRole("button", { name: /Todos os pagamentos|Débito|Pix|Dinheiro|Crédito/ }).all()) {
    expect((await opcao.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(48);
  }
  await folha.getByRole("button", { name: "Pix" }).click();
  await expect(folha).toHaveCount(0);
  await expect(page).toHaveURL(/[?&]pagamento=pix/);
  await expect(pagamento).toHaveAccessibleName("Pagamento: Pix");
  await expect(pagamento).toBeFocused();
  // Lugar no celular (P4): busca na largura toda; os dois botões lado a lado, meia largura cada.
  const [busca, botaoItem, botaoPagamento] = await Promise.all(
    [page.getByLabel("Buscar por descrição"), item, pagamento].map((alvo) => alvo.boundingBox()),
  );
  expect(Math.round(botaoItem?.y ?? 0)).toBe(Math.round(botaoPagamento?.y ?? 1));
  expect(botaoItem?.y ?? 0).toBeGreaterThan(busca?.y ?? 0);
  expect(Math.abs((botaoItem?.width ?? 0) - (botaoPagamento?.width ?? 0))).toBeLessThanOrEqual(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

  await pagamento.click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(pagamento).toBeFocused();
});
