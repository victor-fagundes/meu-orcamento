import { expect, test, type Locator, type Page } from "@playwright/test";

/** 064: tokens. Cada teste cria a própria conta, com dados inventados. */
test.describe.configure({ mode: "default", timeout: 180_000 });

const TEMAS = ["light", "dark"] as const;
type Tema = (typeof TEMAS)[number];
const hoje = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
const MES = hoje.slice(0, 7);
const ANO = Number(MES.slice(0, 4));

type Item = { id: string; tipo: string; nome: string };

/** Conta com Aluguel gasto igual ao plano: gera o alerta azul (062). */
async function novaConta(page: Page): Promise<void> {
  const email = `lote4-${Date.now()}-${Math.random().toString(36).slice(2)}@test.local`;
  const cadastro = await page.request.post("/api/auth/sign-up/email", {
    headers: { origin: "http://localhost:3000" },
    data: { name: "Lote 4", email, password: "senha-de-teste" },
  });
  expect(cadastro.ok()).toBeTruthy();
  const { itens } = (await (await page.request.get("/api/v1/itens")).json()) as { itens: Item[] };
  const aluguel = itens.find((i) => i.tipo === "F" && i.nome === "Aluguel");
  if (!aluguel) throw new Error("sem Aluguel");
  const mercado = itens.find((i) => i.nome === "Supermercado");
  if (!mercado) throw new Error("sem Supermercado");
  // Plano alto em outro item: o total fica abaixo de 80% e só o alerta azul aparece.
  for (const [itemId, centavos] of [[aluguel.id, 180000], [mercado.id, 900000]] as const) {
    const plano = { itemId, ano: ANO, mesesCentavos: Array.from({ length: 12 }, () => centavos) };
    expect((await page.request.put("/api/v1/plano", { data: plano })).ok()).toBeTruthy();
  }
  const gasto = { itemId: aluguel.id, descricao: "Aluguel", valorCentavos: 180000, dataISO: `${MES}-02`, pagamento: "pix" };
  expect((await page.request.post("/api/v1/lancamentos", { data: gasto })).ok()).toBeTruthy();
}

async function abrir(page: Page, rota: string, largura: number, tema: Tema = "light"): Promise<void> {
  await page.addInitScript((valor) => localStorage.setItem("mo-tema", valor), tema);
  await page.setViewportSize({ width: largura, height: 900 });
  await page.goto(rota);
  await expect(page.locator(".mo-skeleton")).toHaveCount(0, { timeout: 30_000 });
}

const estilo = (alvo: Locator, prop: string) => alvo.evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), prop);

test("CA3: BlocoSaldo com raio 16, igual aos totais, em 1280", async ({ page }) => {
  await novaConta(page);
  await abrir(page, "/app/resumo", 1280);
  expect(await estilo(page.locator(".mo-bloco-saldo").first(), "border-radius")).toBe("16px");
  expect(await estilo(page.locator(".mo-total").first(), "border-radius")).toBe("16px");
});

for (const tema of TEMAS) {
  test(`CA5 e CA9 · ${tema}: sombras, contorno do popover e banner info`, async ({ page }) => {
    await novaConta(page);
    await abrir(page, "/app/resumo", 1280, tema);
    const saldo = page.locator(".mo-bloco-saldo").first();
    if (tema === "dark") expect(await estilo(saldo, "box-shadow")).toBe("none");
    else expect(await estilo(saldo, "box-shadow")).toContain("rgba(25, 28, 32, 0.06)");

    const banner = page.locator(".mo-banner--info").first();
    await expect(banner).toBeVisible();
    expect(await estilo(banner, "background-color")).toBe(tema === "dark" ? "rgb(0, 69, 143)" : "rgb(215, 227, 255)");

    await page.getByRole("button", { name: /^Alertas/ }).click();
    const popover = page.getByRole("dialog", { name: "Alertas" });
    await expect(popover).toBeVisible();
    if (tema === "dark") {
      expect(await estilo(popover, "box-shadow")).toBe("none");
      expect(await estilo(popover, "outline-style")).toBe("solid");
      expect(await estilo(popover, "outline-width")).toBe("1px");
    } else {
      expect(await estilo(popover, "outline-style")).toBe("none");
      expect(await estilo(popover, "box-shadow")).toContain("rgba(25, 28, 32, 0.16)");
    }
  });
}

test("CA4: no escuro, o fundo do diálogo é preto com 60%", async ({ page }) => {
  await novaConta(page);
  await abrir(page, "/app/ajustes/conta", 1280, "dark");
  await page.getByRole("navigation", { name: "Ajustes" }).getByRole("button", { name: "Sair da conta" }).click();
  await expect(page.getByRole("dialog", { name: "Sair da conta" })).toBeVisible();
  expect(await estilo(page.locator(".mo-dialogo-fundo"), "background-color")).toBe("rgba(0, 0, 0, 0.6)");
});

test("CA6: títulos com 700; valor do saldo e totais com 800", async ({ page }) => {
  await novaConta(page);
  await abrir(page, "/app/resumo", 1280);
  expect(await estilo(page.locator(".mo-cabecalho__titulo").first(), "font-weight")).toBe("700");
  expect(await estilo(page.locator(".mo-bloco-saldo__valor").first(), "font-weight")).toBe("800");
  expect(await estilo(page.locator(".mo-total__valor").first(), "font-weight")).toBe("800");
  for (const rota of ["/app/orcamento", "/app/lancamentos"]) {
    await page.goto(rota);
    expect(await estilo(page.locator(".mo-cabecalho__titulo").first(), "font-weight")).toBe("700");
  }
  await page.goto("/app/ano");
  expect(await estilo(page.locator(".mo-ano__titulo").first(), "font-weight")).toBe("700");
  await page.goto("/app/ajustes/conta");
  await page.getByRole("navigation", { name: "Ajustes" }).getByRole("button", { name: "Sair da conta" }).click();
  expect(await estilo(page.locator(".mo-dialogo__titulo"), "font-weight")).toBe("700");
});

test("CA6: título da entrada com 700", async ({ page }) => {
  await abrir(page, "/login", 1280);
  expect(await estilo(page.locator(".mo-entrada__formulario h1"), "font-weight")).toBe("700");
});

test("CA8: em 1600 px o conteúdo mede 960 e fica centralizado; em 1280 nada muda", async ({ page }) => {
  await novaConta(page);
  for (const rota of ["/app/resumo", "/app/lancamentos"]) {
    for (const [largura, x] of [[1600, 400], [1280, 240]] as const) {
      await abrir(page, rota, largura);
      for (const parte of [".mo-shell__conteudo", ".mo-shell__cabecalho"]) {
        const caixa = await page.locator(parte).first().boundingBox();
        expect(caixa, `${rota} ${largura} ${parte}`).not.toBeNull();
        // 960 úteis + 2 × 40 de margem.
        expect(Math.round(caixa?.width ?? 0), `${rota} ${largura} ${parte}`).toBe(1040);
        expect(Math.round(caixa?.x ?? 0), `${rota} ${largura} ${parte}`).toBe(x);
      }
    }
  }
});

test("CA11: nada passa da largura em 360 e 390", async ({ page }) => {
  await novaConta(page);
  for (const largura of [360, 390]) {
    for (const rota of ["/app/resumo", "/app/orcamento", "/app/lancamentos", "/app/ano", "/app/ajustes"]) {
      await abrir(page, rota, largura);
      const [rolagem, visivel] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
      expect(rolagem, `${rota} ${largura}`).toBeLessThanOrEqual(visivel);
    }
  }
});
