import { expect, test, type Page } from "@playwright/test";

test.describe.configure({ mode: "serial", timeout: 120_000 });

async function entrar(page: Page) {
  await page.goto("/login");
  await page.locator('input[name="email"]').fill("demo@local.test");
  await page.locator('input[name="password"]').fill("demo1234");
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL("**/app/**");
}

async function enviar(page: Page, descricao: string) {
  await page.locator('input[type="file"]').first().setInputFiles({
    name: "planilha.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(`Data;Descrição;Valor\n12/11/2026;${descricao};186,40\n`, "utf8"),
  });
  await expect(page.getByText(/hash /)).toBeVisible({ timeout: 30_000 });
}

test("050 CA12: reimportar a mesma planilha continua marcado", async ({ page }) => {
  const marca = page.getByText("Este arquivo já foi importado — confirmo reimportação");
  await entrar(page);
  await page.goto("/app/ajustes/importar-planilha");
  const descricao = `Reimportada ${Date.now()}`;
  await enviar(page, descricao);
  const hash = (await page.getByText(/hash /).innerText()).match(/hash (\S+)/)?.[1];
  expect(hash).toBeTruthy();
  await expect(marca).toHaveCount(0);

  await page.evaluate((h) => localStorage.setItem("mo-import-hashes", JSON.stringify([h])), hash);
  await page.reload();
  await enviar(page, descricao);
  await expect(marca).toBeVisible();
});
