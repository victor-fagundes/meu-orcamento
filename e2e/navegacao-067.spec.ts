import { expect, test, type Locator, type Page } from "@playwright/test";

/** 067: navegação comum e "Registrar lançamento" de qualquer tela. Cada teste cria a própria conta, com dados inventados. */
test.describe.configure({ mode: "default", timeout: 180_000 });

const hoje = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
const MES = hoje.slice(0, 7);
const [anoAtual, mesAtual] = MES.split("-").map(Number) as [number, number];
const OUTRO_MES = mesAtual === 1 ? `${anoAtual - 1}-12` : `${anoAtual}-${String(mesAtual - 1).padStart(2, "0")}`;

const conteudo = (page: Page) => page.locator("main#conteudo");
const lateral = (page: Page) => page.locator("#registrar-lateral");
const flutuante = (page: Page) => page.locator("#registrar-flutuante");
const painel = (page: Page) => page.getByRole("dialog", { name: "Registrar lançamento" });

type Item = { id: string; nome: string };

async function novaConta(page: Page, lancamentos = 0): Promise<void> {
  const email = `n067-${Date.now()}-${Math.random().toString(36).slice(2)}@test.local`;
  const cadastro = await page.request.post("/api/auth/sign-up/email", {
    headers: { origin: "http://localhost:3000" },
    data: { name: "Lote 6 nav", email, password: "senha-de-teste" },
  });
  expect(cadastro.ok()).toBeTruthy();
  if (lancamentos === 0) return;
  const { itens } = (await (await page.request.get("/api/v1/itens")).json()) as { itens: Item[] };
  const item = itens.find((i) => i.nome === "Supermercado");
  if (!item) throw new Error("sem Supermercado");
  for (let n = 1; n <= lancamentos; n += 1) {
    const dados = { itemId: item.id, descricao: `Compra ${n}`, valorCentavos: 1000 + n, dataISO: `${MES}-01`, pagamento: "deb" };
    expect((await page.request.post("/api/v1/lancamentos", { data: dados })).ok()).toBeTruthy();
  }
}

async function abrir(page: Page, largura: number, rota: string): Promise<void> {
  await page.setViewportSize({ width: largura, height: 900 });
  // O site local às vezes aborta a primeira carga enquanto compila: tenta de novo.
  await expect(async () => {
    await page.goto(rota);
  }).toPass({ timeout: 60_000 });
  await expect(page.locator(".mo-skeleton")).toHaveCount(0, { timeout: 30_000 });
}

/** Abre "Registrar lançamento": direto no "+ Registrar"; pelo "Lançamento" do "+ Novo" onde a tela tem ação própria (070, R2). */
async function registrarPor(page: Page, botao: Locator): Promise<void> {
  await botao.click();
  const tipo = await botao.getAttribute("aria-haspopup");
  if (tipo === "menu") await page.getByRole("menuitem", { name: "Lançamento" }).click();
  else if (tipo === "dialog") await page.getByRole("dialog", { name: "Novo" }).getByRole("button", { name: "Lançamento" }).click();
}

async function caixa(alvo: Locator) {
  const c = await alvo.boundingBox();
  if (!c) throw new Error("sem caixa");
  return c;
}

async function preencherDebito(page: Page, valor: string, descricao: string): Promise<void> {
  const p = painel(page);
  await p.getByLabel("Item").selectOption({ label: "Supermercado · Alimentação" });
  await p.getByLabel("Valor (R$)").fill(valor);
  await p.getByLabel("Data").fill(hoje);
  await p.getByLabel("Descrição").fill(descricao);
  await p.getByLabel("Pagamento").selectOption({ label: "Débito" });
}

test("CA1: em 1280, o botão do topo da lateral em todas as telas, e Lançamentos sem Registrar no cabeçalho", async ({ page }) => {
  await novaConta(page);
  for (const rota of ["/app/resumo", "/app/orcamento", "/app/lancamentos", "/app/ano", "/app/ajustes", "/app/ajustes/cartoes"]) {
    await abrir(page, 1280, rota);
    const botao = lateral(page);
    // Orçamento e Cartões têm ação própria: "+ Novo" com "Lançamento" primeiro (070, R2).
    const comNovo = rota === "/app/orcamento" || rota === "/app/ajustes/cartoes";
    await expect(botao, rota).toBeVisible();
    await expect(botao).toHaveAccessibleName(comNovo ? "Novo, abre opções" : "Registrar lançamento");
    await expect(botao).toHaveText(comNovo ? "+ Novo" : "+ Registrar");
    const nav = page.getByRole("navigation", { name: "Principal" });
    const [b, n, resumo, marca] = await Promise.all([
      caixa(botao), caixa(nav), caixa(nav.getByRole("button", { name: "Resumo" })), caixa(nav.locator(".mo-nav__marca")),
    ]);
    expect(b.y).toBeGreaterThan(marca.y + marca.height - 1);
    expect(b.y + b.height).toBeLessThanOrEqual(resumo.y);
    expect(Math.abs(b.width - (n.width - 32))).toBeLessThanOrEqual(1);
    await expect(flutuante(page)).toBeHidden();
    await botao.click();
    if (comNovo) await page.getByRole("menuitem", { name: "Lançamento" }).click();
    await expect(painel(page)).toBeVisible();
    await painel(page).getByRole("button", { name: "Cancelar" }).click();
    await expect(painel(page)).toHaveCount(0);
  }
  await abrir(page, 1280, "/app/lancamentos");
  await expect(page.locator(".mo-shell__cabecalho").getByRole("button", { name: /Registrar/ })).toHaveCount(0);
});

