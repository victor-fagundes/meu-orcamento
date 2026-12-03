import { expect, test, type Locator, type Page } from "@playwright/test";

/** 063, PR 1: controles do design system nas telas. Cada teste cria a própria conta, com dados inventados. */
test.describe.configure({ mode: "default", timeout: 180_000 });

const TEMAS = ["light", "dark"] as const;
const conteudo = (page: Page) => page.locator("main#conteudo");
const hoje = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
const MES = hoje.slice(0, 7);

type Item = { id: string; nome: string };

async function novaConta(page: Page): Promise<Item[]> {
  const email = `lote3-${Date.now()}-${Math.random().toString(36).slice(2)}@test.local`;
  const cadastro = await page.request.post("/api/auth/sign-up/email", {
    headers: { origin: "http://localhost:3000" },
    data: { name: "Lote 3", email, password: "senha-de-teste" },
  });
  expect(cadastro.ok()).toBeTruthy();
  return ((await (await page.request.get("/api/v1/itens")).json()) as { itens: Item[] }).itens;
}

async function cartao(page: Page): Promise<string> {
  expect((await page.request.post("/api/v1/cartoes", {
    data: { apelido: "Cartão Lote 3", diaFechamento: 20, diaVencimento: 28, instituicao: "Teste", ultimos4: "0633" },
  })).ok()).toBeTruthy();
  const { cartoes } = (await (await page.request.get("/api/v1/cartoes")).json()) as { cartoes: { id: string }[] };
  const id = cartoes[0]?.id;
  if (!id) throw new Error("sem cartão");
  return id;
}

async function parcelado(page: Page, itens: Item[]): Promise<void> {
  const item = itens.find((i) => i.nome === "Supermercado");
  if (!item) throw new Error("sem item");
  const dados = { itemId: item.id, descricao: "Geladeira", valorCentavos: 300000, dataISO: `${MES}-01`, pagamento: await cartao(page), parcelas: 3 };
  expect((await page.request.post("/api/v1/lancamentos", { data: dados })).ok()).toBeTruthy();
}

