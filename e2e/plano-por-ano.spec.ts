import { expect, test, type Page } from "@playwright/test";

/** Plano por ano e Copiar ano anterior (059). Usa 2027 e 2028 da conta demo; 2026 volta como estava. */
test.describe.configure({ mode: "serial", timeout: 120_000 });

const ALUGUEL = [...Array<number>(11).fill(180000), 190000];
const ZEROS = Array<number>(12).fill(0);

type ItemDoPlano = { id: string; nome: string; tipo: string; grupo: string; planoCentavos: number[] };
let originais: ItemDoPlano[] = [];

async function entrar(page: Page) {
  await page.goto("/login");
  await page.locator('input[name="email"]').fill("demo@local.test");
  await page.locator('input[name="password"]').fill("demo1234");
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL("**/app/**");
}

async function planos(page: Page, ano: number): Promise<ItemDoPlano[]> {
  const resposta = await page.request.get(`/api/v1/plano?competencia=${ano}-01`);
  expect(resposta.ok()).toBeTruthy();
  return ((await resposta.json()) as { itens: ItemDoPlano[] }).itens;
}

async function gravar(page: Page, itemId: string, ano: number, mesesCentavos: number[]) {
  const resposta = await page.request.put("/api/v1/plano", { data: { itemId, ano, mesesCentavos } });
  expect(resposta.ok()).toBeTruthy();
}

async function zerar(page: Page, ano: number) {
  for (const item of await planos(page, ano)) {
    if (item.planoCentavos.some((c) => c !== 0)) await gravar(page, item.id, ano, ZEROS);
  }
}

async function aluguel(page: Page, ano: number): Promise<ItemDoPlano> {
  const item = (await planos(page, ano)).find((i) => i.nome === "Aluguel" && i.grupo === "Moradia" && i.tipo === "F");
  expect(item).toBeDefined();
  return item!;
}

async function abrirPainel(page: Page, mes: string, nome = "Aluguel") {
  await page.goto(`/app/orcamento?mes=${mes}&tipo=F&aberta=Moradia`);
  await page.locator("main#conteudo").getByRole("button", { name: new RegExp(`^${nome}`) }).first().click();
  const painel = page.getByRole("dialog", { name: nome });
  await expect(painel).toBeVisible();
  return painel;
}

async function capturar(page: Page, nome: string) {
  const antes = page.viewportSize();
  for (const largura of [1280, 390]) {
    await page.setViewportSize({ width: largura, height: 900 });
    for (const tema of ["claro", "escuro"]) {
      await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), tema === "claro" ? "light" : "dark");
      const alvo = page.getByRole("dialog").first();
      if (await alvo.count()) await alvo.evaluate((el) => el.scrollIntoView({ block: "center" }));
      else await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: `tests/visual/out/059-${nome}-${largura}-${tema}.png` });
    }
  }
  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
  if (antes) await page.setViewportSize(antes);
}

test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage();
  await entrar(page);
  originais = await planos(page, 2026);
  await zerar(page, 2027);
  await zerar(page, 2028);
  await gravar(page, (await aluguel(page, 2026)).id, 2026, ALUGUEL);
  await page.close();
});

test.afterAll(async ({ browser }) => {
  const page = await browser.newPage();
  await entrar(page);
  await zerar(page, 2027);
  for (const item of await planos(page, 2026)) {
    const antes = originais.find((o) => o.id === item.id);
    if (antes && JSON.stringify(antes.planoCentavos) !== JSON.stringify(item.planoCentavos)) {
      await gravar(page, item.id, 2026, antes.planoCentavos);
    }
  }
  await page.close();
});

test("CA5 e CA6: copia o ano anterior no painel; sem plano, avisa", async ({ page }) => {
  await entrar(page);
  let painel = await abrirPainel(page, "2028-03");
  await painel.getByRole("button", { name: "Copiar ano anterior" }).click();
  await expect(painel.getByRole("status")).toHaveText(
    "Não há plano de 2027 para copiar. Os valores de março não mudaram.",
  );
  await capturar(page, "painel-sem-plano");
  expect((await aluguel(page, 2028)).planoCentavos).toEqual(ZEROS);

  painel = await abrirPainel(page, "2027-03");
  await capturar(page, "painel");
  await painel.getByLabel("Valor do mês").fill("999,99");
  await painel.getByRole("button", { name: "Copiar ano anterior" }).click();
  await expect(painel.getByRole("status")).toHaveText("Plano de 2026 copiado para 2027.");
  await expect(painel.getByLabel("Valor do mês")).toHaveValue(/1.?800,00/);
  await capturar(page, "painel-copiado");
  expect((await aluguel(page, 2027)).planoCentavos).toEqual(ALUGUEL);
  expect((await aluguel(page, 2026)).planoCentavos).toEqual(ALUGUEL);

  // Salvar logo depois da cópia não traz de volta os zeros de antes dela.
  await painel.getByRole("button", { name: "Salvar plano" }).click();
  await expect(painel).toBeHidden();
  expect((await aluguel(page, 2027)).planoCentavos).toEqual(ALUGUEL);
});

