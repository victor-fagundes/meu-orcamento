import { expect, test, type Locator, type Page } from "@playwright/test";
import { CABECALHO } from "./apoio/fatura-f";
import { pdfComLinhas } from "./apoio/pdf";

/** 062: causas raiz no design system. Cada teste cria a própria conta, com dados inventados. */
test.describe.configure({ mode: "default", timeout: 180_000 });

const MES = "2026-11";
const TEMAS = ["light", "dark"] as const;
const conteudo = (page: Page) => page.locator("main#conteudo");

type Tipo = "R" | "F" | "V" | "E";
type Item = { id: string; tipo: Tipo; grupo: string; nome: string };
/** Catálogo inicial: um item de cada categoria usada. */
const ITENS: Record<string, [Tipo, string, string]> = {
  Salário: ["R", "Receitas", "Salário"],
  Moradia: ["F", "Moradia", "Aluguel"],
  Saúde: ["F", "Saúde", "Plano de saúde"],
  Alimentação: ["V", "Alimentação", "Supermercado"],
  Lazer: ["V", "Lazer", "Cinema/teatro"],
  "Transporte F": ["F", "Transporte", "Seguro do carro"],
  "Transporte V": ["V", "Transporte", "Combustível"],
  Vestuário: ["E", "Vestuário", "Roupas"],
};
type Conta = { plano: (nome: string, centavos: number) => Promise<void>; gasto: (nome: string, centavos: number, dia?: string) => Promise<void> };

async function novaConta(page: Page): Promise<Conta> {
  const email = `lote2-${Date.now()}-${Math.random().toString(36).slice(2)}@test.local`;
  const cadastro = await page.request.post("/api/auth/sign-up/email", {
    headers: { origin: "http://localhost:3000" },
    data: { name: "Lote 2", email, password: "senha-de-teste" },
  });
  expect(cadastro.ok()).toBeTruthy();
  const { itens } = (await (await page.request.get("/api/v1/itens")).json()) as { itens: Item[] };
  const achar = (nome: string): string => {
    const [tipo, grupo, item] = ITENS[nome] ?? ["R", "", ""];
    const achado = itens.find((i) => i.tipo === tipo && i.grupo === grupo && i.nome === item);
    if (!achado) throw new Error(`sem ${nome}`);
    return achado.id;
  };
  return {
    plano: async (nome, centavos) => {
      const dados = { itemId: achar(nome), ano: 2026, mesesCentavos: Array.from({ length: 12 }, () => centavos) };
      expect((await page.request.put("/api/v1/plano", { data: dados })).ok()).toBeTruthy();
    },
    gasto: async (nome, valorCentavos, dia = "10") => {
      const dados = { itemId: achar(nome), descricao: `Teste ${nome} ${dia}`, valorCentavos, dataISO: `${MES}-${dia}`, pagamento: "pix" };
      expect((await page.request.post("/api/v1/lancamentos", { data: dados })).ok()).toBeTruthy();
    },
  };
}

async function tema(page: Page, t: (typeof TEMAS)[number]) {
  await page.addInitScript((valor) => localStorage.setItem("mo-tema", valor), t);
}

async function abrir(page: Page, rota: string, largura: number) {
  await page.setViewportSize({ width: largura, height: 800 });
  await page.goto(rota);
  await expect(page.locator(".mo-skeleton")).toHaveCount(0);
  await expect(page.locator(".mo-cabecalho__acoes button").first()).toBeVisible({ timeout: 20_000 });
}

async function caixa(alvo: Locator) {
  const c = await alvo.boundingBox();
  if (!c) throw new Error("sem caixa");
  return c;
}

/** Largura útil do conteúdo da casca. */
const larguraUtil = (page: Page) =>
  page.locator(".mo-shell__conteudo").evaluate((el) => {
    const estilo = getComputedStyle(el);
    return el.clientWidth - parseFloat(estilo.paddingLeft) - parseFloat(estilo.paddingRight);
  });

async function semEstouro(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
}

/** Nenhum texto passa da própria caixa; sem `quebraPermitida`, também não vai para outra linha. */
async function cabe(alvos: Locator, quebraPermitida = false) {
  const passam = await alvos.evaluateAll(
    (els, quebra) =>
      els
        .filter((el) => {
          const faixa = document.createRange();
          faixa.selectNodeContents(el);
          const linhas = new Set([...faixa.getClientRects()].map((r) => Math.round(r.top)));
          const pai = (el.closest("li") ?? el.parentElement ?? el).getBoundingClientRect();
          const texto = faixa.getBoundingClientRect();
          return (!quebra && linhas.size > 1) || texto.right > pai.right + 1 || texto.left < pai.left - 1;
        })
        .map((el) => el.textContent),
    quebraPermitida,
  );
  expect(passam).toEqual([]);
}

