import { expect, test, type Locator, type Page } from "@playwright/test";
import { CABECALHO } from "./apoio/fatura-f";
import { pdfComLinhas } from "./apoio/pdf";

/** 065: marca e acessibilidade. Cada teste cria a própria conta, com dados inventados. */
test.describe.configure({ mode: "default", timeout: 180_000 });

type Tema = "light" | "dark";
const hoje = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
const MES = hoje.slice(0, 7);
type Item = { id: string; tipo: string; nome: string };

async function novaConta(page: Page): Promise<void> {
  const email = `lote5-${Date.now()}-${Math.random().toString(36).slice(2)}@test.local`;
  const cadastro = await page.request.post("/api/auth/sign-up/email", {
    headers: { origin: "http://localhost:3000" },
    data: { name: "Lote 5", email, password: "senha-de-teste" },
  });
  expect(cadastro.ok()).toBeTruthy();
  const { itens } = (await (await page.request.get("/api/v1/itens")).json()) as { itens: Item[] };
  const mercado = itens.find((i) => i.nome === "Supermercado");
  if (!mercado) throw new Error("sem Supermercado");
  const gasto = { itemId: mercado.id, descricao: "Compra", valorCentavos: 12345, dataISO: `${MES}-02`, pagamento: "pix" };
  expect((await page.request.post("/api/v1/lancamentos", { data: gasto })).ok()).toBeTruthy();
}

async function abrir(page: Page, rota: string, largura: number, tema: Tema = "light"): Promise<void> {
  await page.addInitScript((valor) => localStorage.setItem("mo-tema", valor), tema);
  await page.setViewportSize({ width: largura, height: 900 });
  await page.goto(rota);
  await expect(page.locator(".mo-skeleton")).toHaveCount(0, { timeout: 30_000 });
}

const estilo = (alvo: Locator, prop: string) => alvo.evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), prop);

/** Mede a caixa e confere o anel de foco depois de chegar pelo teclado. */
async function alvoAcessivel(page: Page, alvo: Locator, nome: string): Promise<void> {
  // Área de toque: o que responde a um toque a 24 px do centro, também quando o desenho é menor (065, R2).
  await alvo.scrollIntoViewIfNeeded();
  const area = await alvo.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const acerta = (x: number, y: number) => {
      const achado = document.elementFromPoint(x, y);
      return achado !== null && (achado === el || el.contains(achado));
    };
    return {
      altura: acerta(cx, cy - 23.5) && acerta(cx, cy + 23.5),
      largura: acerta(cx - 23.5, cy) && acerta(cx + 23.5, cy),
    };
  });
  expect(area.largura, `${nome}: largura de toque`).toBe(true);
  expect(area.altura, `${nome}: altura de toque`).toBe(true);
  await page.keyboard.press("Shift");
  await alvo.focus();
  const anel = await alvo.evaluate((el) => {
    const alvoDoAnel = el.matches("input[type=file]") ? (el.closest(".mo-arquivo__botao") ?? el) : el;
    const s = getComputedStyle(alvoDoAnel);
    return s.outlineStyle !== "none" && s.outlineWidth !== "0px" ? "outline" : s.boxShadow;
  });
  expect(anel, `${nome}: foco visível`).not.toBe("none");
}

