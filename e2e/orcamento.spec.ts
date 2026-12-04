import { expect, test, type Page } from "@playwright/test";
import { criarPeloNovo } from "./apoio/novo";

test.describe.configure({ mode: "default", timeout: 120_000 });

async function entrar(page: Page) {
  await page.goto("/login");
  await page.locator('input[name="email"]').fill("demo@local.test");
  await page.locator('input[name="password"]').fill("demo1234");
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL("**/app/**");
}

function conteudo(page: Page) {
  return page.locator("main#conteudo");
}

test("Fixas marcada, categorias fechadas e setas no cabeçalho", async ({ page }) => {
  await entrar(page);
  await page.goto("/app/orcamento");
  const grupo = page.getByRole("radiogroup", { name: "Tipo" });
  await expect(grupo.getByRole("radio")).toHaveCount(4);
  await expect(grupo.locator("label")).toHaveText(["Receitas", "Fixas", "Variáveis", "Anuais"]);
  await expect(grupo.getByRole("radio", { name: "Fixas" })).toBeChecked();
  const cabecalhos = conteudo(page).locator(".mo-grupo__cabecalho");
  await expect(cabecalhos.first()).toBeVisible();
  const quantidade = await cabecalhos.count();
  for (let i = 0; i < quantidade; i += 1) {
    await expect(cabecalhos.nth(i)).toHaveAttribute("aria-expanded", "false");
  }
  await expect(conteudo(page).getByRole("button", { name: "Mês anterior" })).toHaveCount(0);
  await expect(conteudo(page).getByRole("button", { name: "Próximo mês" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Mês anterior" })).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Próximo mês" })).toHaveCount(1);
});

test("criar categoria e item no tipo, cancelar não grava", async ({ page }) => {
  await entrar(page);
  await page.goto("/app/orcamento");
  await page.getByRole("radiogroup", { name: "Tipo" }).getByText("Variáveis").click();
  await expect(page).toHaveURL(/tipo=V/);
  // O item novo nasce pelo "+ Novo" da casca, que não flutua a partir de 720 px (070, R2).
  const novo = { click: () => criarPeloNovo(page, /^Item em/) };

  await novo.click();
  const cancelar = page.getByRole("dialog", { name: "Novo item" });
  await cancelar.getByLabel("Nome").fill("  NaoSalvarItem  ");
  await cancelar.getByRole("button", { name: "Cancelar" }).click();
  await expect(conteudo(page).getByText("NaoSalvarItem")).toHaveCount(0);

  const streaming = conteudo(page)
    .locator(".mo-grupo")
    .filter({ has: page.locator(".mo-grupo__nome", { hasText: /^Streaming$/ }) })
    .locator(".mo-grupo__cabecalho");
  if ((await streaming.count()) === 0) {
    await novo.click();
    const dialog = page.getByRole("dialog", { name: "Novo item" });
    await dialog.getByLabel("Nome").fill("  Netflix  ");
    await dialog.getByLabel("Categoria").fill("Streaming");
    await dialog.getByRole("button", { name: "Salvar" }).click();
    await expect(dialog).toBeHidden();
  }

  const lazer = conteudo(page).getByRole("button", { name: /Lazer/ });
  await lazer.click();
  await expect(lazer).toHaveAttribute("aria-expanded", "true");
  if ((await streaming.getAttribute("aria-expanded")) !== "true") await streaming.click();
  await expect(streaming).toHaveAttribute("aria-expanded", "true");

  const netflix = conteudo(page).getByRole("button", { name: /^Netflix/ });
  if ((await netflix.count()) === 0) {
    await novo.click();
    const dialog = page.getByRole("dialog", { name: "Novo item" });
    await dialog.getByLabel("Nome").fill("  Netflix  ");
    await dialog.getByLabel("Categoria").fill("Streaming");
    await dialog.getByRole("button", { name: "Salvar" }).click();
    await expect(dialog).toBeHidden();
  }
  await expect(netflix.first()).toBeVisible();
  await expect(lazer).toHaveAttribute("aria-expanded", "true");
  await expect(conteudo(page).getByRole("button", { name: "Renomear" })).toHaveCount(0);
  await expect(conteudo(page).getByRole("button", { name: "Arquivar categoria" })).toHaveCount(0);
});

test("arquivar pede o nome e Esc devolve o item", async ({ page }) => {
  await entrar(page);
  await page.goto("/app/orcamento?tipo=F&aberta=Moradia");
  const arquivar = conteudo(page).getByRole("button", { name: "Arquivar Aluguel" });
  await arquivar.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: "Arquivar Aluguel?" })).toBeVisible();
  await expect(dialog).toContainText("Ele sai do Orçamento e de novos lançamentos. Os lançamentos antigos continuam.");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(conteudo(page).getByRole("button", { name: /^Aluguel/ })).toBeVisible();
  await expect(arquivar).toBeFocused();
});

test("Fixas abre em Categorias e itens", async ({ page }) => {
  await entrar(page);
  await page.goto("/app/ajustes/categorias?tipo=F");
  await expect(page.getByRole("button", { name: "Despesas fixas" })).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("heading", { name: "Receitas" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Despesas variáveis" })).toBeVisible();
  await expect(page.getByRole("heading", { name: /^Anuais/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Renomear" }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Arquivar" }).first()).toBeVisible();
});

test("teclado alcança a tela, sem intervalo e sem flutuante, no escuro", async ({ page }) => {
  await entrar(page);
  await page.goto("/app/orcamento");
  const grupo = page.getByRole("radiogroup", { name: "Tipo" });
  // Grupo de rádio: Tab entra na escolhida, as setas trocam (063, R3).
  await grupo.getByRole("radio", { name: "Fixas" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page).toHaveURL(/tipo=V/);
  await expect(grupo.getByRole("radio", { name: "Variáveis" })).toBeChecked();
  // O criar da tela saiu do cabeçalho para o "+ Novo" da lateral (070, R4).
  await expect(page.locator(".mo-cabecalho__acoes").getByRole("button", { name: /Novo item em / })).toHaveCount(0);
  await expect(page.locator("#registrar-lateral")).toHaveAccessibleName("Novo, abre opções");
  await expect(page.locator('input[type="date"]')).toHaveCount(0);
  await expect(page.locator(".mo-fab", { hasText: "Novo item" })).toHaveCount(0);

  await page.emulateMedia({ colorScheme: "dark" });
  await page.reload();
  await expect(grupo.getByRole("radio", { name: "Variáveis" })).toBeChecked();
  await grupo.getByRole("radio", { name: "Variáveis" }).focus();
  await expect(grupo.getByRole("radio", { name: "Variáveis" })).toBeFocused();

  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(page.locator('input[type="date"]')).toHaveCount(0);
    await expect(page.locator(".mo-fab", { hasText: "Novo item" })).toHaveCount(0);
    await page.screenshot({ path: `tests/visual/out/orcamento-${width}.png`, fullPage: true });
  }
});
