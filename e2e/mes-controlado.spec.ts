import { writeFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

/** 053, CA8 e CA14, e a grade do Ano. Roda com `playwright.mes.config.ts`, que controla o relógio e a falha de leitura do servidor. */
test.describe.configure({ mode: "serial", timeout: 150_000 });

const HOJE = new Date("2027-03-15T15:00:00Z");
const ERRO = "Não foi possível carregar o mês.";

function escrever(variavel: "RELOGIO_DE_TESTE" | "FALHA_DE_TESTE", texto: string) {
  const arquivo = process.env[variavel];
  if (!arquivo) throw new Error("Use playwright.mes.config.ts");
  writeFileSync(arquivo, texto);
}

const titulo = (page: Page) => page.locator(".mo-cabecalho__titulo");
/** A casca marca a página quando o botão de registrar já responde (067). */
const acao = (page: Page) => page.locator('body[data-registrar="pronto"]');

async function criarConta(page: Page) {
  const resposta = await page.request.post("/api/auth/sign-up/email", {
    headers: { origin: "http://localhost:3000" },
    data: { name: "Mês", email: `mes-${Date.now()}@test.local`, password: "senha-de-teste" },
  });
  expect(resposta.ok()).toBeTruthy();
  await page.goto("/app/resumo");
}

test.afterEach(() => {
  escrever("RELOGIO_DE_TESTE", "0");
  escrever("FALHA_DE_TESTE", "");
});

for (const width of [390, 1280]) {
  test(`CA8: sem mês no endereço, a seta parte do mês atual em ${width} px`, async ({ page }) => {
    escrever("RELOGIO_DE_TESTE", String(HOJE.getTime() - Date.now()));
    await page.waitForTimeout(300);
    await page.clock.setFixedTime(HOJE);
    await page.setViewportSize({ width, height: 844 });
    await criarConta(page);
    for (const [area, nome] of [["orcamento", "Orçamento"], ["lancamentos", "Lançamentos"]]) {
      await page.goto(`/app/${area}`);
      await expect(acao(page)).toBeVisible();
      await expect(titulo(page)).toHaveText(`${nome} · março de 2027`);
      await page.getByRole("button", { name: "Mês anterior" }).click();
      await expect(titulo(page)).toHaveText(`${nome} · fevereiro de 2027`);
      await expect(page).toHaveURL(new RegExp(`/app/${area}\\?mes=2027-02$`));
    }
  });

  test(`CA14: falha ao carregar o mês, seta e Tentar de novo em ${width} px`, async ({ page }) => {
    escrever("FALHA_DE_TESTE", "2099-12");
    await page.setViewportSize({ width, height: 844 });
    await criarConta(page);
    for (const [area, nome, marca] of [
      ["orcamento", "Orçamento", "planejados"],
      ["lancamentos", "Lançamentos", "Nenhum lançamento em"],
    ] as const) {
      const pagina = page.locator("main#conteudo");
      const abrirDezembro = async () => {
        await page.goto(`/app/${area}?mes=2099-11`);
        await expect(acao(page)).toBeVisible();
        await page.getByRole("button", { name: "Próximo mês" }).click();
        await expect(page.getByText(ERRO)).toBeVisible();
        await expect(titulo(page)).toHaveText(`${nome} · dezembro de 2099`);
        await expect(page.getByText(marca)).toHaveCount(0);
        await expect(page.getByRole("button", { name: "Mês anterior" })).toHaveCount(1);
        await expect(page.getByRole("button", { name: "Próximo mês" })).toHaveCount(1);
      };

      await abrirDezembro();
      await page.getByRole("button", { name: "Mês anterior" }).click();
      await expect(page.getByText(ERRO)).toHaveCount(0);
      await expect(titulo(page)).toHaveText(`${nome} · novembro de 2099`);
      await expect(pagina.getByText(marca).first()).toBeVisible();

      await abrirDezembro();
      escrever("FALHA_DE_TESTE", "");
      await page.getByRole("button", { name: "Tentar de novo" }).click();
      await expect(page.getByText(ERRO)).toHaveCount(0);
      await expect(pagina.getByText(marca).first()).toBeVisible();
      await expect(titulo(page)).toHaveText(`${nome} · dezembro de 2099`);
      escrever("FALHA_DE_TESTE", "2099-12");
    }
  });
}

for (const [dia, dezembro] of [
  ["2027-03-15", "Dez"],
  ["2027-12-15", "Dez mês atual"],
] as const) {
  test(`Ano: em 390 px a grade alcança dezembro e não há botão flutuante, em ${dia}`, async ({ page }) => {
    const hoje = new Date(`${dia}T15:00:00Z`);
    escrever("RELOGIO_DE_TESTE", String(hoje.getTime() - Date.now()));
    await page.waitForTimeout(300);
    await page.clock.setFixedTime(hoje);
    await page.setViewportSize({ width: 390, height: 800 });
    await criarConta(page);
    const exemplo = await page.request.post("/api/v1/catalogo/exemplo");
    expect(exemplo.ok()).toBeTruthy();
    await page.goto("/app/ano");
    const dez = page.getByRole("columnheader", { name: dezembro, exact: true });
    await dez.scrollIntoViewIfNeeded();
    await expect(dez).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Total", exact: true })).toBeVisible();
    // 067: no Ano há o flutuante abaixo de 720 px; a partir daí, o botão fica na lateral.
    await expect(page.locator(".mo-fab")).toBeVisible();
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(page.locator(".mo-fab")).toBeHidden();
    await expect(page.getByRole("table").getByRole("button")).toHaveCount(0);
  });
}
