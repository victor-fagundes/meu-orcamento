import { mkdirSync } from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { temaNoTeste } from "../../e2e/apoio/tema";

/**
 * Capturas de todas as telas, para comparar antes e depois de uma mudança visual.
 * Uso: CAPTURAS=antes npx playwright test -c tests/visual/telas.config.ts
 * Dados inventados; o e-mail da conta fica coberto na captura.
 */
test.describe.configure({ mode: "default", timeout: 1_200_000 });

const pasta = path.resolve("tests/visual/out/telas", process.env.CAPTURAS ?? "atual");
const LARGURAS = [390, 1280] as const;
const TEMAS = ["light", "dark"] as const;
const LARGAS = ["resumo", "orcamento", "lancamentos"];

const hoje = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
const MES = hoje.slice(0, 7);

type Item = { id: string; tipo: string; grupo: string; nome: string };
type Estado = { nome: string; rota: string; preparar?: (page: Page) => Promise<void> };

/** "+ Novo" aberto: menu da lateral a partir de 720 px, folha do flutuante abaixo (070, CA12). */
async function abrirNovo(page: Page): Promise<void> {
  await page.locator("#registrar-lateral:visible, #registrar-flutuante:visible").click();
  await expect(page.getByRole("menu", { name: "Novo" }).or(page.getByRole("dialog", { name: "Novo" }))).toBeVisible();
}

const conteudo = (page: Page) => page.locator("main#conteudo");

async function criarConta(page: Page): Promise<void> {
  const email = `telas-${Date.now()}@test.local`;
  const cadastro = await page.request.post("/api/auth/sign-up/email", {
    headers: { origin: "http://localhost:3000" },
    data: { name: "Pessoa Teste", email, password: "senha-de-teste" },
  });
  expect(cadastro.ok()).toBeTruthy();
  const { itens } = (await (await page.request.get("/api/v1/itens")).json()) as { itens: Item[] };
  const item = (nome: string): string => {
    const achado = itens.find((i) => i.nome === nome);
    if (!achado) throw new Error(`sem ${nome}`);
    return achado.id;
  };
  const ano = Number(MES.slice(0, 4));
  for (const [nome, centavos] of [["Salário", 650000], ["Aluguel", 180000], ["Supermercado", 90000], ["Cinema/teatro", 20000]] as const) {
    const dados = { itemId: item(nome), ano, mesesCentavos: Array.from({ length: 12 }, () => centavos) };
    expect((await page.request.put("/api/v1/plano", { data: dados })).ok()).toBeTruthy();
  }
  for (const [nome, descricao, valorCentavos] of [
    ["Salário", "Salário do mês", 650000],
    ["Aluguel", "Aluguel", 180000],
    ["Supermercado", "Mercado da semana", 74590],
    ["Cinema/teatro", "Cinema", 25000],
  ] as const) {
    const dados = { itemId: item(nome), descricao, valorCentavos, dataISO: `${MES}-01`, pagamento: "pix" };
    expect((await page.request.post("/api/v1/lancamentos", { data: dados })).ok()).toBeTruthy();
  }
  expect((await page.request.post("/api/v1/cartoes", {
    data: { apelido: "Cartão Teste", diaFechamento: 20, diaVencimento: 28, instituicao: "Teste", ultimos4: "1234" },
  })).ok()).toBeTruthy();
  const { cartoes } = (await (await page.request.get("/api/v1/cartoes")).json()) as { cartoes: { id: string }[] };
  const cartao = cartoes[0];
  if (!cartao) throw new Error("sem cartão");
  const parcelado = { itemId: item("Supermercado"), descricao: "Geladeira", valorCentavos: 300000, dataISO: `${MES}-01`, pagamento: cartao.id, parcelas: 3 };
  expect((await page.request.post("/api/v1/lancamentos", { data: parcelado })).ok()).toBeTruthy();
}

/** O clique só vale depois que a tela fica interativa: tenta até a categoria abrir. */
async function abrirPrimeiraCategoria(page: Page): Promise<void> {
  const cabecalho = conteudo(page).locator(".mo-grupo__cabecalho").first();
  await expect(async () => {
    if ((await cabecalho.getAttribute("aria-expanded")) !== "true") await cabecalho.click();
    await expect(cabecalho).toHaveAttribute("aria-expanded", "true", { timeout: 1_000 });
  }).toPass({ timeout: 20_000 });
}

const geladeira = (page: Page) => conteudo(page).getByRole("button", { name: /Editar Geladeira/ }).first();