test("CA2: em 390, o flutuante em 4 telas e ausente em Ajustes e Entrar", async ({ page }) => {
  await novaConta(page);
  for (const rota of ["/app/resumo", "/app/orcamento", "/app/lancamentos", "/app/ano"]) {
    await abrir(page, 390, rota);
    const botao = flutuante(page);
    const comNovo = rota === "/app/orcamento"; // 070, R2
    await expect(botao, rota).toBeVisible();
    await expect(botao).toHaveAccessibleName(comNovo ? "Novo, abre opções" : "Registrar lançamento");
    await expect(botao).toHaveText(comNovo ? "+ Novo" : "+ Registrar");
    expect(Math.round((await caixa(botao)).height)).toBe(48);
    await expect(lateral(page)).toBeHidden();
  }
  await expect(page.locator(".mo-shell__cabecalho").getByRole("button", { name: /Registrar/ })).toHaveCount(0);
  // Cartões passou a ter o flutuante (070, R6).
  for (const rota of ["/app/ajustes", "/app/ajustes/conta"]) {
    await abrir(page, 390, rota);
    await expect(flutuante(page), rota).toHaveCount(0);
  }
  await page.context().clearCookies();
  await abrir(page, 390, "/login");
  await expect(flutuante(page)).toHaveCount(0);
});

test("CA3: a data abre no mês da tela", async ({ page }) => {
  await novaConta(page);
  const casos: Array<[number, string, string]> = [
    [390, `/app/orcamento?mes=${OUTRO_MES}`, `${OUTRO_MES}-01`],
    [390, `/app/resumo?mes=${MES}`, hoje],
    [390, "/app/ano", hoje],
    [1280, "/app/ajustes", hoje],
    [1280, `/app/lancamentos?mes=${OUTRO_MES}`, `${OUTRO_MES}-01`],
  ];
  for (const [largura, rota, data] of casos) {
    await abrir(page, largura, rota);
    await registrarPor(page, largura < 720 ? flutuante(page) : lateral(page));
    await expect(painel(page).getByLabel("Data"), rota).toHaveValue(data);
    await page.keyboard.press("Escape");
    await expect(painel(page)).toHaveCount(0);
  }
});

test("CA4: registrar a partir de outras telas atualiza a tela sem recarregar", async ({ page }) => {
  await novaConta(page);
  const telas: Array<[string, Locator]> = [
    ["/app/resumo", page.getByRole("region", { name: "Disponível neste mês" })],
    ["/app/orcamento?tipo=V", page.getByRole("region", { name: "Variáveis" })],
    ["/app/ano", page.getByRole("table", { name: /Realizado de/ })],
    ["/app/lancamentos", conteudo(page)],
  ];
  let n = 0;
  for (const [rota, alvo] of telas) {
    n += 1;
    await abrir(page, 1280, rota);
    const antes = await alvo.innerText();
    await page.evaluate(() => {
      (window as unknown as { marcaSemRecarregar: boolean }).marcaSemRecarregar = true;
    });
    await registrarPor(page, lateral(page));
    await preencherDebito(page, "12,34", `Café ${n}`);
    await painel(page).getByRole("button", { name: "Salvar" }).click();
    await expect(painel(page)).toHaveCount(0);
    await expect(page.getByRole("status").filter({ hasText: "Lançamento salvo." })).toBeVisible();
    await expect.poll(() => alvo.innerText(), { message: rota }).not.toBe(antes);
    expect(await page.evaluate(() => (window as unknown as { marcaSemRecarregar?: boolean }).marcaSemRecarregar)).toBe(true);
  }
  await expect(conteudo(page).getByRole("button", { name: "Editar Café 4", exact: true })).toBeVisible();
});

