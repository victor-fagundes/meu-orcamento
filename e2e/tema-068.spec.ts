import { expect, test, type Page } from "@playwright/test";

/** 068: troca de tema em Ajustes › Conta. Cada teste cria a própria conta, com dados inventados. */
test.describe.configure({ mode: "default", timeout: 120_000 });

const SENHA = "senha-de-teste";

async function novaConta(page: Page): Promise<string> {
  const email = `tema-${Date.now()}-${Math.random().toString(36).slice(2)}@test.local`;
  const cadastro = await page.request.post("/api/auth/sign-up/email", {
    headers: { origin: "http://localhost:3000" },
    data: { name: "Pessoa Tema", email, password: SENHA },
  });
  expect(cadastro.ok()).toBeTruthy();
  return email;
}

async function abrirConta(page: Page, largura = 1280): Promise<void> {
  await page.setViewportSize({ width: largura, height: 900 });
  await page.goto("/app/ajustes/conta");
  await expect(page.getByRole("heading", { level: 1, name: "Conta" })).toBeVisible();
}

const temaDaPagina = (page: Page) => page.evaluate(() => document.documentElement.getAttribute("data-theme"));
const fundoEscuro = (page: Page) =>
  page.evaluate(() => {
    const [r, g, b] = getComputedStyle(document.body).backgroundColor.match(/\d+/g)?.map(Number) ?? [255, 255, 255];
    return (r ?? 255) + (g ?? 255) + (b ?? 255) < 3 * 128;
  });
const grupo = (page: Page) => page.getByRole("radiogroup", { name: "Tema" });

