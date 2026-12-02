import { expect, test, type Locator, type Page } from "@playwright/test";

/** 063, PR 2: cartão, tabelas e telas. Cada teste cria a própria conta, com dados inventados. */
test.describe.configure({ mode: "default", timeout: 180_000 });

const TEMAS = ["light", "dark"] as const;
const conteudo = (page: Page) => page.locator("main#conteudo");
const hoje = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
const MES = hoje.slice(0, 7);
const ANO = Number(MES.slice(0, 4));

type Item = { id: string; nome: string };
type Conta = {
  itens: Item[];
  plano: (nome: string, centavos: number) => Promise<void>;
  gasto: (nome: string, centavos: number, competencia?: string, descricao?: string) => Promise<void>;
};

async function novaConta(page: Page): Promise<Conta> {
  const email = `lote3b-${Date.now()}-${Math.random().toString(36).slice(2)}@test.local`;
  const cadastro = await page.request.post("/api/auth/sign-up/email", {
    headers: { origin: "http://localhost:3000" },
    data: { name: "Lote 3", email, password: "senha-de-teste" },
  });
  expect(cadastro.ok()).toBeTruthy();
  const { itens } = (await (await page.request.get("/api/v1/itens")).json()) as { itens: Item[] };
  const achar = (nome: string): string => {
    const item = itens.find((i) => i.nome === nome);
    if (!item) throw new Error(`sem ${nome}`);
    return item.id;
  };
  return {
    itens,
    plano: async (nome, centavos) => {
      const dados = { itemId: achar(nome), ano: ANO, mesesCentavos: Array.from({ length: 12 }, () => centavos) };
      expect((await page.request.put("/api/v1/plano", { data: dados })).ok()).toBeTruthy();
    },
    gasto: async (nome, valorCentavos, competencia = MES, descricao = `Teste ${nome}`) => {
      const dados = { itemId: achar(nome), descricao, valorCentavos, dataISO: `${competencia}-02`, pagamento: "pix" };
      expect((await page.request.post("/api/v1/lancamentos", { data: dados })).ok()).toBeTruthy();
    },
  };
}

async function abrir(page: Page, rota: string, largura: number, altura = 800) {
  await page.setViewportSize({ width: largura, height: altura });
  await expect(async () => {
    await page.goto(rota);
  }).toPass({ timeout: 20_000 });
  await expect(page.locator(".mo-skeleton")).toHaveCount(0, { timeout: 30_000 });
  await page.waitForTimeout(1_000);
}

async function caixa(alvo: Locator) {
  const c = await alvo.boundingBox();
  if (!c) throw new Error("sem caixa");
  return c;
}

async function semEstouro(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
}

/** Linhas de texto que o elemento ocupa. */
const linhas = (alvo: Locator) =>
  alvo.evaluate((el) => {
    const faixa = document.createRange();
    faixa.selectNodeContents(el);
    return new Set([...faixa.getClientRects()].map((r) => Math.round(r.top))).size;
  });

const raio = (alvo: Locator) => alvo.evaluate((el) => getComputedStyle(el).borderTopLeftRadius);