/** Onde o texto termina à direita, com o campo editável contando o valor dele. */
const direita = (alvos: Locator) =>
  alvos.evaluateAll((els) =>
    els.map((el) => {
      const campo = el.querySelector("input");
      if (campo) {
        const e = getComputedStyle(campo);
        if (e.textAlign !== "right") return -1;
        return Math.round(campo.getBoundingClientRect().right - parseFloat(e.paddingRight) - parseFloat(e.borderRightWidth));
      }
      const faixa = document.createRange();
      faixa.selectNodeContents(el);
      return Math.round(faixa.getBoundingClientRect().right);
    }),
  );

async function mesmaDireita(celulas: Locator, minimo: number) {
  const bordas = await direita(celulas);
  expect(bordas.length).toBeGreaterThanOrEqual(minimo);
  expect(Math.max(...bordas) - Math.min(...bordas)).toBeLessThanOrEqual(1);
  expect(await celulas.last().evaluate((el) => getComputedStyle(el).fontVariantNumeric)).toContain("tabular-nums");
}

for (const t of TEMAS) {
  test.describe(t === "light" ? "claro" : "escuro", () => {
    test.beforeEach(async ({ page }) => tema(page, t));

    test("CA1 e CA2: topo do Resumo", async ({ page }) => {
      const conta = await novaConta(page);
      await conta.plano("Salário", 820000);
      await conta.plano("Moradia", 12345678);
      const saldo = page.locator(".mo-resumo__topo .mo-bloco-saldo");
      const totais = page.locator(".mo-resumo__topo .mo-grade-totais");
      const valor = saldo.locator(".mo-bloco-saldo__valor");

      for (const largura of [720, 959]) {
        await abrir(page, `/app/resumo?mes=${MES}`, largura);
        const [s, g, util] = [await caixa(saldo), await caixa(totais), await larguraUtil(page)];
        expect(g.y).toBeGreaterThanOrEqual(s.y + s.height);
        expect(Math.abs(s.width - util)).toBeLessThanOrEqual(1);
        expect(Math.abs(g.width - util)).toBeLessThanOrEqual(1);
      }

      await abrir(page, `/app/resumo?mes=${MES}`, 960);
      await expect(valor).toHaveText(/123\.456,78/);
      await cabe(valor);
      await cabe(totais.locator(".mo-total__valor"));
      await semEstouro(page);

      await conta.plano("Moradia", 180000);
      await abrir(page, `/app/resumo?mes=${MES}`, 1280);
      const [s, g, util] = [await caixa(saldo), await caixa(totais), await larguraUtil(page)];
      expect(g.y).toBe(s.y);
      expect(Math.abs(g.height - s.height)).toBeLessThanOrEqual(1);
      expect(s.width / g.width).toBeCloseTo(1.1, 1);
      expect(Math.abs(g.x + g.width - s.x - util)).toBeLessThanOrEqual(1);

      const cartoes = page.locator(".mo-resumo__topo .mo-bloco-saldo, .mo-resumo__topo .mo-total");
      const medidas = () => cartoes.evaluateAll((els) => els.map((el) => [el.clientWidth, el.clientHeight]));
      const antes = await medidas();
      await page.getByRole("button", { name: "Ocultar valores" }).click();
      await expect(valor).toHaveText("R$ •••••");
      expect(await medidas()).toEqual(antes);
    });

    test("CA3: filtros de Lançamentos", async ({ page }) => {
      const conta = await novaConta(page);
      await conta.gasto("Lazer", 5000);
      await abrir(page, `/app/lancamentos?mes=${MES}`, 1280);
      const busca = page.getByLabel("Buscar por descrição");
      const alvos = [busca, page.locator("#filtro-item"), page.locator("#filtro-pagamento")];
      const bases = await Promise.all(alvos.map(async (alvo) => Math.round((await caixa(alvo)).y + (await caixa(alvo)).height)));
      expect(new Set(bases).size).toBe(1);
      expect(Math.round((await caixa(page.locator(".mo-lancamentos__filtros .mo-campo"))).width)).toBe(360);
      expect((await caixa(busca)).height).toBe((await caixa(alvos[1] ?? busca)).height);
      await busca.fill("não existe");
      await expect(conteudo(page).getByRole("row").filter({ has: page.getByRole("button", { name: /^Editar/ }) })).toHaveCount(0);
      for (const alvo of alvos) await expect(alvo).toBeVisible();
      await abrir(page, `/app/lancamentos?mes=${MES}`, 720);
      await semEstouro(page);
    });

    test("CA4 e CA10: lista do Orçamento na largura toda e nome uma vez", async ({ page }) => {
      const conta = await novaConta(page);
      await conta.plano("Moradia", 10000);
      const lista = page.locator(".mo-orcamento__lista");
      for (const largura of [720, 960, 1280]) {
        await abrir(page, `/app/orcamento?mes=${MES}&tipo=F`, largura);
        const util = await larguraUtil(page);
        expect(Math.abs((await caixa(lista)).width - util)).toBeLessThanOrEqual(1);
        const grupo = page.locator(".mo-grupo").filter({ has: page.getByRole("button", { name: /^Moradia/ }) });
        await expect(grupo.getByText("Moradia", { exact: true })).toHaveCount(1);
        await expect(grupo.getByRole("progressbar", { name: "Moradia" })).toBeVisible();
        await grupo.getByRole("button", { name: /^Moradia/ }).click();
        await expect(grupo.getByText("Moradia", { exact: true })).toHaveCount(1);
        await grupo.locator(".mo-linha-item").filter({ hasText: "Aluguel" }).click();
        await expect(page.getByRole("dialog", { name: "Aluguel" })).toBeVisible();
        expect(Math.abs((await caixa(lista)).width - util)).toBeLessThanOrEqual(1);
        await page.getByRole("dialog").getByRole("button", { name: "Cancelar" }).click();
        await expect(page.getByRole("dialog")).toHaveCount(0);
        await page.waitForTimeout(200);
      }
    });

    test("CA6 e CA7: alertas e medidor dizem o mesmo", async ({ page }) => {
      const conta = await novaConta(page);
      await conta.plano("Saúde", 900000);
      await conta.plano("Moradia", 225000);
      await conta.gasto("Moradia", 225000);
      const banner = page.locator(".mo-banner");
      const medidor = page.getByRole("progressbar", { name: "Moradia" });

      await abrir(page, `/app/orcamento?mes=${MES}&tipo=F`, 1280);
      await expect(banner).toHaveText("Moradia está no limite do planejado.");
      await expect(banner).toHaveClass(/mo-banner--info/);
      await expect(medidor.locator("div")).toHaveAttribute("style", /--md-action/);
      await abrir(page, `/app/resumo?mes=${MES}`, 1280);
      await expect(banner).toHaveText("Moradia está no limite do planejado.");
      await expect(banner).toHaveClass(/mo-banner--info/);

      await conta.plano("Alimentação", 10000);
      await conta.gasto("Alimentação", 8000);
      await abrir(page, `/app/resumo?mes=${MES}`, 1280);
      await expect(banner).toHaveText("Alimentação chegou a 80% do planejado.");
      await expect(banner).toHaveClass(/mo-banner--atencao/);
      await conta.gasto("Alimentação", 1, "11");

      await conta.plano("Lazer", 20000);
      await conta.gasto("Lazer", 50000);
      await abrir(page, `/app/orcamento?mes=${MES}&tipo=F`, 1280);
      await expect(banner).toHaveText(/^Lazer estourou em R\$\s300,00\. Revise o plano ou os lançamentos do mês\.$/);
      await expect(banner).toHaveClass(/mo-banner--erro/);
      await expect(conteudo(page).getByText("E mais 2 alertas.")).toBeVisible();
      await abrir(page, `/app/resumo?mes=${MES}`, 1280);
      await expect(banner).toHaveText(/^Lazer estourou em R\$\s300,00\.$/);

      await conta.gasto("Vestuário", 9990);
      await abrir(page, `/app/resumo?mes=${MES}`, 1280);
      await page.getByRole("button", { name: "Alertas, 4" }).click();
      const frases = await page.getByRole("dialog").getByRole("link").allTextContents();
      expect(frases.map((f) => f.replace(/\s/g, " ")).sort()).toEqual([
        "Alimentação passou de 80% do planejado.",
        "Lazer estourou em R$ 300,00.",
        "Moradia está no limite do planejado.",
        "Vestuário tem gasto sem valor planejado.",
      ]);
    });

    test("CA8: medidor do saldo em centavos e com o limite da conta", async ({ page }) => {
      const conta = await novaConta(page);
      await conta.plano("Salário", 820000);
      await conta.plano("Moradia", 100000);
      await conta.gasto("Moradia", 85000);
      const barra = page.locator(".mo-bloco-saldo .mo-medidor__barra");
      expect((await page.request.put("/api/v1/limites", { data: { globalPct: 90 } })).ok()).toBeTruthy();
      await abrir(page, `/app/resumo?mes=${MES}`, 1280);
      await expect(barra).toHaveAttribute("style", /--md-success/);
      await conta.gasto("Moradia", 15400, "11");
      await abrir(page, `/app/resumo?mes=${MES}`, 1280);
      await expect(page.locator(".mo-bloco-saldo")).toContainText("Usou 100% do planejado");
      await expect(barra).toHaveAttribute("style", /--md-error/);
    });

    test("CA9: o tipo só aparece com o nome repetido entre os alertas", async ({ page }) => {
      const conta = await novaConta(page);
      await conta.plano("Transporte F", 10000);
      await conta.plano("Transporte V", 90000);
      await conta.gasto("Transporte F", 10100);
      await conta.gasto("Transporte V", 100);
      await abrir(page, `/app/resumo?mes=${MES}`, 1280);
      await expect(page.locator(".mo-banner")).toHaveText(/^Transporte estourou em R\$\s1,00\.$/);
      await expect(page.getByRole("button", { name: "Alertas, 1" })).toBeVisible();

      await conta.gasto("Transporte V", 79900, "11");
      await abrir(page, `/app/resumo?mes=${MES}`, 1280);
      await expect(page.locator(".mo-banner")).toHaveText(/^Transporte \(Fixas\) estourou em R\$\s1,00\.$/);
      await page.getByRole("button", { name: "Alertas, 3" }).click();
      const frases = await page.getByRole("dialog").getByRole("link").allTextContents();
      expect(frases.map((f) => f.replace(/\s/g, " "))).toEqual([
        "As despesas do mês passaram de 80% do planejado.",
        "Transporte (Fixas) estourou em R$ 1,00.",
        "Transporte (Variáveis) passou de 80% do planejado.",
      ]);
    });

    test("CA11: coluna de valor em Lançamentos e nas prévias", async ({ page }) => {
      const conta = await novaConta(page);
      await conta.gasto("Lazer", 100);
      await conta.gasto("Moradia", 123456789);
      // O valor em reais, sem o "Editar" que vem depois dele (066, R3).
      const celulas = page.locator("tbody .mo-tabela__numero > span:first-child");
      for (const largura of [1280, 390]) {
        await abrir(page, `/app/lancamentos?mes=${MES}`, largura);
        await mesmaDireita(celulas, 2);
      }

      const apelido = `Cartão lote 2 ${Date.now()}`;
      const cartao = { apelido, diaFechamento: 2, diaVencimento: 10, instituicao: "Teste", ultimos4: "0620" };
      expect((await page.request.post("/api/v1/cartoes", { data: cartao })).ok()).toBeTruthy();
      await page.goto("/app/ajustes/importar-fatura");
      await page.getByLabel("Cartão destino *").selectOption({ label: apelido });
      await page.locator('input[type="file"]').setInputFiles({
        name: "fatura.pdf",
        mimeType: "application/pdf",
        buffer: pdfComLinhas([CABECALHO, "12/11/2026 LOJA UM 1,00", "13/11/2026 LOJA DOIS 12.345,67"]),
      });
      await expect(page.getByLabel("Valor da linha 1")).toBeVisible({ timeout: 30_000 });
      for (const largura of [390, 1280]) {
        await page.setViewportSize({ width: largura, height: 800 });
        await mesmaDireita(page.locator(".imp-tbl__numero"), 3);
      }

      await page.goto("/app/ajustes/importar-planilha");
      await page.locator('input[type="file"]').first().setInputFiles({
        name: "planilha.csv",
        mimeType: "text/csv",
        buffer: Buffer.from("Data;Descrição;Valor\n12/11/2026;Loja um;1,00\n13/11/2026;Loja dois;12.345,67\n", "utf8"),
      });
      await expect(page.getByText(/hash /)).toBeVisible({ timeout: 30_000 });
      await page.getByRole("button", { name: /prévia/i }).first().click();
      await expect(page.locator(".imp-tbl__numero").first()).toBeVisible({ timeout: 30_000 });
      for (const largura of [390, 1280]) {
        await page.setViewportSize({ width: largura, height: 800 });
        await mesmaDireita(page.locator(".imp-tbl__numero"), 3);
      }
    });

    test("CA12 e CA13: gráfico de semanas", async ({ page }) => {
      const conta = await novaConta(page);
      await conta.plano("Salário", 1);
      await conta.gasto("Moradia", 225000, "03");
      await conta.gasto("Lazer", 112500, "10");
      const cartao = page.getByRole("region", { name: "Gasto por semana" });
      const semana = (n: number) => cartao.getByRole("button", { name: new RegExp(`^Ver detalhes da semana ${n}, `) });

      await abrir(page, `/app/resumo?mes=${MES}`, 1280);
      await expect(cartao.getByText(/^Média diária: R\$\s112,50 em 30 dias$/)).toBeVisible();
      await expect(semana(1)).toContainText(/Sem 1 · R\$\s2\.250,00/);
      await expect(semana(3)).toContainText("Sem 3 · —");
      const trilho = await caixa(cartao.locator(".mo-semana__trilho").first());
      const [b1, b2] = [await caixa(cartao.locator(".mo-semana__barra").first()), await caixa(cartao.locator(".mo-semana__barra").nth(1))];
      expect(Math.abs(b1.height - trilho.height)).toBeLessThanOrEqual(1.5);
      expect(Math.abs(b2.height - b1.height / 2)).toBeLessThanOrEqual(1.5);
      expect(Math.abs(b1.y + b1.height - b2.y - b2.height)).toBeLessThanOrEqual(1);

      for (const [abrirPainel, n] of [
        [() => semana(1).click(), 1],
        [async () => { await semana(2).focus(); await page.keyboard.press("Enter"); }, 2],
        [async () => { await semana(3).focus(); await page.keyboard.press("Space"); }, 3],
      ] as const) {
        await abrirPainel();
        const painel = page.getByRole("dialog", { name: `Semana ${n}` });
        await expect(painel).toBeVisible();
        await painel.getByRole("button", { name: "Fechar" }).click();
        await expect(painel).toHaveCount(0);
        await expect(semana(n)).toBeFocused();
      }

      await page.waitForTimeout(200);
      await page.getByRole("button", { name: "Ocultar valores" }).click();
      await expect(cartao.getByText("Média diária: R$ ••••• em 30 dias")).toBeVisible();
      expect(await cartao.evaluate((el) => el.outerHTML)).not.toMatch(/\d,\d\d|—|sem gasto/);
      await page.getByRole("button", { name: "Mostrar valores" }).click();

      const meta = 1234567;
      for (const [dia, ja] of [["04", 225000], ["11", 112500], ["18", 0], ["25", 0], ["29", 0]] as const) await conta.gasto("Saúde", meta - ja, dia);
      for (const largura of [360, 390, 720, 960, 1280]) {
        await abrir(page, `/app/resumo?mes=${MES}`, largura);
        await expect(cartao.getByText(/12\.345,67/)).toHaveCount(5);
        // De 720 a 959 px, cinco colunas: "R$" e o número podem ir para linhas separadas, sem cortar.
        await cabe(cartao.locator(".mo-semana__valor"), largura === 720 || largura === 960);
        await semEstouro(page);
      }
    });

    test("CA14: mês sem gasto", async ({ page }) => {
      const conta = await novaConta(page);
      await conta.plano("Salário", 820000);
      await conta.plano("Moradia", 100000);
      const barras = page.locator(".mo-semana");
      await abrir(page, `/app/resumo?mes=${MES}`, 390);
      await expect(conteudo(page).getByText("Sem lançamentos neste mês. O gráfico aparece com o primeiro gasto.")).toBeVisible();
      await expect(barras).toHaveCount(0);
      await conta.gasto("Salário", 820000);
      await abrir(page, `/app/resumo?mes=${MES}`, 390);
      await expect(conteudo(page).getByText("Sem gastos neste mês. O gráfico aparece com o primeiro gasto.")).toBeVisible();
      await expect(barras).toHaveCount(0);
      await conta.gasto("Moradia", 5000);
      await abrir(page, `/app/resumo?mes=${MES}&tipo=R`, 1280);
      await expect(barras.locator(".mo-semana__valor")).toHaveText(["—", "—", "—", "—", "—"]);
      await expect(barras.locator(".mo-semana__barra")).toHaveCount(0);
    });
  });
}
