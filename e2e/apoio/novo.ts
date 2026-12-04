import type { Page } from "@playwright/test";

/**
 * Cria pela ação da tela no "+ Novo" da casca (070, R2, R3): menu da lateral a partir de 720 px,
 * folha de opções do flutuante abaixo disso. Substitui os botões próprios que saíram (D-31).
 */
export async function criarPeloNovo(page: Page, opcao: string | RegExp): Promise<void> {
  const lateral = page.locator("#registrar-lateral");
  if (await lateral.isVisible()) {
    await lateral.click();
    await page.getByRole("menu", { name: "Novo" }).getByRole("menuitem", { name: opcao }).click();
    return;
  }
  await page.locator("#registrar-flutuante").click();
  await page.getByRole("dialog", { name: "Novo" }).getByRole("button", { name: opcao }).click();
}