for (const t of TEMAS) {
  test.describe(t === "light" ? "claro" : "escuro", () => {
    test.beforeEach(async ({ page }) => page.addInitScript((valor) => localStorage.setItem("mo-tema", valor), t));

    test("CA2: Ajustes, Lançamentos e Orçamento dentro de cartões de raio 16", async ({ page }) => {
      const conta = await novaConta(page);
      await conta.gasto("Supermercado", 12345);
      for (const sub of ["conta", "cartoes", "limites", "exportar"]) {
        await abrir(page, `/app/ajustes/${sub}`, 1280);
        expect(await raio(page.locator(".mo-ajustes__pagina > .mo-cartao"))).toBe("16px");
      }
      await abrir(page, "/app/lancamentos", 1280);
      const lista = conteudo(page).locator(".mo-cartao").filter({ has: page.getByRole("table") });
      expect(await raio(lista)).toBe("16px");
      await conteudo(page).getByRole("searchbox", { name: "Buscar por descrição" }).fill("nada-assim");
      await expect(conteudo(page).locator(".mo-cartao")).toContainText("Nenhum resultado");
      await abrir(page, "/app/orcamento?tipo=V", 1280);
      const cartaoTipo = conteudo(page).getByRole("region", { name: "Variáveis" });
      expect(await raio(cartaoTipo)).toBe("16px");
      // As categorias não têm cartão próprio dentro do cartão do tipo.
      for (const grupo of await cartaoTipo.locator(".mo-grupo").all()) {
        expect(await grupo.evaluate((el) => getComputedStyle(el).boxShadow)).toBe("none");
      }
    });

    test("CA8 e CA9: valor numa linha e centavos só quando não são zero", async ({ page }) => {
      const conta = await novaConta(page);
      await conta.plano("Salário", 12345678 + 820000);
      await conta.plano("Supermercado", 210000);
      await conta.plano("Cinema/teatro", 210050);
      for (const largura of [390, 960]) {
        await abrir(page, "/app/resumo", largura);
        expect(await linhas(page.locator(".mo-bloco-saldo__valor"))).toBe(1);
        for (const valor of await page.locator(".mo-total__valor").all()) expect(await linhas(valor)).toBe(1);
        await semEstouro(page);
      }
      await abrir(page, "/app/orcamento?tipo=V&abertas=Alimenta%C3%A7%C3%A3o", 1280);
      await expect(conteudo(page).locator(".mo-grupo__cabecalho").filter({ hasText: "Alimentação" })).toContainText("/ R$ 2.100");
      await expect(conteudo(page).locator(".mo-grupo__cabecalho").filter({ hasText: "Lazer" })).toContainText("/ R$ 2.100,50");
    });

    test("CA11: hover muda o fundo das linhas clicáveis; o toque não deixa marca", async ({ page }) => {
      const conta = await novaConta(page);
      await conta.gasto("Supermercado", 5000);
      await abrir(page, "/app/lancamentos", 1280);
      const linha = conteudo(page).getByRole("row").filter({ has: page.getByRole("button", { name: /Editar/ }) }).first();
      const fundo = () => linha.evaluate((el) => getComputedStyle(el).backgroundColor);
      const antes = await fundo();
      await linha.hover();
      await expect.poll(fundo).not.toBe(antes);
      await page.mouse.move(0, 0);
      await abrir(page, "/app/ajustes", 1280);
      const ajuste = page.locator(".mo-linha-ajuste").first();
      const semHover = await ajuste.evaluate((el) => getComputedStyle(el).backgroundColor);
      await ajuste.hover();
      await expect.poll(() => ajuste.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(semHover);
      await page.mouse.down();
      await expect.poll(() => ajuste.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(semHover);
      await page.mouse.up();
      // Sem hover no toque: a regra de hover só vale com ponteiro que paira.
      expect(await page.evaluate(() => [...document.styleSheets].some((folha) => {
        try {
          return [...folha.cssRules].some((regra) => regra instanceof CSSMediaRule && regra.conditionText.includes("hover: hover"));
        } catch {
          return false;
        }
      }))).toBe(true);
    });

    test("CA12: tabela de Lançamentos no cartão, cabeçalho 12 px (066), legenda só no leitor", async ({ page }) => {
      const conta = await novaConta(page);
      await conta.gasto("Supermercado", 5000);
      await abrir(page, "/app/lancamentos", 1280);
      const tabela = conteudo(page).getByRole("table", { name: /Lançamentos de / });
      await expect(tabela).toBeAttached();
      const legenda = tabela.locator("caption");
      expect((await caixa(legenda)).height).toBeLessThanOrEqual(1);
      expect(await tabela.locator("thead th").first().evaluate((el) => getComputedStyle(el).fontSize)).toBe("12px");
      expect(Math.round((await caixa(tabela.locator("tbody tr").first())).height)).toBeGreaterThanOrEqual(48);
    });

    test("CA13: Ano com ponto no mês atual, Total em negrito e traço só sem lançamento", async ({ page }) => {
      const conta = await novaConta(page);
      const anterior = MES.slice(5) === "01" ? null : `${ANO}-${String(Number(MES.slice(5)) - 1).padStart(2, "0")}`;
      test.skip(anterior === null, "Precisa de um mês anterior no mesmo ano");
      // Zero com lançamento (compra e estorno) é coberto no teste de domínio (ano-grade.test.ts).
      await conta.gasto("Supermercado", 5000, anterior ?? MES, "Compra");
      await abrir(page, "/app/ano", 1280);
      const atual = page.getByRole("columnheader", { name: /mês atual/ });
      await expect(atual).toHaveCount(1);
      await expect(atual.locator(".mo-tabela-meses__ponto")).toBeVisible();
      expect(await atual.locator(".mo-sr").evaluate((el) => el.getBoundingClientRect().width)).toBeLessThanOrEqual(1);
      const indice = Number((anterior ?? MES).slice(5));
      const linha = page.locator("tr", { has: page.getByRole("rowheader", { name: "Supermercado", exact: true }) });
      await expect(linha.locator("td").nth(indice - 1)).toHaveText("50");
      await expect(linha.locator("td").nth(indice === 1 ? 2 : 0)).toHaveText("—");
      const total = page.locator("tr", { has: page.getByRole("rowheader", { name: "Feira / padaria", exact: true }) }).locator("td").last();
      await expect(total).toHaveText("—");
      expect(Number(await total.evaluate((el) => getComputedStyle(el).fontWeight))).toBeGreaterThanOrEqual(700);
      await page.getByRole("radiogroup").getByText("Planejado", { exact: true }).click();
      await expect(page.locator("tr", { has: page.getByRole("rowheader", { name: "Supermercado", exact: true }) }).locator("td").first()).toHaveText("—");
    });

    test("CA14 e CA15: saldo em 14 px secundário, sem cartão no celular, e cabeçalho do mês", async ({ page }) => {
      const conta = await novaConta(page);
      await conta.plano("Salário", 650000);
      await abrir(page, "/app/resumo", 390);
      const saldo = page.locator(".mo-bloco-saldo");
      expect(await saldo.evaluate((el) => getComputedStyle(el).boxShadow)).toBe("none");
      const frase = saldo.locator(".mo-medidor__frase, .mo-bloco-saldo__apoio").first();
      expect(await frase.evaluate((el) => getComputedStyle(el).fontSize)).toBe("14px");
      expect(await frase.evaluate((el) => getComputedStyle(el).fontWeight)).toBe("400");
      for (const rota of ["/app/resumo", "/app/orcamento", "/app/lancamentos"]) {
        await abrir(page, rota, 390);
        const titulo = page.locator(".mo-cabecalho__titulo");
        const alturaLinha = await titulo.evaluate((el) => parseFloat(getComputedStyle(el).lineHeight));
        expect((await caixa(titulo)).height).toBeLessThanOrEqual(alturaLinha + 1);
        const curto = page.locator(".mo-cabecalho__mes-curto");
        await expect(curto).toBeVisible();
        const centro = (await caixa(curto)).x + (await caixa(curto)).width / 2;
        expect(Math.abs(centro - 195)).toBeLessThanOrEqual(24);
        await page.getByRole("button", { name: "Próximo mês" }).click();
        await expect(page).toHaveURL(/mes=/);
        await semEstouro(page);
      }
      await abrir(page, "/app/lancamentos", 720);
      await expect(page.locator(".mo-cabecalho__mes-curto")).toBeHidden();
      const titulo = await caixa(page.locator(".mo-cabecalho__titulo"));
      const seta = await caixa(page.getByRole("button", { name: "Mês anterior" }));
      expect(Math.abs(titulo.y + titulo.height / 2 - (seta.y + seta.height / 2))).toBeLessThanOrEqual(8);
    });

    test("CA16 e CA17: navegação lateral só com texto e menu de Ajustes sem rolar", async ({ page }) => {
      await novaConta(page);
      await abrir(page, "/app/ajustes", 1280, 800);
      const nav = page.getByRole("navigation", { name: "Principal" });
      for (const icone of await nav.locator(".mo-nav__icone").all()) await expect(icone).toBeHidden();
      const atual = nav.locator('[aria-current="page"]');
      await expect(atual).toHaveText("Ajustes");
      expect(await atual.evaluate((el) => getComputedStyle(el).fontSize)).toBe("16px");
      expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)).toBeLessThanOrEqual(0);
      for (const linha of await page.locator(".mo-ajustes__menu .mo-linha-ajuste").all()) {
        expect(Math.round((await caixa(linha)).height)).toBeGreaterThanOrEqual(48);
      }
    });

    test("CA18: Alertas em popover de 360 px junto ao sino, rola por dentro e Esc devolve o foco", async ({ page }) => {
      const conta = await novaConta(page);
      const nomes = conta.itens.map((i) => i.nome).filter((n) => n !== "Salário" && n !== "Outros").slice(0, 12);
      for (const nome of nomes) {
        await conta.plano(nome, 1000);
        await conta.gasto(nome, 2000);
      }
      await abrir(page, "/app/resumo", 1280, 300);
      const sino = page.getByRole("button", { name: /^Alertas/ });
      await sino.click();
      const popover = page.getByRole("dialog", { name: "Alertas" });
      const p = await caixa(popover);
      const s = await caixa(sino);
      expect(Math.round(p.width)).toBe(360);
      expect(p.y).toBeGreaterThanOrEqual(s.y + s.height);
      expect(Math.abs(p.x + p.width - (s.x + s.width))).toBeLessThanOrEqual(16);
      const medidas = await popover.evaluate((el) => [el.scrollHeight, el.clientHeight, el.querySelectorAll("li").length, getComputedStyle(el).maxHeight, getComputedStyle(el).overflowY]);
      expect(medidas[0] as number, JSON.stringify(medidas)).toBeGreaterThan(medidas[1] as number);
      await page.keyboard.press("Escape");
      await expect(popover).toHaveCount(0);
      await expect(sino).toBeFocused();
    });

    test("CA19: nenhuma página passa da largura em 360 e 390 px", async ({ page }) => {
      const conta = await novaConta(page);
      await conta.plano("Supermercado", 12345678);
      await conta.gasto("Supermercado", 1234567);
      for (const largura of [360, 390]) {
        for (const rota of ["/app/resumo", "/app/orcamento", "/app/lancamentos", "/app/ano", "/app/ajustes", "/app/ajustes/conta", "/app/ajustes/cartoes"]) {
          await abrir(page, rota, largura);
          await semEstouro(page);
        }
      }
    });
  });
}