test("CA5: parcelado aberto pelo Orçamento grava 3334, 3333 e 3333 centavos", async ({ page }) => {
  await novaConta(page);
  expect((await page.request.post("/api/v1/cartoes", {
    data: { apelido: "Cartão 067", diaFechamento: 20, diaVencimento: 28, instituicao: "Teste", ultimos4: "6707" },
  })).ok()).toBeTruthy();
  await abrir(page, 390, "/app/orcamento");
  await registrarPor(page, flutuante(page));
  const p = painel(page);
  await p.getByLabel("Item").selectOption({ label: "Supermercado · Alimentação" });
  await p.getByLabel("Valor (R$)").fill("100,00");
  await p.getByLabel("Descrição").fill("Fogão 067");
  await p.getByLabel("Pagamento").selectOption({ label: "Crédito" });
  await p.getByLabel("Cartão").selectOption({ label: "Cartão 067" });
  await p.getByRole("switch", { name: "Parcelar" }).click();
  await p.getByLabel("Parcelas").fill("3");
  await expect(p.getByText("Prévia: 3 parcelas")).toBeVisible();
  await p.getByRole("button", { name: "Salvar" }).click();
  await expect(p).toHaveCount(0);
  // As parcelas caem em meses seguintes: a lista da API é por competência.
  const valores: number[] = [];
  for (let k = 0; k < 5; k += 1) {
    const total = (mesAtual - 1) + k;
    const competencia = `${anoAtual + Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, "0")}`;
    const { lancamentos } = (await (await page.request.get(`/api/v1/lancamentos?competencia=${competencia}`)).json()) as {
      lancamentos: { descricao: string; valorCentavos: number }[];
    };
    valores.push(...lancamentos.filter((l) => l.descricao.startsWith("Fogão 067")).map((l) => l.valorCentavos));
  }
  expect(valores.sort((a, b) => b - a)).toEqual([3334, 3333, 3333]);
});

test("CA6: falha ao salvar mantém o formulário aberto e nada é gravado", async ({ page }) => {
  await novaConta(page);
  await abrir(page, 1280, "/app/resumo");
  await lateral(page).click();
  await preencherDebito(page, "45,67", "Falha 067");
  await page.route("**/app/resumo**", (rota) => (rota.request().method() === "POST" ? rota.abort() : rota.continue()));
  await painel(page).getByRole("button", { name: "Salvar" }).click();
  await expect(painel(page).getByRole("alert")).toHaveText("Não foi possível salvar. Os campos continuam preenchidos.");
  await expect(painel(page).getByLabel("Descrição")).toHaveValue("Falha 067");
  await page.unroute("**/app/resumo**");
  const { lancamentos } = (await (await page.request.get("/api/v1/lancamentos")).json()) as { lancamentos: { descricao: string }[] };
  expect(lancamentos.some((l) => l.descricao === "Falha 067")).toBe(false);
});

