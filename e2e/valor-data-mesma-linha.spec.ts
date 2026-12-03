import { devices, expect, test, type Locator, type Page } from "@playwright/test";

/**
 * 045 (correção, GAP-046): no formulário de lançamento, Valor e Data dividem a linha, meio a meio,
 * como em `web-lanc-registrar`. Abaixo de 340 px, cada um volta para a sua linha.
 * Emula o Chrome do Android: celular de toque, com o agente do Android.
 */
const { defaultBrowserType: _tipo, viewport: _tela, ...android } = devices["Pixel 7"];
test.use(android);
test.describe.configure({ mode: "default", timeout: 150_000 });

const conteudo = (page: Page) => page.locator("main#conteudo");
const hoje = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());

async function novaConta(page: Page) {
  const email = `valor-data-${Date.now()}-${Math.random().toString(36).slice(2)}@test.local`;
  const cadastro = await page.request.post("/api/auth/sign-up/email", {
    headers: { origin: "http://localhost:3000" },
    data: { name: "Valor e Data", email, password: "senha-de-teste" },
  });
  expect(cadastro.ok()).toBeTruthy();
  const { itens } = (await (await page.request.get("/api/v1/itens")).json()) as { itens: { id: string; nome: string }[] };
  const dados = { itemId: itens[0].id, descricao: "Compra de teste", valorCentavos: 4_500, dataISO: hoje, pagamento: "pix" };
  expect((await page.request.post("/api/v1/lancamentos", { data: dados })).ok()).toBeTruthy();
}

async function abrir(page: Page, largura: number) {
  await page.setViewportSize({ width: largura, height: 800 });
  await expect(async () => {
    await page.goto("/app/lancamentos");
  }).toPass({ timeout: 20_000 });
  await expect(page.locator(".mo-skeleton")).toHaveCount(0, { timeout: 30_000 });
}

async function caixa(alvo: Locator) {
  const c = await alvo.boundingBox();
  if (!c) throw new Error("sem caixa");
  return c;
}

async function abrirFormulario(page: Page, modo: "Registrar" | "Editar") {
  if (modo === "Registrar") {
    await page.locator("#registrar-lateral:visible, #registrar-flutuante:visible").click();
  } else {
    await conteudo(page).getByRole("row").filter({ has: page.getByRole("button", { name: "Editar Compra de teste" }) }).click();
  }
  const dialogo = page.getByRole("dialog", { name: `${modo} lançamento` });
  await expect(dialogo).toBeVisible();
  await page.waitForTimeout(500);
  return dialogo;
}

async function medir(dialogo: Locator) {
  const campos = dialogo.locator(".mo-formulario__campos");
  return {
    form: await caixa(campos),
    valor: await caixa(dialogo.locator("#valor")),
    data: await caixa(dialogo.locator("#data")),
    campoValor: await caixa(dialogo.locator(".mo-campo").filter({ has: dialogo.page().locator("#valor") })),
    campoData: await caixa(dialogo.locator(".mo-campo").filter({ has: dialogo.page().locator("#data") })),
  };
}

test.beforeEach(async ({ page }) => {
  await novaConta(page);
});

for (const largura of [390, 1280]) {
  for (const modo of ["Registrar", "Editar"] as const) {
    test(`${modo}: Valor e Data na mesma linha, meio a meio, em ${largura} px`, async ({ page }) => {
      await abrir(page, largura);
      const m = await medir(await abrirFormulario(page, modo));
      // Mesma linha.
      expect(Math.abs(m.valor.y - m.data.y)).toBeLessThanOrEqual(1);
      expect(m.data.x).toBeGreaterThan(m.valor.x + m.valor.width - 1);
      // Mesma largura, meio a meio do formulário.
      expect(Math.abs(m.valor.width - m.data.width)).toBeLessThanOrEqual(1);
      expect(m.valor.width).toBeGreaterThan(m.form.width * 0.4);
      expect(m.valor.x + m.valor.width).toBeLessThanOrEqual(m.form.x + m.form.width / 2 + 1);
      expect(m.data.x + m.data.width).toBeLessThanOrEqual(m.form.x + m.form.width + 1);
      // Cada caixa ocupa a largura toda da sua metade.
      expect(Math.abs(m.valor.width - m.campoValor.width)).toBeLessThanOrEqual(1);
      expect(Math.abs(m.data.width - m.campoData.width)).toBeLessThanOrEqual(1);
    });
  }
}

test("abaixo de 340 px, Valor e Data voltam cada um para a sua linha, com a largura toda", async ({ page }) => {
  await abrir(page, 320);
  const m = await medir(await abrirFormulario(page, "Registrar"));
  expect(m.data.y).toBeGreaterThanOrEqual(m.valor.y + m.valor.height);
  expect(Math.abs(m.valor.width - m.form.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(m.data.width - m.form.width)).toBeLessThanOrEqual(1);
});
