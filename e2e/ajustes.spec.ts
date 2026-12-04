import { expect, test, type Page } from "@playwright/test";
import { criarPeloNovo } from "./apoio/novo";

test.describe.configure({ mode: "serial", timeout: 90_000 });

const MENU = [
  "Conta",
  "Categorias e itens",
  "Cartões",
  "Limites de alerta",
  "Itens arquivados",
  "Importar planilha",
  "Importar fatura",
  "Exportar",
  "Dados de exemplo",
  "Excluir conta",
  "Sair da conta",
];

async function abrir(page: Page, endereco: string) {
  try {
    await page.goto(endereco, { waitUntil: "load" });
  } catch (erro) {
    if (!(erro instanceof Error) || !erro.message.includes("ERR_ABORTED")) throw erro;
    await page.waitForURL(/\/app\/ajustes/);
    await page.waitForLoadState("load");
  }
}

async function entrar(page: Page) {
  await page.goto("/login");
  await page.locator('input[name="email"]').fill("demo@local.test");
  await page.locator('input[name="password"]').fill("demo1234");
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL("**/app/resumo**");
}

test("menu, aba e saída só no diálogo", async ({ page }) => {
  await entrar(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  await abrir(page, "/app/ajustes");
  await expect(page.getByRole("heading", { name: "Categorias e itens" })).toBeVisible();
  const menu = page.getByRole("navigation", { name: "Ajustes" });
  await expect(menu.getByRole("button")).toHaveText(MENU.map((nome) => new RegExp(`^${nome}`)));
  await expect(menu.getByRole("button", { name: "Importar planilha" })).toBeVisible();
  await expect(menu.getByRole("button", { name: "Importar fatura" })).toBeVisible();
  await expect(menu.getByRole("button", { name: /Simulador/ })).toHaveCount(0);
  const principal = page.getByRole("navigation", { name: "Principal" });
  await expect(principal.locator('[aria-current="page"]')).toHaveCount(1);
  await expect(principal.getByRole("button", { name: "Ajustes" })).toHaveAttribute("aria-current", "page");
  await expect(page.locator(".mo-shell__cabecalho").getByRole("button", { name: "Sair", exact: true })).toHaveCount(0);
  await expect(menu.getByRole("button", { name: "Conta", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Categorias e itens" })).toBeVisible();
  await expect(page.locator(".mo-fab")).toHaveCount(0);

});

test("051 CA8: só o menu abaixo de 960 px; menu e Categorias a partir daí", async ({ page }) => {
  await entrar(page);
  const menu = page.getByRole("navigation", { name: "Ajustes" });
  const categorias = page.getByRole("heading", { name: "Categorias e itens" });
  await page.setViewportSize({ width: 1280, height: 800 });
  await abrir(page, "/app/ajustes");
  for (const [largura, comCategorias] of [[719, false], [720, false], [959, false], [960, true]] as const) {
    await page.setViewportSize({ width: largura, height: 800 });
    await expect(page).toHaveURL(/\/app\/ajustes$/);
    await expect(menu).toBeVisible();
    await expect(categorias).toBeVisible({ visible: comCategorias });
    // A marca de página atual só vale quando Categorias está na tela.
    await expect(menu.locator('[aria-current="page"]')).toHaveCount(comCategorias ? 1 : 0);
    await expect(page.getByRole("button", { name: "Voltar" })).toBeHidden();
    await expect(menu.getByRole("button", { name: /Simulador/ })).toHaveCount(0);
  }
  const [m, c] = [await menu.boundingBox(), await categorias.boundingBox()];
  expect(c!.x).toBeGreaterThanOrEqual(m!.x + m!.width);

  for (const largura of [390, 719, 959]) {
    await page.setViewportSize({ width: largura, height: 800 });
    await abrir(page, "/app/ajustes");
    await menu.getByRole("button", { name: "Conta", exact: true }).click();
    await expect(page).toHaveURL(/\/app\/ajustes\/conta$/, { timeout: 20_000 });
    const conta = page.getByRole("heading", { name: "Conta", exact: true });
    await expect(conta).toBeVisible();
    await expect(menu).toBeHidden();
    await expect(page.getByRole("navigation", { name: "Principal" }).getByRole("button", { name: "Ajustes" })).toHaveAttribute("aria-current", "page");
    await page.reload();
    await expect(conta).toBeVisible();
    await page.getByRole("button", { name: "Voltar" }).click();
    await expect(menu).toBeVisible();
    await expect(conta).toBeHidden();
    await menu.getByRole("button", { name: "Conta", exact: true }).click();
    await expect(conta).toBeVisible();
    await page.goBack();
    await expect(menu).toBeVisible();
    await expect(page).toHaveURL(/\/app\/ajustes$/);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: "tests/visual/out/051-ca8-menu-390-claro.png", style: "nextjs-portal { display: none }" });
  await abrir(page, "/app/ajustes/simulador");
  await expect(page).toHaveURL(/\/app\/ajustes$/);
  await expect(menu).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(categorias).toBeVisible();
  await page.screenshot({ path: "tests/visual/out/051-ca8-menu-1280-claro.png", style: "nextjs-portal { display: none }" });
  await abrir(page, "/app/ajustes?aba=arquivados");
  await expect(page).toHaveURL(/\/app\/ajustes\/categorias\?aba=arquivados$/);
});

test("vencimento 32 não grava e o formulário continua aberto", async ({ page }) => {
  await entrar(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  await abrir(page, "/app/ajustes/cartoes");
  await criarPeloNovo(page, "Cartão");
  const dialogo = page.getByRole("dialog", { name: "Adicionar cartão" });
  await dialogo.getByLabel("Apelido").fill("Teste");
  await dialogo.getByLabel("Dia de vencimento").fill("32");
  await dialogo.getByRole("button", { name: "Salvar" }).click();
  await expect(dialogo.getByText("Dia de vencimento deve ser entre 1 e 31.")).toBeVisible();
  await expect(dialogo).toBeVisible();
});

test("050 CA8: limite global salva, recusa 101 e reabre com o salvo", async ({ page }) => {
  await entrar(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  const campo = page.getByLabel("Limite global (%)");
  const salvar = page.getByRole("button", { name: "Salvar limites" });
  await abrir(page, "/app/ajustes/limites");
  await campo.fill("70");
  await salvar.click();
  await expect(page.getByText("Limites salvos.")).toBeVisible();
  await abrir(page, "/app/ajustes/limites");
  await expect(campo).toHaveValue("70");
  await campo.fill("101");
  await salvar.click();
  await expect(page.getByText("Fora de 1 a 100. O valor salvo foi mantido.")).toBeVisible();
  await expect(campo).toHaveValue("101");
  await abrir(page, "/app/ajustes/limites");
  await expect(campo).toHaveValue("70");
  await campo.fill("80");
  await salvar.click();
  await expect(page.getByText("Limites salvos.")).toBeVisible();
});

test("teclado abre e cancela sair da conta", async ({ page }) => {
  await entrar(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  await abrir(page, "/app/ajustes/categorias");
  const sair = page.getByRole("navigation", { name: "Ajustes" }).getByRole("button", { name: "Sair da conta" });
  await sair.focus();
  await page.keyboard.press("Enter");
  const dialogo = page.getByRole("dialog", { name: "Sair da conta" });
  await expect(dialogo).toBeVisible();
  await expect(dialogo.locator(":focus")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(dialogo).toBeHidden();
  await expect(sair).toBeFocused();
});