test("CA7: teclado, anel de foco e o foco volta ao botão", async ({ page }) => {
  await novaConta(page);
  for (const [largura, alvo] of [[1280, lateral(page)], [390, flutuante(page)]] as const) {
    await abrir(page, largura, "/app/resumo");
    await alvo.focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(alvo).toBeFocused();
    const anel = await alvo.evaluate((el) => {
      const s = getComputedStyle(el);
      return { estilo: s.outlineStyle, largura: s.outlineWidth };
    });
    expect(anel.estilo).toBe("solid");
    expect(Number.parseFloat(anel.largura)).toBeGreaterThanOrEqual(2);
    const c = await caixa(alvo);
    expect(c.width).toBeGreaterThanOrEqual(48);
    expect(c.height).toBeGreaterThanOrEqual(48);
    await page.keyboard.press("Enter");
    await expect(painel(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(painel(page)).toHaveCount(0);
    await expect(alvo).toBeFocused();
    await alvo.click();
    await preencherDebito(page, "1,00", `Foco ${largura}`);
    await painel(page).getByRole("button", { name: "Salvar" }).click();
    await expect(painel(page)).toHaveCount(0);
    await expect(alvo).toBeFocused();
  }
});

test("CA7: editar um lançamento para outro mês devolve o foco ao botão de registrar", async ({ page }) => {
  await novaConta(page, 1);
  await abrir(page, 1280, `/app/lancamentos?mes=${MES}`);
  await conteudo(page).getByRole("button", { name: "Editar Compra 1", exact: true }).click();
  const edicao = page.getByRole("dialog", { name: "Editar lançamento" });
  await edicao.getByLabel("Data").fill(`${OUTRO_MES}-15`);
  await edicao.getByRole("button", { name: "Salvar" }).click();
  await expect(edicao).toHaveCount(0);
  await expect(lateral(page)).toBeFocused();
});

test("CA8: em 390, aviso com Desfazer acima do botão e rodapé visível no fim", async ({ page }) => {
  await novaConta(page, 20);
  await abrir(page, 390, `/app/lancamentos?mes=${MES}`);
  await conteudo(page).getByRole("button", { name: "Editar Compra 1", exact: true }).click();
  await page.getByRole("button", { name: "Excluir lançamento" }).click();
  await page.getByRole("dialog", { name: "Excluir lançamento?" }).getByRole("button", { name: "Excluir lançamento" }).click();
  const aviso = page.locator(".mo-snackbar");
  await expect(aviso).toContainText("Lançamento excluído.");
  const [a, b] = await Promise.all([caixa(aviso), caixa(flutuante(page))]);
  const separados = a.y + a.height <= b.y || b.y + b.height <= a.y || a.x + a.width <= b.x || b.x + b.width <= a.x;
  expect(separados).toBe(true);
  expect(a.y).toBeGreaterThanOrEqual(0);
  await expect(page.locator(".mo-snackbar")).toHaveCount(0, { timeout: 15_000 });
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  const rodape = page.locator(".mo-lancamentos__rodape");
  await expect(rodape).toHaveText("Mostrando 19 de 19 lançamentos do mês.");
  const [r, f] = await Promise.all([caixa(rodape), caixa(flutuante(page))]);
  expect(r.y + r.height).toBeLessThanOrEqual(f.y);
});

test("CA9: barra de baixo cabe em 360 e 390, e o painel cobre barras e flutuante", async ({ page }) => {
  await novaConta(page);
  for (const largura of [360, 390]) {
    await abrir(page, largura, "/app/resumo");
    const nav = page.getByRole("navigation", { name: "Principal" });
    const n = await caixa(nav);
    expect(n.x).toBeGreaterThanOrEqual(0);
    expect(n.x + n.width).toBeLessThanOrEqual(largura);
    for (const nome of ["Resumo", "Orçamento", "Lançamentos", "Ano", "Ajustes"]) {
      const aba = await caixa(nav.getByRole("button", { name: nome }));
      expect(aba.x + aba.width, nome).toBeLessThanOrEqual(largura);
    }
    const ativa = nav.getByRole("button", { name: "Resumo" });
    expect(await ativa.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
    expect(await ativa.locator(".mo-nav__icone").evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe("rgba(0, 0, 0, 0)");
    await flutuante(page).click();
    await expect(painel(page)).toBeVisible();
    const camadas = await page.evaluate(() => {
      const z = (seletor: string) => Number(getComputedStyle(document.querySelector(seletor) as Element).zIndex) || 0;
      return { fundo: z(".mo-formulario-fundo"), fab: z(".mo-fab"), nav: z(".mo-shell__nav .mo-nav") };
    });
    expect(camadas.fundo).toBeGreaterThan(camadas.fab);
    expect(camadas.fundo).toBeGreaterThan(camadas.nav);
    await page.keyboard.press("Escape");
  }
});

test("CA10: sem sessão vai para Entrar; item de outra conta responde 404", async ({ page, browser }) => {
  await novaConta(page);
  const { itens } = (await (await page.request.get("/api/v1/itens")).json()) as { itens: Item[] };
  const alheio = itens[0];
  if (!alheio) throw new Error("sem item");
  const outra = await browser.newPage();
  const email = `n067-outra-${Date.now()}@test.local`;
  expect((await outra.request.post("/api/auth/sign-up/email", {
    headers: { origin: "http://localhost:3000" },
    data: { name: "Outra", email, password: "senha-de-teste" },
  })).ok()).toBeTruthy();
  const tentativa = await outra.request.post("/api/v1/lancamentos", {
    data: { itemId: alheio.id, descricao: "Alheio", valorCentavos: 100, dataISO: hoje, pagamento: "deb" },
  });
  expect(tentativa.status()).toBe(404);
  await outra.close();
  await page.context().clearCookies();
  await abrir(page, 1280, "/app/resumo");
  await expect(page).toHaveURL(/\/login/);
  await expect(lateral(page)).toHaveCount(0);
  await expect(flutuante(page)).toHaveCount(0);
});

test("Ponto 2: abrir e fechar o formulário não muda a rolagem", async ({ page }) => {
  await novaConta(page, 20);
  await abrir(page, 390, `/app/lancamentos?mes=${MES}`);
  await page.evaluate(() => window.scrollTo(0, 600));
  const antes = await page.evaluate(() => window.scrollY);
  expect(antes).toBeGreaterThan(0);
  await flutuante(page).click();
  await page.keyboard.press("Escape");
  await expect(painel(page)).toHaveCount(0);
  expect(await page.evaluate(() => window.scrollY)).toBe(antes);
});
