import { expect, test, type Page } from "@playwright/test";

/** 069: telas de antes de entrar. Contas e e-mails inventados. */
test.describe.configure({ mode: "default", timeout: 120_000 });

const SENHA = "senha-de-teste";
const TELAS = ["/login", "/cadastro", "/esqueci-senha", "/login?sessao=expirada"] as const;

async function abrir(page: Page, caminho: string, largura: number, tema: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("mo-tema", t), tema);
  await page.setViewportSize({ width: largura, height: 900 });
  await page.goto(caminho);
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
}

async function caixa(page: Page, seletor: string) {
  const b = await page.locator(seletor).first().boundingBox();
  if (!b) throw new Error(`sem caixa: ${seletor}`);
  return b;
}

const corDoCampo = (page: Page) =>
  page.evaluate(() => {
    const prova = document.createElement("div");
    prova.style.background = "var(--md-field)";
    document.body.appendChild(prova);
    const cor = getComputedStyle(prova).backgroundColor;
    prova.remove();
    return cor;
  });

async function novaConta(page: Page): Promise<string> {
  const email = `entrada-${Date.now()}-${Math.random().toString(36).slice(2)}@test.local`;
  const r = await page.request.post("/api/auth/sign-up/email", {
    headers: { origin: "http://localhost:3000" },
    data: { name: "Pessoa Entrada", email, password: SENHA },
  });
  expect(r.ok()).toBeTruthy();
  await page.context().clearCookies();
  return email;
}

test("CA1: em 1280, painel de 560 com fundo field e formulário de 400 centrado em 920", async ({ page }) => {
  for (const tema of ["light", "dark"] as const) {
    for (const caminho of TELAS) {
      await abrir(page, caminho, 1280, tema);
      const painel = await caixa(page, ".mo-entrada__painel");
      expect(painel.x).toBe(0);
      expect(painel.width).toBe(560);
      expect(painel.height).toBe(900);
      const fundo = await page.locator(".mo-entrada__painel").evaluate((el) => getComputedStyle(el).backgroundColor);
      expect(fundo).toBe(await corDoCampo(page));
      const form = await caixa(page, ".mo-entrada__formulario");
      expect(form.width).toBe(400);
      expect(Math.abs(form.x + form.width / 2 - 920)).toBeLessThanOrEqual(2);
    }
  }
});

test("CA2: em 1920, painel continua com 560 e o formulário fica centrado em 1240", async ({ page }) => {
  for (const caminho of TELAS) {
    await abrir(page, caminho, 1920);
    expect((await caixa(page, ".mo-entrada__painel")).width).toBe(560);
    const form = await caixa(page, ".mo-entrada__formulario");
    expect(form.width).toBe(400);
    expect(Math.abs(form.x + form.width / 2 - 1240)).toBeLessThanOrEqual(2);
  }
});

test("CA3: 959 sem painel e no topo; 960 em duas colunas sem quebrar a marca", async ({ page }) => {
  await abrir(page, "/login", 959);
  const fundo = await page.locator(".mo-entrada__painel").evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(fundo).not.toBe(await corDoCampo(page));
  expect((await caixa(page, ".mo-entrada__marca")).y).toBeLessThanOrEqual(48);

  const alturas = async () => ({
    nome: (await caixa(page, ".mo-entrada__nome")).height,
    frase: (await caixa(page, ".mo-entrada__frase")).height,
  });
  await abrir(page, "/login", 1280);
  const em1280 = await alturas();
  await page.setViewportSize({ width: 960, height: 900 });
  expect((await caixa(page, ".mo-entrada__painel")).width).toBe(560);
  expect(await alturas()).toEqual(em1280);
});

test("CA4: no painel, símbolo de 40 na linha do nome e frase 44/48, −0,03em", async ({ page }) => {
  await abrir(page, "/login", 1280);
  const marca = await caixa(page, ".mo-entrada__marca");
  const nome = await caixa(page, ".mo-entrada__nome");
  expect(marca.width).toBe(40);
  expect(marca.height).toBe(40);
  expect(Math.abs(marca.y + marca.height / 2 - (nome.y + nome.height / 2))).toBeLessThanOrEqual(2);
  expect(nome.x).toBeGreaterThan(marca.x + marca.width);
  const frase = await page.locator(".mo-entrada__frase").evaluate((el) => {
    const s = getComputedStyle(el);
    return { tamanho: s.fontSize, linha: s.lineHeight, espaco: s.letterSpacing };
  });
  expect(frase).toEqual({ tamanho: "44px", linha: "48px", espaco: "-1.32px" });
});