async function abrir(page: Page, rota: string, largura: number) {
  await page.setViewportSize({ width: largura, height: 800 });
  // Fechar o painel volta uma página no histórico (051): espera essa navegação acabar.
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

for (const t of TEMAS) {
  test.describe(t === "light" ? "claro" : "escuro", () => {
    test.beforeEach(async ({ page }) => page.addInitScript((valor) => localStorage.setItem("mo-tema", valor), t));

    test("CA1: Corrigir e Excluir parcelamento com opção única", async ({ page }) => {
      await parcelado(page, await novaConta(page));
      for (const largura of [390, 1280]) {
        await abrir(page, "/app/lancamentos", largura);
        const linha = conteudo(page).getByRole("row").filter({ has: page.getByRole("button", { name: /Editar Geladeira/ }) }).first();
        await linha.click();
        const edicao = page.getByRole("dialog", { name: "Editar lançamento" });
        await edicao.locator("#excluir-lancamento").click();
        const excluir = page.getByRole("dialog", { name: "Excluir parcela?" });
        const grupo = excluir.getByRole("radiogroup", { name: "Alcance da exclusão" });
        await expect(grupo.getByRole("radio")).toHaveCount(3);
        for (const radio of await grupo.getByRole("radio").all()) await expect(radio).not.toBeChecked();
        await expect(excluir.getByRole("button", { name: "Excluir lançamento" })).toBeDisabled();
        const faixa = grupo.locator(".mo-opcao").first();
        expect((await caixa(faixa)).height).toBeGreaterThanOrEqual(56);
        await grupo.getByRole("radio").first().focus();
        await page.keyboard.press("ArrowDown");
        await expect(grupo.getByRole("radio", { name: "Esta e as próximas" })).toBeChecked();
        await expect(excluir.getByRole("button", { name: "Excluir lançamento" })).toBeEnabled();
        await semEstouro(page);
        await excluir.getByRole("button", { name: "Cancelar" }).click();
        await edicao.getByLabel("Valor (R$)").fill("900,00");
        await edicao.getByRole("button", { name: "Salvar" }).click();
        const corrigir = page.getByRole("dialog", { name: "Corrigir parcelamento" });
        const opcoes = corrigir.getByRole("radiogroup", { name: "Alcance da correção" }).getByRole("radio");
        await expect(opcoes).toHaveCount(2);
        for (const radio of await opcoes.all()) await expect(radio).not.toBeChecked();
        await expect(corrigir.getByRole("button", { name: "Salvar" })).toBeDisabled();
        await corrigir.getByRole("button", { name: "Cancelar" }).click();
        await edicao.getByRole("button", { name: "Cancelar" }).click();
      }
    });

    test("CA3: tipo do Orçamento em 4 colunas iguais de 48 px", async ({ page }) => {
      await novaConta(page);
      for (const largura of [390, 1280]) {
        await abrir(page, "/app/orcamento", largura);
        const opcoes = conteudo(page).getByRole("radiogroup", { name: "Tipo" }).locator(".mo-segmentado__opcao");
        await expect(opcoes).toHaveCount(4);
        const caixas = await Promise.all((await opcoes.all()).map(caixa));
        const larguras = caixas.map((c) => Math.round(c.width));
        expect(Math.max(...larguras) - Math.min(...larguras)).toBeLessThanOrEqual(1);
        for (const c of caixas) expect(Math.round(c.height)).toBeGreaterThanOrEqual(48);
        expect(new Set(caixas.map((c) => Math.round(c.y))).size).toBe(1);
        await semEstouro(page);
      }
    });

    test("CA3: filtros do Resumo com chip de filtro, mesmo resultado de antes", async ({ page }) => {
      const salario = (await novaConta(page)).find((i) => i.nome === "Salário");
      if (!salario) throw new Error("sem Salário");
      const plano = { itemId: salario.id, ano: Number(MES.slice(0, 4)), mesesCentavos: Array.from({ length: 12 }, () => 650000) };
      expect((await page.request.put("/api/v1/plano", { data: plano })).ok()).toBeTruthy();
      const receita = { itemId: salario.id, descricao: "Salário", valorCentavos: 650000, dataISO: `${MES}-01`, pagamento: "pix" };
      expect((await page.request.post("/api/v1/lancamentos", { data: receita })).ok()).toBeTruthy();
      await abrir(page, "/app/resumo", 1280);
      await page.getByRole("button", { name: "Filtros" }).click();
      const tipo = page.getByRole("group", { name: "Tipo" });
      await expect(tipo.getByRole("button", { name: "Todas", exact: true })).toHaveAttribute("aria-pressed", "true");
      expect(Math.round((await caixa(tipo.getByRole("button").first())).height)).toBeGreaterThanOrEqual(48);
      await tipo.getByRole("button", { name: "Receitas", exact: true }).click();
      await expect(page).toHaveURL(/tipo=R/);
      await expect(tipo.getByRole("button", { name: "Receitas", exact: true })).toHaveAttribute("aria-pressed", "true");
    });

    test("CA10: olho do Resumo e ícones das linhas de Ajustes com 20 px", async ({ page }) => {
      await novaConta(page);
      await abrir(page, "/app/resumo", 1280);
      const olho = page.getByRole("button", { name: "Ocultar valores" }).locator("svg");
      expect(Math.round((await caixa(olho)).width)).toBe(20);
      await abrir(page, "/app/ajustes", 1280);
      const icones = page.locator(".mo-ajustes__menu svg.mo-icone");
      expect(await icones.count()).toBeGreaterThan(0);
      for (const icone of await icones.all()) expect(Math.round((await caixa(icone)).width)).toBe(20);
    });

    test("CA4 e CA5: campos de 48 px, 16 px entre eles, rodapé logo abaixo e interruptor", async ({ page }) => {
      await novaConta(page);
      await cartao(page);
      for (const largura of [390, 1280]) {
        await abrir(page, "/app/lancamentos", largura);
        await page.locator("#registrar-lateral:visible, #registrar-flutuante:visible").click();
        const painel = page.getByRole("dialog", { name: "Registrar lançamento" });
        // Valor e Data dividem uma linha (045, GAP-046): a linha conta como um bloco.
        const campos = painel.locator(".mo-formulario__campos > :is(.mo-campo, .mo-select, .mo-linha-campos)");
        // Mede de uma vez, no navegador, e repete até a folha parar de subir.
        await expect(async () => {
          const caixas = await campos.evaluateAll((els) => els.map((el) => el.getBoundingClientRect()).map((c) => ({ y: c.y, height: c.height })));
          expect(caixas.length).toBeGreaterThanOrEqual(3);
          for (let i = 1; i < caixas.length; i += 1) {
            const anterior = caixas[i - 1];
            const atual = caixas[i];
            if (anterior && atual) expect(Math.round(atual.y - (anterior.y + anterior.height))).toBe(16);
          }
        }).toPass({ timeout: 10_000 });
        for (const entrada of await painel.locator(".mo-campo__entrada, .mo-select__entrada").all()) {
          expect(Math.round((await caixa(entrada)).height)).toBe(48);
        }
        const corpo = await caixa(painel.locator(".mo-formulario__corpo"));
        const acoes = await caixa(painel.locator(".mo-formulario__acoes"));
        expect(Math.round(acoes.y - (corpo.y + corpo.height))).toBeLessThanOrEqual(16);

        await painel.getByLabel("Pagamento").selectOption({ label: "Crédito" });
        const interruptor = painel.getByRole("switch", { name: "Parcelar" });
        const bolinha = interruptor.locator(".mo-switch__bolinha");
        const antes = (await caixa(bolinha)).x;
        await interruptor.click();
        await expect(interruptor).toHaveAttribute("aria-checked", "true");
        await expect.poll(async () => (await caixa(bolinha)).x).toBeGreaterThan(antes + 10);
        expect(Math.round((await caixa(interruptor)).height)).toBeGreaterThanOrEqual(48);

        await painel.getByLabel("Parcelas").fill("12");
        await painel.getByLabel("Valor (R$)").fill("1200,00");
        await page.setViewportSize({ width: largura, height: 600 });
        const salvar = painel.getByRole("button", { name: "Salvar" });
        await expect(salvar).toBeInViewport();
        await painel.getByRole("button", { name: "Cancelar" }).click();
      }
    });

    test("CA7: valor com ponto de milhar ao sair e gravado em centavos", async ({ page }) => {
      const itens = await novaConta(page);
      await abrir(page, "/app/lancamentos", 1280);
      for (const [digitado, centavos, descricao] of [["1800", 180000, "Sofá"], ["1.800,50", 180050, "Mesa"]] as const) {
        await page.locator("#registrar-lateral:visible, #registrar-flutuante:visible").click();
        const painel = page.getByRole("dialog", { name: "Registrar lançamento" });
        await painel.getByLabel("Item").selectOption({ label: "Supermercado · Alimentação" });
        const valor = painel.getByLabel("Valor (R$)");
        await valor.fill(digitado);
        await painel.getByLabel("Descrição").fill(descricao);
        await expect(valor).toHaveValue(digitado === "1800" ? "1.800,00" : "1.800,50");
        await painel.getByLabel("Data").fill(`${MES}-02`);
        await painel.getByLabel("Pagamento").selectOption({ label: "Débito" });
        await painel.getByRole("button", { name: "Salvar" }).click();
        await expect(painel).toHaveCount(0);
        const { lancamentos } = (await (await page.request.get(`/api/v1/lancamentos?competencia=${MES}`)).json()) as {
          lancamentos: { descricao: string; valorCentavos: number }[];
        };
        expect(lancamentos.find((l) => l.descricao === descricao)?.valorCentavos).toBe(centavos);
      }
      expect(itens.length).toBeGreaterThan(0);

      const busca = conteudo(page).getByRole("searchbox", { name: "Buscar por descrição" });
      await expect(conteudo(page).getByRole("button", { name: "Limpar" })).toHaveCount(0);
      await busca.fill("Sofá");
      await conteudo(page).getByRole("button", { name: "Limpar" }).click();
      await expect(busca).toHaveValue("");
      await expect(busca).toBeFocused();
    });
  });
}
