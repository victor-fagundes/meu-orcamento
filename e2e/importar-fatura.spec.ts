import { expect, test, type Page } from "@playwright/test";
import { pdfComLinhas } from "./apoio/pdf";

test.describe.configure({ mode: "serial", timeout: 120_000 });

const CARTAO = "Cartao fatura 050";

async function entrar(page: Page) {
  await page.goto("/login");
  if (page.url().includes("/app/")) return;
  await page.locator('input[name="email"]').fill("demo@local.test");
  await page.locator('input[name="password"]').fill("demo1234");
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL("**/app/**");
}

async function garantirCartao(page: Page) {
  await page.goto("/app/ajustes/cartoes");
  await expect(page.getByRole("button", { name: "Adicionar cartão" })).toBeVisible();
  if ((await page.getByText(CARTAO).count()) > 0) return;
  await page.getByRole("button", { name: "Adicionar cartão" }).click();
  const painel = page.getByRole("dialog", { name: "Adicionar cartão" });
  await painel.getByLabel("Apelido").fill(CARTAO);
  await painel.getByRole("button", { name: "Salvar" }).click();
  await expect(painel).toHaveCount(0);
}

async function abrirPrevia(page: Page, linhas: string[]) {
  await entrar(page);
  await garantirCartao(page);
  await page.goto("/app/ajustes/importar-fatura");
  await page.getByLabel("Cartão destino *").selectOption({ label: CARTAO });
  await page.locator('input[type="file"]').setInputFiles({
    name: "fatura.pdf",
    mimeType: "application/pdf",
    // O cabeçalho dá texto suficiente para o PDF não ser tratado como imagem.
    buffer: pdfComLinhas(["Fatura do cartao de credito do banco de teste", ...linhas]),
  });
  await expect(campo(page, 1)).toBeVisible({ timeout: 30_000 });
}

function campo(page: Page, n: number) {
  return page.getByLabel(`Valor da linha ${n}`);
}

function linha(page: Page, n: number) {
  return page.getByRole("row").filter({ has: campo(page, n) });
}

async function digitar(page: Page, n: number, texto: string) {
  await campo(page, n).fill(texto);
  await campo(page, n).blur();
}

async function confirmar(page: Page) {
  await page.getByRole("button", { name: "Confirmar importação do PDF" }).click();
}

test("CA1: formata ao sair e grava 123456 centavos", async ({ page }) => {
  const descricao = `MERCADO UM ${Date.now()}`;
  await abrirPrevia(page, [`12/11/2026 ${descricao} 186,40`]);
  await expect(campo(page, 1)).toHaveValue("R$ 186,40");
  await campo(page, 1).fill("186,");
  await expect(campo(page, 1)).toHaveValue("186,");
  await expect(linha(page, 1).getByRole("alert")).toHaveCount(0);
  await campo(page, 1).fill("1.234,56");
  await campo(page, 1).blur();
  await expect(campo(page, 1)).toHaveValue("R$ 1.234,56");
  await confirmar(page);
  await expect(page.getByText("PDF: importados 1 · ignorados 0 · rejeitados 0")).toBeVisible();
  await page.goto("/app/lancamentos?mes=2026-11");
  await expect(page.getByRole("row").filter({ hasText: descricao })).toContainText("R$ 1.234,56");
});

test("CA2: cada entrada dá o resultado previsto ao sair", async ({ page }) => {
  await abrirPrevia(page, ["12/11/2026 MERCADO ENTRADAS DE VALOR 186,40"]);
  for (const [texto, erro] of [
    ["", "Informe o valor."],
    ["abc", "Valor inválido."],
    ["186,", "Valor inválido."],
    ["186.40", "Valor inválido."],
    ["0", "O valor precisa ser diferente de zero."],
  ] as const) {
    await digitar(page, 1, texto);
    await expect(linha(page, 1).getByRole("alert")).toHaveText(erro);
    await expect(campo(page, 1)).toHaveValue(texto);
  }
  await digitar(page, 1, "1.234");
  await expect(campo(page, 1)).toHaveValue("R$ 1.234,00");
  await expect(linha(page, 1).getByRole("alert")).toHaveCount(0);
});

test("CA3: estorno mostra sinal no campo e no Status", async ({ page }) => {
  await abrirPrevia(page, ["12/11/2026 ESTORNO DA LOJA CENTRAL 20,00-"]);
  await expect(campo(page, 1)).toHaveValue("−R$ 20,00");
  await expect(linha(page, 1).getByRole("cell").last()).toHaveText("−R$ 20,00");
  await campo(page, 1).focus();
  await campo(page, 1).blur();
  await expect(linha(page, 1)).toContainText("estorno");
  await digitar(page, 1, "40,00");
  await expect(linha(page, 1).getByRole("cell").nth(4)).not.toContainText("estorno");
  await digitar(page, 1, "-40,00");
  await expect(campo(page, 1)).toHaveValue("−R$ 40,00");
  await confirmar(page);
  await expect(page.getByText("PDF: importados 0 · ignorados 1 · rejeitados 0")).toBeVisible();
});

test("CA4: inválida conta como ignorada; a data não a reativa; corrigida volta", async ({ page }) => {
  const linhas = ["12/11/2026 MERCADO PRIMEIRA COMPRA 10,00", "13/11/2026 MERCADO SEGUNDA COMPRA 20,00"];
  await abrirPrevia(page, linhas);
  await digitar(page, 2, "abc");
  await linha(page, 2).locator('input[type="date"]').fill("2026-11-20");
  await expect(linha(page, 2).getByRole("alert")).toHaveText("Valor inválido.");
  await confirmar(page);
  await expect(page.getByText("PDF: importados 1 · ignorados 1 · rejeitados 0")).toBeVisible();

  await abrirPrevia(page, linhas);
  await digitar(page, 2, "abc");
  await digitar(page, 2, "30,00");
  await confirmar(page);
  await expect(page.getByText("PDF: importados 2 · ignorados 0 · rejeitados 0")).toBeVisible();
});

test("desmarcada continua desmarcada depois de corrigida; confirmar lê o campo em edição", async ({ page }) => {
  await abrirPrevia(page, ["12/11/2026 MERCADO DESMARCADO AQUI 10,00", "13/11/2026 MERCADO EM EDICAO 20,00"]);
  await linha(page, 1).getByRole("checkbox").uncheck();
  await digitar(page, 1, "abc");
  await digitar(page, 1, "30,00");
  await expect(linha(page, 1).getByRole("checkbox")).not.toBeChecked();
  await campo(page, 2).fill("abc");
  await confirmar(page);
  await expect(page.getByText("PDF: importados 0 · ignorados 2 · rejeitados 0")).toBeVisible();
});