test("CA2 e CA7: janeiro de 2027 não muda 2026, e a cópia pergunta antes de trocar", async ({ page }) => {
  await entrar(page);
  const item = await aluguel(page, 2027);
  await gravar(page, item.id, 2027, ZEROS);
  let painel = await abrirPainel(page, "2027-01");
  await painel.getByLabel("Valor do mês").fill("2.000,00");
  await painel.getByRole("button", { name: "Salvar plano" }).click();
  await expect(painel).toBeHidden();
  const janeiro = [200000, ...ZEROS.slice(1)];
  expect((await aluguel(page, 2027)).planoCentavos).toEqual(janeiro);
  expect((await aluguel(page, 2026)).planoCentavos).toEqual(ALUGUEL);

  painel = await abrirPainel(page, "2027-01");
  const pergunta = page.getByRole("dialog", { name: "Copiar o plano de 2026?" });
  for (const sair of ["Cancelar", "Esc", "fora"]) {
    await painel.getByRole("button", { name: "Copiar ano anterior" }).click();
    await expect(pergunta).toContainText("Os 12 valores de 2027 deste item serão trocados.");
    if (sair === "Cancelar") {
      await capturar(page, "pergunta");
      await pergunta.getByRole("button", { name: "Cancelar" }).click();
    } else if (sair === "Esc") await page.keyboard.press("Escape");
    else await page.mouse.click(5, 5);
    await expect(pergunta).toBeHidden();
    await expect(painel).toBeVisible();
    expect((await aluguel(page, 2027)).planoCentavos).toEqual(janeiro);
  }
  await painel.getByRole("button", { name: "Copiar ano anterior" }).click();
  await pergunta.getByRole("button", { name: "Copiar", exact: true }).click();
  await expect(painel.getByRole("status")).toHaveText("Plano de 2026 copiado para 2027.");
  expect((await aluguel(page, 2027)).planoCentavos).toEqual(ALUGUEL);
  await painel.getByRole("button", { name: "Copiar ano anterior" }).click();
  await expect(pergunta).toBeHidden();
  await expect(painel.getByRole("status")).toHaveText("Plano de 2026 copiado para 2027.");
});

test("CA9: falha ao copiar mantém o plano e avisa no painel", async ({ page }) => {
  await entrar(page);
  const painel = await abrirPainel(page, "2027-01");
  await page.route("**/app/orcamento**", (rota) =>
    rota.request().method() === "POST" ? rota.abort() : rota.continue(),
  );
  await painel.getByRole("button", { name: "Copiar ano anterior" }).click();
  await expect(painel.getByText("Não foi possível salvar. Os campos continuam preenchidos.")).toBeVisible();
  await page.unroute("**/app/orcamento**");
  expect((await aluguel(page, 2027)).planoCentavos).toEqual(ALUGUEL);
});

test("CA4 e CA10: copia tudo na tela Ano, e o botão some", async ({ page }) => {
  await entrar(page);
  await zerar(page, 2027);
  const de2026 = await planos(page, 2026);
  await page.goto("/app/ano?ano=2027");
  const botao = page.getByRole("button", { name: "Copiar planejamento de 2026" });
  await expect(botao).toBeVisible();
  await expect(page.getByText("Copie o planejamento de 2026 para começar.")).toBeVisible();
  await capturar(page, "ano-com-botao");
  await page.getByRole("radiogroup").getByText("Planejado", { exact: true }).click();
  await expect(botao).toBeVisible();

  await page.route("**/app/ano**", (rota) => (rota.request().method() === "POST" ? rota.abort() : rota.continue()));
  await botao.click();
  await expect(page.getByText("Não foi possível copiar o planejamento.")).toBeVisible();
  await page.unroute("**/app/ano**");
  expect((await planos(page, 2027)).every((i) => i.planoCentavos.every((c) => c === 0))).toBe(true);

  await botao.click();
  await expect(page.getByText("Planejamento de 2026 copiado para 2027.")).toBeVisible();
  await expect(botao).toHaveCount(0);
  await expect(page.getByText("Não foi possível copiar o planejamento.")).toHaveCount(0);
  await capturar(page, "ano-copiado");
  const de2027 = await planos(page, 2027);
  expect(de2027.map((i) => i.planoCentavos)).toEqual(de2026.map((i) => i.planoCentavos));
  expect(await planos(page, 2026)).toEqual(de2026);
  await page.goto("/app/ano?ano=2027");
  await expect(botao).toHaveCount(0);
  await page.goto("/app/orcamento?mes=2027-01&tipo=F&aberta=Moradia");
  await capturar(page, "orcamento");
});

test("CA13: a prévia da planilha diz o ano do plano", async ({ page }) => {
  await entrar(page);
  await page.goto("/app/ajustes/importar-planilha");
  await page.locator('input[type="file"]').first().setInputFiles({
    name: "plano.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      "Tipo;Categoria;Item;Janeiro;Fevereiro;Março;Abril\nDespesas Fixas;Moradia;Aluguel;1.000,50;;;\n",
      "utf8",
    ),
  });
  const ano = new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", year: "numeric" }).format(new Date());
  await expect(page.getByText(`Os valores vão para o plano de ${ano}.`)).toBeVisible();
});