test("CA1: Tema no fim da Conta, três opções, Claro numa conta nova, teclado", async ({ page }) => {
  await novaConta(page);
  for (const largura of [1280, 390]) {
    await abrirConta(page, largura);
    const opcoes = grupo(page).getByRole("radio");
    await expect(opcoes).toHaveCount(3);
    await expect(grupo(page)).toContainText("ClaroEscuroAutomático");
    await expect(grupo(page).getByRole("radio", { name: "Claro" })).toBeChecked();
    await expect(grupo(page).getByRole("radio", { name: "Automático, igual ao aparelho" })).toBeVisible();
    // No fim da página: nada da seção vem depois do grupo, além do aviso de erro.
    const depois = await page.evaluate(() => {
      const g = document.querySelector('[role="radiogroup"][aria-label="Tema"]');
      const secao = g?.closest("section");
      if (!g || !secao) return -1;
      const todos = Array.from(secao.querySelectorAll("h1, h2, p, a, button, [role=radiogroup]"));
      return todos.slice(todos.indexOf(g) + 1).filter((el) => !g.contains(el) && !el.closest('[role="dialog"]')).length;
    });
    expect(depois).toBe(0);
    // Sem corte e sem quebra: cada opção tem uma linha só e cabe na própria caixa.
    const caixas = await grupo(page).locator("label").evaluateAll((labels) =>
      labels.map((l) => ({ cabe: l.scrollWidth <= l.clientWidth, altura: l.getBoundingClientRect().height })),
    );
    for (const c of caixas) {
      expect(c.cabe).toBe(true);
      expect(c.altura).toBeLessThan(60);
    }
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  await grupo(page).getByRole("radio", { name: "Claro" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(grupo(page).getByRole("radio", { name: "Escuro" })).toBeChecked();
  const anel = await grupo(page).locator("label").nth(1).evaluate((l) => getComputedStyle(l).outlineStyle);
  expect(anel).not.toBe("none");
  await expect.poll(() => temaDaPagina(page)).toBe("dark");
});

test("CA2: Escuro muda na hora, continua ao recarregar e em outro navegador", async ({ page, browser }) => {
  const email = await novaConta(page);
  await abrirConta(page);
  const salvou = page.waitForResponse((r) => r.url().includes("/api/v1/conta/tema") && r.request().method() === "PUT");
  await grupo(page).getByText("Escuro").click();
  expect((await salvou).ok()).toBeTruthy();
  await expect.poll(() => fundoEscuro(page)).toBe(true);
  await page.reload();
  await expect(grupo(page).getByRole("radio", { name: "Escuro" })).toBeChecked();
  expect(await fundoEscuro(page)).toBe(true);

  const outro = await browser.newContext({ baseURL: "http://localhost:3000" });
  const outraPagina = await outro.newPage();
  await outraPagina.request.post("http://localhost:3000/api/auth/sign-in/email", {
    headers: { origin: "http://localhost:3000" },
    data: { email, password: SENHA },
  });
  await outraPagina.goto("http://localhost:3000/app/resumo");
  expect(await temaDaPagina(outraPagina)).toBe("dark");
  await outro.close();
});

test("CA3: HTML do Resumo já vem escuro do servidor", async ({ page }) => {
  await novaConta(page);
  expect((await page.request.put("/api/v1/conta/tema", { data: { tema: "dark" } })).ok()).toBeTruthy();
  const html = await (await page.request.get("/app/resumo")).text();
  expect(html).toMatch(/<html[^>]*data-theme="dark"/);
  // Primeira pintura: script desligado, a página continua escura.
  const semScript = await page.context().browser()?.newContext({ baseURL: "http://localhost:3000", javaScriptEnabled: false, storageState: await page.context().storageState() });
  if (!semScript) throw new Error("sem navegador");
  const p = await semScript.newPage();
  await p.goto("http://localhost:3000/app/resumo");
  expect(await fundoEscuro(p)).toBe(true);
  await semScript.close();
});

test("CA4: Automático segue o aparelho e acompanha a troca", async ({ page }) => {
  await novaConta(page);
  expect((await page.request.put("/api/v1/conta/tema", { data: { tema: "system" } })).ok()).toBeTruthy();
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/app/resumo");
  expect(await fundoEscuro(page)).toBe(true);
  await page.emulateMedia({ colorScheme: "light" });
  await expect.poll(() => fundoEscuro(page)).toBe(false);
});

test("CA5: conta sem escolha vence a cópia antiga do navegador", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("mo-tema", "dark"));
  await novaConta(page);
  await page.goto("/app/resumo");
  expect(await temaDaPagina(page)).toBe("light");
  expect(await fundoEscuro(page)).toBe(false);
});

test("CA6: depois de sair, Entrar usa a cópia; navegador limpo, Claro", async ({ page, browser }) => {
  await novaConta(page);
  await abrirConta(page);
  await grupo(page).getByText("Escuro").click();
  await expect.poll(() => temaDaPagina(page)).toBe("dark");
  await page.getByRole("navigation", { name: "Ajustes" }).getByRole("button", { name: "Sair da conta" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Sair", exact: true }).click();
  await page.waitForURL(/\/login/);
  expect(await temaDaPagina(page)).toBe("dark");

  const limpo = await browser.newContext({ baseURL: "http://localhost:3000" });
  const p = await limpo.newPage();
  await p.goto("http://localhost:3000/login");
  expect(await temaDaPagina(p)).toBe("light");
  await limpo.close();
});

test("CA7: falha ao gravar volta ao Claro e mostra o erro", async ({ page }) => {
  await novaConta(page);
  await abrirConta(page);
  await page.route("**/api/v1/conta/tema", (route) => route.fulfill({ status: 500, body: "{}" }));
  await grupo(page).getByText("Escuro").click();
  await expect(page.locator("main#conteudo").getByRole("alert")).toHaveText("Não foi possível salvar o tema. Tente de novo.");
  await expect(grupo(page).getByRole("radio", { name: "Claro" })).toBeChecked();
  expect(await temaDaPagina(page)).toBe("light");
  await page.unroute("**/api/v1/conta/tema");
  await page.reload();
  await expect(grupo(page).getByRole("radio", { name: "Claro" })).toBeChecked();
});

test("CA8: valor inválido recusado, sem sessão 401, contas separadas", async ({ page, browser }) => {
  await novaConta(page);
  expect((await page.request.put("/api/v1/conta/tema", { data: { tema: "roxo" } })).status()).toBe(400);
  expect((await (await page.request.get("/api/v1/conta/tema")).json()).tema).toBe("light");
  expect((await page.request.put("/api/v1/conta/tema", { data: { tema: "dark" } })).ok()).toBeTruthy();

  const outro = await browser.newContext({ baseURL: "http://localhost:3000" });
  const semSessao = await outro.request.put("http://localhost:3000/api/v1/conta/tema", { data: { tema: "dark" } });
  expect(semSessao.status()).toBe(401);
  const p = await outro.newPage();
  await novaConta(p);
  expect((await (await p.request.get("http://localhost:3000/api/v1/conta/tema")).json()).tema).toBe("light");
  await outro.close();
});