const ESTADOS: Estado[] = [
  { nome: "resumo", rota: "/app/resumo" },
  { nome: "resumo-alertas", rota: "/app/resumo", preparar: async (page) => page.getByRole("button", { name: /^Alertas/ }).click() },
  { nome: "resumo-filtros", rota: "/app/resumo", preparar: async (page) => page.getByRole("button", { name: "Filtros" }).click() },
  { nome: "orcamento", rota: "/app/orcamento" },
  { nome: "orcamento-variaveis-aberta", rota: "/app/orcamento?tipo=V", preparar: abrirPrimeiraCategoria },
  { nome: "orcamento-plano", rota: "/app/orcamento?tipo=V", preparar: async (page) => {
    await abrirPrimeiraCategoria(page);
    await conteudo(page).locator(".mo-linha-item, .mo-linha").first().click();
  } },
  { nome: "orcamento-novo", rota: "/app/orcamento?tipo=V", preparar: abrirNovo },
  { nome: "orcamento-novo-item", rota: "/app/orcamento", preparar: async (page) => {
    await abrirNovo(page);
    await page.getByRole("menuitem", { name: /^Item em/ }).or(page.getByRole("dialog", { name: "Novo" }).getByRole("button", { name: /^Item em/ })).click();
  } },
  { nome: "lancamentos", rota: "/app/lancamentos" },
  { nome: "lancamentos-registrar", rota: "/app/lancamentos", preparar: async (page) => page.locator("#registrar-lateral:visible, #registrar-flutuante:visible").click() },
  // Menu do filtro a partir de 720 px; folha de opções abaixo disso (066, R5).
  { nome: "lancamentos-filtro-item", rota: "/app/lancamentos", preparar: async (page) => page.locator("#filtro-item").click() },
  { nome: "lancamentos-editar-parcela", rota: "/app/lancamentos", preparar: async (page) => {
    await geladeira(page).click();
    await expect(page.getByRole("dialog", { name: "Editar lançamento" })).toBeVisible();
  } },
  { nome: "lancamentos-corrigir", rota: "/app/lancamentos", preparar: async (page) => {
    await geladeira(page).click();
    const edicao = page.getByRole("dialog", { name: "Editar lançamento" });
    await edicao.getByLabel("Valor (R$)").fill("900,00");
    await edicao.getByRole("button", { name: "Salvar" }).click();
    await expect(page.getByRole("dialog", { name: "Corrigir parcelamento" })).toBeVisible();
  } },
  { nome: "lancamentos-excluir-parcela", rota: "/app/lancamentos", preparar: async (page) => {
    await geladeira(page).click();
    await page.locator("#excluir-lancamento").click();
    await expect(page.getByRole("dialog", { name: "Excluir parcela?" })).toBeVisible();
  } },
  { nome: "ano", rota: "/app/ano" },
  { nome: "ano-planejado", rota: "/app/ano", preparar: async (page) => page.getByRole("radiogroup").getByText("Planejado", { exact: true }).click() },
  { nome: "ajustes", rota: "/app/ajustes" },
  { nome: "ajustes-cartoes-novo", rota: "/app/ajustes/cartoes", preparar: abrirNovo },
  { nome: "ajustes-categorias-novo", rota: "/app/ajustes/categorias?tipo=V", preparar: abrirNovo },
  ...["cartoes", "categorias", "conta", "limites", "exportar", "importar-planilha", "importar-fatura", "exemplo", "excluir"].map(
    (sub) => ({ nome: `ajustes-${sub}`, rota: `/app/ajustes/${sub}` }),
  ),
];

const PUBLICAS: Estado[] = [
  { nome: "entrar", rota: "/login" },
  // Senha errada numa conta que não existe: banner de erro (069, CA11).
  { nome: "entrar-erro", rota: "/login", preparar: async (page) => {
    await page.locator('input[name="email"]').fill("ninguem@test.local");
    await page.locator('input[name="password"]').fill("senha-errada");
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page.getByRole("alert").filter({ hasText: /incorretos/ })).toBeVisible();
  } },
  { nome: "sessao-expirada", rota: "/login?sessao=expirada" },
  { nome: "criar-conta", rota: "/cadastro" },
  { nome: "esqueci", rota: "/esqueci-senha" },
  { nome: "404", rota: "/nao-existe" },
];

async function capturar(page: Page, estado: Estado, largura: number, tema: string): Promise<void> {
  await page.setViewportSize({ width: largura, height: 900 });
  await page.goto(estado.rota);
  await expect(page.locator(".mo-skeleton")).toHaveCount(0, { timeout: 30_000 });
  await page.evaluate(() => document.fonts.ready);
  if (estado.preparar) {
    // Dá tempo para a tela ficar interativa antes do clique.
    await page.waitForTimeout(1_000);
    await estado.preparar(page);
  }
  await page.waitForTimeout(400);
  await page.mouse.move(0, 0);
  await page.screenshot({
    path: path.join(pasta, `${estado.nome}-${largura}-${tema}.png`),
    fullPage: true,
    animations: "disabled",
    mask: [page.getByText(/@test\.local/)],
    // Botão do modo de desenvolvimento do Next: não é do site e anima.
    style: "nextjs-portal { display: none !important; }",
  });
}

for (const tema of TEMAS) {
  test(`telas públicas · ${tema}`, async ({ page }) => {
    mkdirSync(pasta, { recursive: true });
    await temaNoTeste(page, tema);
    // Entrada também em 1920 px (069, CA2 e CA11).
    for (const estado of PUBLICAS) for (const largura of [...LARGURAS, 1920]) await capturar(page, estado, largura, tema);
  });

  test(`telas da conta · ${tema}`, async ({ page }) => {
    mkdirSync(pasta, { recursive: true });
    await temaNoTeste(page, tema);
    await criarConta(page);
    for (const estado of ESTADOS) for (const largura of LARGURAS) await capturar(page, estado, largura, tema);
    // Conteúdo limitado a 960 px em telas largas (064, R7).
    for (const estado of ESTADOS.filter((e) => LARGAS.includes(e.nome))) await capturar(page, estado, 1600, tema);
  });
}