test("CA5: em 390, Entrar no topo com símbolo de 72; Criar conta e Esqueci com ‹", async ({ page }) => {
  for (const caminho of ["/login", "/login?sessao=expirada"]) {
    await abrir(page, caminho, 390);
    const marca = await caixa(page, ".mo-entrada__marca");
    expect(marca.y).toBeLessThanOrEqual(48);
    expect(marca.width).toBe(72);
    expect((await caixa(page, "#email")).x).toBe(24);
    const h1 = page.getByRole("heading", { level: 1, name: "Entrar" });
    await expect(h1).toHaveCount(1);
    const medida = await h1.evaluate((el) => el.getBoundingClientRect().width);
    expect(medida).toBeLessThanOrEqual(1);
  }
  for (const [caminho, titulo] of [
    ["/cadastro", "Criar conta"],
    ["/esqueci-senha", "Esqueci a senha"],
  ] as const) {
    await abrir(page, caminho, 390);
    await expect(page.getByRole("heading", { level: 1, name: titulo })).toBeVisible();
    await expect(page.locator(".mo-entrada__marca")).toBeHidden();
    const voltar = page.getByRole("link", { name: "Voltar para Entrar" });
    await expect(voltar).toBeVisible();
    await expect(voltar).toHaveText("‹");
    await voltar.click();
    await page.waitForURL(/\/login$/);
  }
  await abrir(page, "/cadastro", 1280);
  await expect(page.getByRole("link", { name: "Voltar para Entrar" })).toBeHidden();
});

test("CA6: links a até 12 px do que acompanham, com alvo de 48", async ({ page }) => {
  for (const largura of [1280, 390]) {
    await abrir(page, "/login", largura);
    const senha = await caixa(page, "#password");
    const esqueci = await page.getByRole("link", { name: "Esqueci a senha" }).boundingBox();
    const botao = await page.getByRole("button", { name: "Entrar" }).boundingBox();
    const criar = await page.getByRole("link", { name: "Criar conta" }).boundingBox();
    if (!esqueci || !botao || !criar) throw new Error("sem caixa");
    expect(esqueci.y - (senha.y + senha.height)).toBeLessThanOrEqual(12);
    expect(criar.y - (botao.y + botao.height)).toBeLessThanOrEqual(12);
    expect(esqueci.height).toBeGreaterThanOrEqual(48);
    expect(criar.height).toBeGreaterThanOrEqual(48);
    expect(esqueci.x + esqueci.width).toBeCloseTo(senha.x + senha.width, 0);

    await abrir(page, "/cadastro", largura);
    const cadastrar = await page.getByRole("button", { name: "Cadastrar" }).boundingBox();
    const tenho = await page.getByRole("link", { name: "Já tenho conta" }).boundingBox();
    if (!cadastrar || !tenho) throw new Error("sem caixa");
    expect(tenho.y - (cadastrar.y + cadastrar.height)).toBeLessThanOrEqual(12);
    expect(tenho.height).toBeGreaterThanOrEqual(48);
  }
});

test("CA7: um só h1 e nenhum título antes dele", async ({ page }) => {
  for (const largura of [1280, 390]) {
    for (const caminho of TELAS) {
      await abrir(page, caminho, largura);
      const antes = await page.evaluate(() => {
        const titulos = Array.from(document.querySelectorAll("h1, h2, h3, h4, h5, h6, [role=heading]"));
        return titulos.findIndex((t) => t.tagName === "H1");
      });
      expect(antes).toBe(0);
      await expect(page.locator("h1")).toHaveCount(1);
    }
  }
});

