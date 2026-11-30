import { writeFileSync } from "node:fs";
import { expect, test, type BrowserContext, type Page } from "@playwright/test";

/** Roda com `playwright.sessao.config.ts`, que sobe um servidor com o relógio de teste. */
test.describe.configure({ mode: "serial", timeout: 180_000 });

const HORA = 60 * 60 * 1000;
const DIA_S = 24 * 60 * 60;
const NOME = "better-auth.session_token";

function adiantar(ms: number) {
  const arquivo = process.env.RELOGIO_DE_TESTE;
  if (!arquivo) throw new Error("Use playwright.sessao.config.ts");
  writeFileSync(arquivo, String(ms));
}

async function cookieDeSessao(context: BrowserContext) {
  const cookie = (await context.cookies()).find((c) => c.name === NOME);
  if (!cookie) throw new Error("cookie de sessão ausente");
  return cookie;
}

/** O navegador não é adiantado: recua o prazo do cookie em 24 h para imitar a passagem do tempo. */
async function recuarCookie(context: BrowserContext): Promise<number> {
  const cookie = await cookieDeSessao(context);
  const expires = Math.round(Date.now() / 1000) + 29 * DIA_S;
  await context.addCookies([{ ...cookie, expires }]);
  return expires;
}

async function prazoAvancou(context: BrowserContext, antes: number) {
  await expect
    .poll(async () => (await cookieDeSessao(context)).expires - antes, { timeout: 30_000 })
    .toBeGreaterThan(DIA_S - 60);
}

async function entrar(page: Page) {
  await page.goto("/login");
  await page.locator('input[name="email"]').fill("demo@local.test");
  await page.locator('input[name="password"]').fill("demo1234");
  const resposta = chamadaDeRenovacao(page);
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL("**/app/resumo**");
  await resposta;
}

function chamadaDeRenovacao(page: Page) {
  return page.waitForResponse((r) => r.url().includes("/api/auth/get-session"), { timeout: 60_000 });
}

test.beforeEach(() => adiantar(0));
test.afterAll(() => adiantar(0));

test("CA10: o prazo do cookie avança por link", async ({ page, context }) => {
  await entrar(page);
  const antes = await recuarCookie(context);

  adiantar(24 * HORA - 60_000);
  await page.waitForTimeout(300);
  let resposta = chamadaDeRenovacao(page);
  await page.getByRole("button", { name: "Orçamento" }).first().click();
  expect((await (await resposta).headersArray()).some((h) => h.name.toLowerCase() === "set-cookie")).toBe(false);
  expect((await cookieDeSessao(context)).expires).toBeCloseTo(antes, 0);

  adiantar(24 * HORA + 60_000);
  await page.waitForTimeout(300);
  resposta = chamadaDeRenovacao(page);
  await page.getByRole("button", { name: "Lançamentos" }).first().click();
  await resposta;
  await prazoAvancou(context, antes);
});

test("CA10: o prazo do cookie avança abrindo a página direto", async ({ page, context }) => {
  await entrar(page);
  const antes = await recuarCookie(context);
  adiantar(24 * HORA + 60_000);
  await page.waitForTimeout(300);
  await page.goto("/app/orcamento");
  await prazoAvancou(context, antes);
});