function luminancia(rgb: string): number {
  const [r = 0, g = 0, b = 0] = (rgb.match(/\d+/g) ?? []).map((v) => {
    const c = Number(v) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const razao = (a: string, b: string) => {
  const [x, y] = [luminancia(a), luminancia(b)].sort((m, n) => n - m) as [number, number];
  return (x + 0.05) / (y + 0.05);
};

for (const rota of ["/login", "/cadastro", "/esqueci-senha", "/login?sessao=expirada"]) {
  test(`CA1: marca igual no escuro em ${rota}`, async ({ page }) => {
    await abrir(page, rota, 1280, "dark");
    const marca = page.locator(".mo-entrada .mo-marca");
    expect(await estilo(marca.locator(".mo-marca__tinta").first(), "fill")).toBe("rgb(25, 28, 32)");
    expect(await estilo(marca.locator(".mo-marca__acao"), "fill")).toBe("rgb(0, 88, 190)");
    expect(await estilo(marca.locator(".mo-marca__fundo").first(), "fill")).toBe("rgb(255, 230, 0)");
  });
}

test("CA1: marca da barra lateral igual no escuro", async ({ page }) => {
  await novaConta(page);
  await abrir(page, "/app/resumo", 1280, "dark");
  const marca = page.locator(".mo-nav__marca .mo-marca");
  expect(await estilo(marca.locator(".mo-marca__tinta").first(), "fill")).toBe("rgb(25, 28, 32)");
  expect(await estilo(marca.locator(".mo-marca__acao"), "fill")).toBe("rgb(0, 88, 190)");
});

test("CA3 e CA4: alvos de 48 px com foco visível, em 390", async ({ page }) => {
  await novaConta(page);
  await abrir(page, "/app/orcamento", 390);
  await alvoAcessivel(page, page.getByRole("button", { name: "Mês anterior" }), "Orçamento: mês anterior");
  await alvoAcessivel(page, page.getByRole("button", { name: "Próximo mês" }), "Orçamento: próximo mês");
  await alvoAcessivel(page, page.locator(".mo-grupo__cabecalho").first(), "Orçamento: cabeçalho do grupo");

  await abrir(page, "/app/lancamentos", 390);
  await alvoAcessivel(page, page.getByRole("button", { name: "Mês anterior" }), "Lançamentos: mês anterior");
  await alvoAcessivel(page, page.getByRole("button", { name: "Próximo mês" }), "Lançamentos: próximo mês");

  await abrir(page, "/app/ano", 390);
  await alvoAcessivel(page, page.getByRole("button", { name: "Ano anterior" }), "Ano: anterior");
  await alvoAcessivel(page, page.getByRole("button", { name: "Próximo ano" }), "Ano: próximo");

  await abrir(page, "/app/resumo", 390);
  await alvoAcessivel(page, page.locator(".mo-cabecalho__olho"), "Resumo: olho");
  await alvoAcessivel(page, page.locator(".mo-resumo__sino"), "Resumo: sino");

  await abrir(page, "/app/ajustes/importar-planilha", 390);
  const arquivo = page.locator(".mo-arquivo").first();
  await alvoAcessivel(page, arquivo.locator('input[type="file"]'), "Importar planilha: campo de arquivo");
});

test("CA4: \"Editar\" de Lançamentos com 48 px e foco visível, em 1280 e 390 (066, CA5)", async ({ page }) => {
  await novaConta(page);
  for (const largura of [1280, 390]) {
    await abrir(page, "/app/lancamentos", largura);
    await alvoAcessivel(page, page.getByRole("button", { name: "Editar Compra" }), `Lançamentos: Editar, ${largura}`);
  }
});

test("CA3: campo de arquivo da fatura com foco visível", async ({ page }) => {
  await novaConta(page);
  const apelido = `Lote 5 ${Date.now()}`;
  const cartao = { apelido, diaFechamento: 2, diaVencimento: 9, instituicao: "Teste", ultimos4: "0650" };
  expect((await page.request.post("/api/v1/cartoes", { data: cartao })).ok()).toBeTruthy();
  await abrir(page, "/app/ajustes/importar-fatura", 1280);
  await page.getByLabel("Cartão destino *").selectOption({ label: apelido });
  await alvoAcessivel(page, page.locator('.mo-arquivo input[type="file"]'), "Importar fatura: campo de arquivo");

  // CA10: nomes acessíveis na prévia.
  await page.locator('input[type="file"]').setInputFiles({
    name: "fatura.pdf",
    mimeType: "application/pdf",
    buffer: pdfComLinhas([CABECALHO, "10/05/2026 MERCADO ALFA 150,90", "11/05/2026 PADARIA BETA 45,05"]),
  });
  await expect(page.getByLabel("Valor da linha 1")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByLabel("Importar linha 1")).toBeVisible();
  await expect(page.getByLabel("Data da linha 1")).toBeVisible();
  await expect(page.getByLabel("Descrição da linha 2")).toHaveValue(/PADARIA BETA/);
});

for (const tema of ["light", "dark"] as const) {
  test(`CA7 · ${tema}: 404 em português, logado e sem sessão`, async ({ page }) => {
    await abrir(page, "/nao-existe", 1280, tema);
    await expect(page.getByRole("heading", { level: 1, name: "Não encontramos este item" })).toBeVisible();
    const fundo = await estilo(page.locator("main"), "background-color");
    expect(fundo).toBe(tema === "dark" ? "rgb(17, 19, 24)" : "rgb(248, 249, 255)");
    await page.getByRole("link", { name: "Voltar ao Orçamento" }).click();
    await page.waitForURL(/\/login/);

    await novaConta(page);
    await abrir(page, "/app/nao-existe", 1280, tema);
    await expect(page.getByRole("heading", { level: 1, name: "Não encontramos este item" })).toBeVisible();
    await page.getByRole("link", { name: "Voltar ao Orçamento" }).click();
    await page.waitForURL(/\/app\/orcamento/);
  });

  test(`CA9 · ${tema}: Esqueci a senha da Conta legível`, async ({ page }) => {
    await novaConta(page);
    await abrir(page, "/app/ajustes/conta", 1280, tema);
    const link = page.getByRole("link", { name: "Esqueci a senha" });
    const cor = await estilo(link, "color");
    const cartao = await estilo(page.locator(".mo-cartao").first(), "background-color");
    expect(razao(cor, cartao)).toBeGreaterThanOrEqual(4.5);
    expect(await estilo(link, "text-decoration-line")).toBe("none");
  });
}

const TELAS = [
  "/app/resumo",
  "/app/orcamento",
  "/app/lancamentos",
  "/app/ano",
  "/app/ajustes",
  "/app/ajustes/conta",
  "/app/ajustes/categorias",
  "/app/ajustes/categorias?aba=arquivados",
  "/app/ajustes/cartoes",
  "/app/ajustes/limites",
  "/app/ajustes/importar-planilha",
  "/app/ajustes/importar-fatura",
  "/app/ajustes/exportar",
  "/app/ajustes/exemplo",
  "/app/ajustes/excluir",
  "/app/nao-existe",
];

async function lerEstrutura(page: Page) {
  return page.evaluate(() => {
    const visivel = (el: Element) => (el as HTMLElement).offsetParent !== null || getComputedStyle(el).position === "fixed";
    const titulos = [...document.querySelectorAll("h1, h2, h3, h4, h5, h6")]
      .filter((el) => visivel(el) && !el.closest("[role=dialog], dialog"))
      .map((el) => Number(el.tagName[1]));
    return {
      h1: titulos.filter((n) => n === 1).length,
      main: document.querySelectorAll("main").length,
      conteudo: document.querySelectorAll("#conteudo").length,
      titulos,
    };
  });
}

async function conferirEstrutura(page: Page, rota: string): Promise<void> {
  // O menu de Ajustes decide o título depois de medir a tela: espera o estado final.
  await expect.poll(async () => (await lerEstrutura(page)).h1, { message: `${rota}: um h1` }).toBe(1);
  const dados = await lerEstrutura(page);
  expect(dados.h1, `${rota}: um h1`).toBe(1);
  expect(dados.main, `${rota}: um main`).toBe(1);
  expect(dados.conteudo, `${rota}: um #conteudo`).toBe(1);
  let anterior = 0;
  for (const nivel of dados.titulos) {
    expect(nivel - anterior, `${rota}: título sem pular nível (${dados.titulos.join(",")})`).toBeLessThanOrEqual(1);
    anterior = nivel;
  }
}

for (const largura of [390, 1280]) {
  test(`CA11 · ${largura}: um h1, um main, um #conteudo, sem pular título`, async ({ page }) => {
    for (const rota of ["/login", "/cadastro", "/esqueci-senha"]) {
      await abrir(page, rota, largura);
      await conferirEstrutura(page, rota);
    }
    await novaConta(page);
    for (const rota of TELAS) {
      await abrir(page, rota, largura);
      await conferirEstrutura(page, `${rota} (${largura})`);
    }
  });
}

test("CA12: tipo de Categorias lido sem a setinha", async ({ page }) => {
  await novaConta(page);
  await abrir(page, "/app/ajustes/categorias", 1280);
  const despesas = page.getByRole("button", { name: "Despesas fixas", exact: true }).first();
  await expect(despesas).toBeVisible();
  const nome = await despesas.evaluate((el) => {
    const conteudo = getComputedStyle(el, "::after").getPropertyValue("content");
    return conteudo;
  });
  expect(nome).toMatch(/\/ ""$/);
  await expect(despesas).toHaveAttribute("aria-expanded", /true|false/);
});