test("CA8: com senha errada, banner acima do título e a marca parada", async ({ page }) => {
  for (const largura of [1280, 390]) {
    await abrir(page, "/login", largura);
    const antes = await caixa(page, ".mo-entrada__marca");
    await page.locator("#email").fill("ninguem@test.local");
    await page.locator("#password").fill("senha-errada");
    await page.getByRole("button", { name: "Entrar" }).click();
    const alerta = page.locator("main#conteudo").getByRole("alert");
    await expect(alerta).toContainText("incorretos");
    const depois = await caixa(page, ".mo-entrada__marca");
    expect(depois.x).toBe(antes.x);
    expect(depois.y).toBe(antes.y);
    // O aviso vem antes do título na leitura; em 1280 também fica acima dele na tela.
    // Abaixo de 960 o título é só para o leitor de tela e não tem lugar na tela (R3).
    const antesDoTitulo = await alerta.evaluate((el) => {
      const h1 = document.querySelector("h1");
      return !!h1 && (el.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
    });
    expect(antesDoTitulo).toBe(true);
    if (largura === 1280) {
      const banner = await alerta.boundingBox();
      const titulo = await page.locator("h1").boundingBox();
      if (!banner || !titulo) throw new Error("sem caixa");
      expect(banner.y + banner.height).toBeLessThanOrEqual(titulo.y);
    }
  }
});

test("CA9: falha de conexão em Entrar e apoio da senha em Criar conta", async ({ page }) => {
  await abrir(page, "/login", 1280);
  await page.route("**/api/auth/sign-in/email", (r) => r.abort("internetdisconnected"));
  await page.locator("#email").fill("pessoa@test.local");
  await page.locator("#password").fill("qualquer-senha");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.locator("main#conteudo").getByRole("alert")).toHaveText(
    "Não foi possível entrar. Verifique sua conexão e tente de novo.",
  );
  await expect(page.locator("#email")).toHaveValue("pessoa@test.local");
  await expect(page.locator("#password")).toHaveValue("qualquer-senha");

  await abrir(page, "/cadastro", 1280);
  const senha = page.locator("#password");
  const apoio = page.locator("#password-ajuda");
  await expect(apoio).toHaveText("Use pelo menos 8 caracteres.");
  await expect(senha).toHaveAttribute("aria-describedby", "password-ajuda");
  await page.locator("#name").fill("Pessoa");
  await page.locator("#email").fill("curta@test.local");
  await senha.fill("1234");
  await page.getByRole("button", { name: "Cadastrar" }).click();
  await expect(page.locator("#password-erro")).toHaveText("Use pelo menos 8 caracteres.");
  await expect(senha).toHaveAttribute("aria-invalid", "true");
  await expect(apoio).toHaveCount(0);
});

test("CA10: sessão expirada sem links, e-mail da cópia e foco; apagado ao sair", async ({ page, browser }) => {
  // Navegador limpo: campo vazio e foco no E-mail.
  const limpo = await browser.newContext({ baseURL: "http://localhost:3000" });
  const p = await limpo.newPage();
  await p.goto("/login?sessao=expirada");
  await expect(p.getByRole("link", { name: "Esqueci a senha" })).toHaveCount(0);
  await expect(p.getByRole("link", { name: "Criar conta" })).toHaveCount(0);
  await expect(p.locator("#email")).toHaveValue("");
  await expect(p.locator("#email")).toBeFocused();
  await limpo.close();

  // Entrou por este navegador: a sessão expirada traz o e-mail e o foco vai para a Senha.
  const email = await novaConta(page);
  await page.goto("/login");
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(SENHA);
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL(/\/app\//);
  await page.context().clearCookies();
  await page.goto("/login?sessao=expirada");
  await expect(page.locator("#email")).toHaveValue(email);
  await expect(page.locator("#password")).toBeFocused();
  // Entrar comum não usa a cópia.
  await page.goto("/login");
  await expect(page.locator("#email")).toHaveValue("");

  // Depois de Sair, as duas abrem vazias.
  await page.goto("/login?sessao=expirada");
  await page.locator("#password").fill(SENHA);
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL(/\/app\//);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/app/ajustes/conta");
  await page.getByRole("navigation", { name: "Ajustes" }).getByRole("button", { name: "Sair da conta" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Sair", exact: true }).click();
  await page.waitForURL(/\/login/);
  for (const caminho of ["/login", "/login?sessao=expirada"]) {
    await page.goto(caminho);
    await expect(page.locator("#email")).toHaveValue("");
  }
});
