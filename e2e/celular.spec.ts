import { expect, test, type Locator, type Page } from "@playwright/test";
import { apagarLancamentos, desativarCartao } from "./apoio/dados";
import { temaNoTeste } from "./apoio/tema";

/** 051: celular utilizável. Todo botão recebe toque de verdade: se algo o cobre, o teste falha. */

test.describe.configure({ mode: "default", timeout: 150_000 });

const MES = "2026-11";
const LONGO = "Nome de quarenta caracteres para o teste";
const cartoes: string[] = [];
const criados: string[] = [];
const MESES = ["2026-10", "2026-11", "2026-12", "2027-01"];

test.beforeEach(async ({ page }) => {
  await page.goto("/login");
  await page.locator('input[name="email"]').fill("demo@local.test");
  await page.locator('input[name="password"]').fill("demo1234");
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL("**/app/**");
});

test.afterEach(async ({ page }) => {
  for (const descricao of criados.splice(0)) for (const mes of MESES) await apagarLancamentos(page, mes, descricao);
  for (const apelido of cartoes.splice(0)) await desativarCartao(page, apelido);
});

/** O passo do histórico sai logo depois de fechar; a página seguinte espera por ele. */
async function ir(page: Page, endereco: string) {
  await page.waitForTimeout(150);
  await page.goto(endereco);
}

type Linha = { id: string; descricao: string; valorCentavos: number; parcelaN: number | null };

const conteudo = (page: Page) => page.locator("main#conteudo");
const linha = (page: Page, descricao: string) => conteudo(page).getByRole("row").filter({ has: page.getByRole("button", { name: `Editar ${descricao}` }) });
const dialogo = (page: Page, nome: string | RegExp) => page.getByRole("dialog", { name: nome });
const botao = (alvo: Locator | Page, nome: string | RegExp) => alvo.getByRole("button", { name: nome, exact: typeof nome === "string" });
const unico = (texto: string) => `${texto} ${Date.now()}`;

async function escurecer(page: Page, tema: "light" | "dark") {
  await temaNoTeste(page, tema);
}

async function doMes(page: Page, mes: string, descricao: string): Promise<Linha[]> {
  const resposta = await page.request.get(`/api/v1/lancamentos?competencia=${mes}`);
  return ((await resposta.json()) as { lancamentos: Linha[] }).lancamentos.filter((l) => l.descricao === descricao);
}

async function itemSupermercado(page: Page): Promise<string> {
  const { itens } = (await (await page.request.get("/api/v1/itens")).json()) as { itens: { id: string; nome: string }[] };
  const item = itens.find((i) => i.nome === "Supermercado");
  if (!item) throw new Error("sem Supermercado");
  return item.id;
}

async function lancar(page: Page, descricao = unico("Celular")): Promise<string> {
  const resposta = await page.request.post("/api/v1/lancamentos", {
    data: { itemId: await itemSupermercado(page), descricao, valorCentavos: 5000, dataISO: "2026-11-12", pagamento: "pix" },
  });
  expect(resposta.ok()).toBeTruthy();
  criados.push(descricao);
  return descricao;
}

async function criarCartao(page: Page): Promise<{ id: string; apelido: string }> {
  const apelido = unico("Cartão 051");
  expect((await page.request.post("/api/v1/cartoes", { data: { apelido, diaFechamento: 20, diaVencimento: 28, instituicao: "Teste", ultimos4: "0510" } })).ok()).toBeTruthy();
  cartoes.push(apelido);
  const lista = (await (await page.request.get("/api/v1/cartoes")).json()) as { cartoes: { id: string; apelido: string }[] };
  const cartao = lista.cartoes.find((c) => c.apelido === apelido);
  if (!cartao) throw new Error("cartão não criado");
  return cartao;
}

async function parcelar(page: Page): Promise<{ descricao: string; apelido: string }> {
  const { id, apelido } = await criarCartao(page);
  const descricao = unico("Parcelado");
  const resposta = await page.request.post("/api/v1/lancamentos", {
    data: { itemId: await itemSupermercado(page), descricao, valorCentavos: 30000, dataISO: "2026-11-10", pagamento: id, parcelas: 3 },
  });
  expect(resposta.ok()).toBeTruthy();
  criados.push(descricao);
  return { descricao, apelido };
}

async function irLancamentos(page: Page, mes = MES) {
  await ir(page, `/app/lancamentos?mes=${mes}`);
  await expect(page.locator("#registrar-lateral:visible, #registrar-flutuante:visible")).toBeVisible();
}

async function preencherRegistro(page: Page, descricao: string, valor = "186,40"): Promise<Locator> {
  await page.locator("#registrar-lateral:visible, #registrar-flutuante:visible").click();
  const p = dialogo(page, "Registrar lançamento");
  await p.getByLabel("Item").selectOption({ label: "Supermercado · Alimentação" });
  await p.getByLabel("Valor (R$)").fill(valor);
  await p.getByLabel("Data").fill("2026-11-12");
  await p.getByLabel("Descrição").fill(descricao);
  return p;
}

/** O ponto do meio do alvo é dele: nada por cima. */
async function porCima(alvo: Locator): Promise<boolean> {
  return alvo.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    if (y < 0 || y > window.innerHeight) return false;
    const topo = document.elementFromPoint(x, y);
    return topo !== null && (el === topo || el.contains(topo));
  });
}

const caixa = async (alvo: Locator) => {
  const c = await alvo.boundingBox();
  if (!c) throw new Error("sem caixa");
  return c;
};

const foto = (page: Page, nome: string) => page.screenshot({ path: `tests/visual/out/051-${nome}.png`, animations: "disabled", style: "nextjs-portal { display: none }" });

for (const width of [390, 719]) {
  for (const tema of ["light", "dark"] as const) {
    test.describe(`${width} px, ${tema === "light" ? "claro" : "escuro"}`, () => {
      test.use({ viewport: { width, height: 844 } });
      test.beforeEach(async ({ page }) => escurecer(page, tema));
      const s = `${width}-${tema === "light" ? "claro" : "escuro"}`;

      test("CA1: Lançamentos, registrar e editar", async ({ page }) => {
        const descricao = unico("Registrar 051");
        criados.push(descricao);
        await irLancamentos(page);
        let p = await preencherRegistro(page, descricao);
        await botao(p, "Cancelar").click();
        await expect(p).toHaveCount(0);
        expect(await doMes(page, MES, descricao)).toEqual([]);
        p = await preencherRegistro(page, descricao);
        if (tema === "light") await foto(page, `ca1-registrar-${s}`);
        await botao(p, "Salvar").click();
        await expect(p).toHaveCount(0);
        expect(await doMes(page, MES, descricao)).toMatchObject([{ valorCentavos: 18640 }]);

        await linha(page, descricao).click();
        p = dialogo(page, "Editar lançamento");
        await p.getByLabel("Valor (R$)").fill("40,00");
        await botao(p, "Cancelar").click();
        await expect(p).toHaveCount(0);
        expect(await doMes(page, MES, descricao)).toMatchObject([{ valorCentavos: 18640 }]);
        await linha(page, descricao).click();
        await p.getByLabel("Valor (R$)").fill("40,00");
        await botao(p, "Salvar").click();
        await expect(p).toHaveCount(0);
        expect(await doMes(page, MES, descricao)).toMatchObject([{ valorCentavos: 4000 }]);
      });

      test("CA1: Orçamento, plano e novo item", async ({ page }) => {
        const plano = async () => {
          const r = await page.request.get(`/api/v1/plano?competencia=${MES}`);
          const { itens } = (await r.json()) as { itens: { id: string; nome: string; planoCentavos: number[] }[] };
          return itens.find((i) => i.nome === "Supermercado")!;
        };
        const antes = await plano();
        await ir(page, `/app/orcamento?mes=${MES}&tipo=V&aberta=Alimenta%C3%A7%C3%A3o`);
        const abrir = () => conteudo(page).getByRole("button", { name: /^Supermercado/ }).first().click();
        await abrir();
        const p = dialogo(page, "Supermercado");
        await p.getByLabel("Valor do mês").fill("1.234,56");
        await botao(p, "Cancelar").click();
        await expect(p).toHaveCount(0);
        expect((await plano()).planoCentavos).toEqual(antes.planoCentavos);
        await abrir();
        await p.getByLabel("Valor do mês").fill("1.234,56");
        if (tema === "light") await foto(page, `ca1-plano-${s}`);
        await botao(p, "Salvar plano").click();
        await expect(p).toHaveCount(0);
        expect((await plano()).planoCentavos[10]).toBe(123456);
        await page.request.put("/api/v1/plano", { data: { itemId: antes.id, ano: 2026, mesesCentavos: antes.planoCentavos } });

        const nome = unico("Item 051");
        const novo = dialogo(page, "Novo item");
        const abrirNovo = () => page.getByRole("button", { name: /^Novo item em/ }).click();
        await abrirNovo();
        await novo.getByLabel("Nome").fill(nome);
        await novo.getByLabel("Categoria").fill("Alimentação");
        await botao(novo, "Cancelar").click();
        await expect(novo).toHaveCount(0);
        await expect(conteudo(page).getByText(nome)).toHaveCount(0);
        await abrirNovo();
        await novo.getByLabel("Nome").fill(nome);
        await novo.getByLabel("Categoria").fill("Alimentação");
        if (tema === "light") await foto(page, `ca1-novo-item-${s}`);
        await botao(novo, "Salvar").click();
        await expect(novo).toHaveCount(0);
        await expect(conteudo(page).getByRole("button", { name: `Arquivar ${nome}` })).toBeVisible();
        // CA2: Arquivar item fica acima da barra.
        await botao(page, `Arquivar ${nome}`).click();
        const arquivar = dialogo(page, `Arquivar ${nome}?`);
        expect(await porCima(botao(arquivar, "Arquivar"))).toBe(true);
        if (tema === "light") await foto(page, `ca2-arquivar-${s}`);
        await botao(arquivar, "Arquivar").click();
        await expect(arquivar).toHaveCount(0);
        await expect(conteudo(page).getByRole("button", { name: `Arquivar ${nome}` })).toHaveCount(0);
      });

      test("CA1: Ajustes, categorias e cartões", async ({ page }) => {
        const nome = `Cat ${Date.now()}`;
        await ir(page, "/app/ajustes/categorias?tipo=V");
        const abrirTipo = async () => {
          const tipo = page.getByRole("button", { name: "Despesas variáveis" });
          if ((await tipo.getAttribute("aria-expanded")) !== "true") await tipo.click();
        };
        const nova = dialogo(page, "Nova categoria");
        await page.getByRole("button", { name: "+ Nova categoria" }).click();
        await nova.getByLabel("Nome").fill(nome);
        await botao(nova, "Cancelar").click();
        await expect(nova).toHaveCount(0);
        await abrirTipo();
        await expect(page.getByText(nome)).toHaveCount(0);
        await page.getByRole("button", { name: "+ Nova categoria" }).click();
        await nova.getByLabel("Nome").fill(nome);
        await botao(nova, "Salvar").click();
        await expect(nova).toHaveCount(0);
        await abrirTipo();
        const item = (n: string) => page.locator(".mo-ajustes__linha").filter({ hasText: n });
        await expect(item(nome)).toBeVisible();
        const renomear = dialogo(page, "Renomear");
        await botao(item(nome), "Renomear").click();
        await renomear.getByLabel("Nome").fill(`${nome} B`);
        await botao(renomear, "Cancelar").click();
        await expect(renomear).toHaveCount(0);
        await expect(item(`${nome} B`)).toHaveCount(0);
        await botao(item(nome), "Renomear").click();
        await renomear.getByLabel("Nome").fill(`${nome} B`);
        await botao(renomear, "Salvar").click();
        await expect(renomear).toHaveCount(0);
        await expect(item(`${nome} B`)).toBeVisible();
        await botao(item(`${nome} B`), "Arquivar").click();
        await botao(dialogo(page, /^Arquivar Cat/), "Arquivar").click();
        await expect(item(`${nome} B`)).toHaveCount(0);

        const apelido = unico("Cartão");
        cartoes.push(apelido, `${apelido} B`);
        await ir(page, "/app/ajustes/cartoes");
        const novo = dialogo(page, "Adicionar cartão");
        await page.getByRole("button", { name: "Adicionar cartão" }).click();
        await novo.getByLabel("Apelido").fill(apelido);
        await botao(novo, "Cancelar").click();
        await expect(novo).toHaveCount(0);
        await expect(item(apelido)).toHaveCount(0);
        await page.getByRole("button", { name: "Adicionar cartão" }).click();
        await novo.getByLabel("Apelido").fill(apelido);
        await novo.getByLabel("Dia de fechamento").fill("20");
        if (tema === "light") await foto(page, `ca1-cartao-${s}`);
        await botao(novo, "Salvar").click();
        await expect(novo).toHaveCount(0);
        const editar = dialogo(page, "Editar cartão");
        await botao(item(apelido), "Editar").click();
        await editar.getByLabel("Apelido").fill(`${apelido} B`);
        await botao(editar, "Cancelar").click();
        await expect(item(`${apelido} B`)).toHaveCount(0);
        await botao(item(apelido), "Editar").click();
        await editar.getByLabel("Apelido").fill(`${apelido} B`);
        await botao(editar, "Salvar").click();
        await expect(item(`${apelido} B`)).toBeVisible();
        // CA2: Desativar cartão fica acima da barra.
        await botao(item(`${apelido} B`), "Desativar").click();
        const desativar = dialogo(page, /^Desativar/);
        expect(await porCima(botao(desativar, "Desativar"))).toBe(true);
        await botao(desativar, "Desativar").click();
        await expect(item(`${apelido} B`)).toHaveCount(0);
      });

      test("CA2: diálogos e painéis acima da barra", async ({ page }) => {
        const descricao = await lancar(page);
        await irLancamentos(page);
        await linha(page, descricao).click();
        const editar = dialogo(page, "Editar lançamento");
        await botao(editar, "Excluir lançamento").click();
        const excluir = dialogo(page, "Excluir lançamento?");
        await expect(editar).toBeVisible();
        expect(await porCima(botao(excluir, "Excluir lançamento"))).toBe(true);
        expect(await porCima(botao(editar, "Salvar"))).toBe(false);
        if (tema === "light") await foto(page, `ca2-excluir-${s}`);
        await botao(excluir, "Cancelar").click();
        await botao(editar, "Cancelar").click();

        await ir(page, "/app/ajustes");
        await page.getByRole("navigation", { name: "Ajustes" }).getByRole("button", { name: "Sair da conta" }).click();
        const sair = dialogo(page, /Sair/);
        expect(await porCima(sair.getByRole("button").last())).toBe(true);
        await botao(sair, "Cancelar").click();
        await expect(sair).toHaveCount(0);

        await ir(page, `/app/resumo?mes=${MES}`);
        await page.getByRole("button", { name: /^Alertas/ }).click();
        const alertas = dialogo(page, "Alertas");
        const barra = await caixa(page.locator(".mo-nav"));
        expect(await alertas.evaluate((el, y) => el.contains(document.elementFromPoint(window.innerWidth - 20, y)), barra.y + barra.height / 2)).toBe(true);
        if (tema === "light") await foto(page, `ca2-alertas-${s}`);
        await botao(alertas, "Fechar").click();
        const semana = page.getByRole("button", { name: /detalhes/i }).first();
        await semana.click();
        const painelSemana = page.getByRole("dialog");
        expect(await porCima(botao(painelSemana, "Fechar"))).toBe(true);
        expect(await painelSemana.evaluate((el, y) => el.contains(document.elementFromPoint(window.innerWidth - 20, y)), barra.y + barra.height / 2)).toBe(true);
        await botao(painelSemana, "Fechar").click();
        await expect(painelSemana).toHaveCount(0);
      });

      test("CA3: folha com topo, puxador, altura e rodapé", async ({ page }) => {
        const { apelido } = await criarCartao(page);
        await irLancamentos(page);
        const p = await preencherRegistro(page, "Doze", "1200,00");
        await p.getByLabel("Pagamento").selectOption({ label: "Crédito" });
        await p.getByLabel("Cartão").selectOption({ label: apelido });
        await p.getByRole("switch", { name: "Parcelar" }).click();
        await p.getByLabel("Parcelas").fill("12");
        await expect(p.getByText("Prévia: 12 parcelas de R$ 100,00")).toBeVisible();

        const folha = await caixa(p);
        expect(Math.round(folha.x)).toBe(0);
        expect(Math.round(folha.width)).toBe(width);
        expect(Math.round(folha.y + folha.height)).toBe(844);
        expect(folha.height).toBeLessThanOrEqual(844 * 0.9 + 1);
        expect(await p.evaluate((el) => getComputedStyle(el).borderTopLeftRadius)).toBe("28px");
        await expect(p.locator(".mo-formulario__puxador")).toBeVisible();
        const salvar = await caixa(botao(p, "Salvar"));
        const cancelar = await caixa(botao(p, "Cancelar"));
        expect([Math.round(salvar.width), Math.round(cancelar.width)]).toEqual([width - 32, width - 32]);
        const corpo = p.locator(".mo-formulario__corpo:not([hidden])");
        expect(await corpo.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
        await expect.poll(() => porCima(botao(p, "Salvar"))).toBe(true);
        if (tema === "light") await foto(page, `ca3-folha-${s}`);

        await page.setViewportSize({ width, height: 500 });
        await expect.poll(() => porCima(botao(p, "Salvar"))).toBe(true);
        expect((await caixa(p)).height).toBeLessThanOrEqual(451);
        await p.getByLabel("Parcelas").fill("61");
        await botao(p, "Salvar").click();
        const erroCampo = p.getByRole("alert").filter({ hasText: "Parcelas devem ser entre 1 e 60." });
        await erroCampo.scrollIntoViewIfNeeded();
        expect(await porCima(erroCampo)).toBe(true);
        if (tema === "light") await foto(page, `ca3-teclado-${s}`);
        await p.getByLabel("Parcelas").fill("12");
        for (const nome of cartoes.splice(0)) await desativarCartao(page, nome);
        await botao(p, "Salvar").click();
        const falha = p.getByRole("alert").filter({ hasText: "Não foi possível salvar. Os campos continuam preenchidos." });
        await falha.scrollIntoViewIfNeeded();
        expect(await porCima(falha)).toBe(true);
        await expect(p.getByLabel("Parcelas")).toHaveValue("12");
      });

      test("CA5: Corrigir parcelamento dentro da folha", async ({ page }) => {
        const { descricao } = await parcelar(page);
        await irLancamentos(page);
        await linha(page, descricao).click();
        const editar = dialogo(page, "Editar lançamento");
        const corrigir = dialogo(page, "Corrigir parcelamento");
        await editar.getByLabel("Valor (R$)").fill("120,00");
        const abrir = async () => {
          await botao(editar, "Salvar").click();
          await expect(corrigir).toBeVisible();
        };
        for (const sair of ["Cancelar", "Esc", "fora", "voltar"]) {
          await abrir();
          await expect(corrigir).toContainText(`${descricao} · parcela 1 de 3. Escolha o alcance da correção.`);
          for (const opcao of ["Só esta parcela", "Esta e as próximas"]) await expect(corrigir.getByLabel(opcao)).not.toBeChecked();
          await expect(botao(corrigir, "Salvar")).toBeDisabled();
          await expect(page.getByRole("dialog")).toHaveCount(1);
          if (sair === "Cancelar" && tema === "light") await foto(page, `ca5-corrigir-${s}`);
          if (sair === "Cancelar") await botao(corrigir, "Cancelar").click();
          if (sair === "Esc") await page.keyboard.press("Escape");
          if (sair === "fora") await page.mouse.click(width / 2, 5);
          if (sair === "voltar") await page.goBack();
          await expect(editar).toBeVisible();
          await expect(editar.getByLabel("Valor (R$)")).toHaveValue("120,00");
          await expect(page).toHaveURL(/lancamentos\?mes=2026-11/);
        }
        expect(await doMes(page, MES, descricao)).toMatchObject([{ valorCentavos: 10000 }]);

        // Falha forçada: o grupo some do banco com a pergunta aberta. Ela fica, com a escolha.
        await abrir();
        await corrigir.getByText("Esta e as próximas").click();
        await apagarLancamentos(page, MES, descricao);
        await botao(corrigir, "Salvar").click();
        await expect(corrigir.getByRole("alert")).toHaveText("Não foi possível salvar. Os campos continuam preenchidos.");
        await expect(corrigir.getByLabel("Esta e as próximas")).toBeChecked();
      });

      test("CA1: Corrigir parcelamento grava o alcance", async ({ page }) => {
        const { descricao } = await parcelar(page);
        await irLancamentos(page);
        await linha(page, descricao).click();
        await dialogo(page, "Editar lançamento").getByLabel("Valor (R$)").fill("120,00");
        await botao(dialogo(page, "Editar lançamento"), "Salvar").click();
        const corrigir = dialogo(page, "Corrigir parcelamento");
        await corrigir.getByText("Esta e as próximas").click();
        await botao(corrigir, "Salvar").click();
        await expect(page.getByRole("dialog")).toHaveCount(0);
        await expect(page.getByText("Lançamento salvo.")).toBeVisible();
        for (const mes of ["2026-11", "2026-12", "2027-01"]) expect(await doMes(page, mes, descricao)).toMatchObject([{ valorCentavos: 12000 }]);
      });

      test("CA6: aviso fixo com Desfazer", async ({ page }) => {
        const descricao = await lancar(page);
        await irLancamentos(page);
        await excluir(page, descricao);
        const aviso = page.locator(".mo-snackbar");
        await expect(aviso).toContainText("Lançamento excluído.");
        const c = await caixa(aviso);
        const barra = await caixa(page.locator(".mo-nav"));
        // Acima do botão flutuante: 16 + 48 + 16 px da barra (067, R7).
        expect(Math.round(barra.y - (c.y + c.height))).toBe(80);
        expect(await porCima(botao(aviso, "Desfazer"))).toBe(true);
        if (tema === "light") await foto(page, `ca6-aviso-${s}`);

        // Com formulário aberto, Salvar e Cancelar ficam acima do aviso.
        await page.locator("#registrar-lateral:visible, #registrar-flutuante:visible").click();
        const p = dialogo(page, "Registrar lançamento");
        await expect.poll(() => porCima(botao(p, "Salvar"))).toBe(true);
        await expect.poll(() => porCima(botao(p, "Cancelar"))).toBe(true);
        await botao(p, "Cancelar").click();
        await botao(aviso, "Desfazer").click();
        await expect(linha(page, descricao)).toBeVisible();
        expect(await doMes(page, MES, descricao)).toHaveLength(1);
      });
    });
  }
}

async function excluir(page: Page, descricao: string) {
  await linha(page, descricao).click();
  await botao(dialogo(page, "Editar lançamento"), "Excluir lançamento").click();
  const pergunta = dialogo(page, "Excluir lançamento?");
  await botao(pergunta, "Excluir lançamento").click();
  await expect(pergunta).toHaveCount(0);
}

test("CA6: 24 px no computador, 10 s de Desfazer e 5 s de salvo", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const apagado = await lancar(page);
  const salvo = unico("Salvo 051");
  criados.push(salvo);
  await irLancamentos(page);
  await excluir(page, apagado);
  const inicio = Date.now();
  const aviso = page.locator(".mo-snackbar");
  await expect(aviso).toContainText("Lançamento excluído.");
  const c = await caixa(aviso);
  expect([Math.round(c.x), Math.round(800 - (c.y + c.height))]).toEqual([24, 24]);
  expect(await porCima(botao(aviso, "Desfazer"))).toBe(true);
  await foto(page, "ca6-aviso-1280-claro");
  // Salvar outro em menos de 10 s: o Desfazer continua.
  const p = await preencherRegistro(page, salvo);
  await botao(p, "Salvar").click();
  await expect(p).toHaveCount(0);
  await expect(aviso).toContainText("Lançamento excluído.");
  await page.waitForTimeout(Math.max(0, 9000 - (Date.now() - inicio)));
  await expect(botao(aviso, "Desfazer")).toBeVisible();
  await expect(aviso).toHaveCount(0, { timeout: 3000 });

  const outro = unico("Salvo 051 B");
  criados.push(outro);
  const q = await preencherRegistro(page, outro);
  await botao(q, "Salvar").click();
  await expect(aviso).toContainText("Lançamento salvo.");
  const salvoEm = Date.now();
  await page.waitForTimeout(3500);
  await expect(aviso).toBeVisible();
  await expect(aviso).toHaveCount(0, { timeout: 3000 });
  expect(Date.now() - salvoEm).toBeLessThan(7000);
});

for (const width of [720, 1280]) {
  test(`CA4: painel de 460 px em ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const { descricao } = await parcelar(page);
    const fechar = (p: Locator) => botao(p, "Cancelar").click();
    const conferir = async (nome: string | RegExp, arquivo: string) => {
      const p = dialogo(page, nome);
      const c = await caixa(p);
      expect([Math.round(c.width), Math.round(c.x + c.width), Math.round(c.y), Math.round(c.height)]).toEqual([460, width, 0, 800]);
      await expect(p.locator(".mo-formulario__puxador")).toBeHidden();
      const primario = await caixa(p.locator(".mo-formulario__acoes .mo-botao--primario"));
      const cancelar = await caixa(botao(p, "Cancelar"));
      expect(Math.round(primario.x + primario.width)).toBe(width - 24);
      expect(Math.round(primario.y)).toBe(Math.round(cancelar.y));
      expect(cancelar.x).toBeLessThan(primario.x);
      // R1: o fundo cobre a lateral.
      expect(await page.evaluate(() => document.elementFromPoint(100, 400)?.className)).toBe("mo-formulario-fundo");
      await foto(page, `ca4-${arquivo}-${width}-claro`);
      return p;
    };
    await irLancamentos(page);
    await page.locator("#registrar-lateral:visible, #registrar-flutuante:visible").click();
    await fechar(await conferir("Registrar lançamento", "registrar"));
    await linha(page, descricao).click();
    await botao(await conferir("Editar lançamento", "editar"), "Salvar").click();
    await fechar(await conferir("Corrigir parcelamento", "corrigir"));
    const editar = dialogo(page, "Editar lançamento");
    await botao(editar, "Excluir lançamento").click();
    const excluirDialogo = dialogo(page, "Excluir parcela?");
    expect(await porCima(botao(excluirDialogo, "Cancelar"))).toBe(true);
    expect(await porCima(botao(editar, "Salvar"))).toBe(false);
    await foto(page, `ca2-excluir-${width}-claro`);

    await ir(page, `/app/orcamento?mes=${MES}&tipo=V&aberta=Alimenta%C3%A7%C3%A3o`);
    await conteudo(page).getByRole("button", { name: /^Supermercado/ }).first().click();
    await fechar(await conferir("Supermercado", "plano"));
    await page.getByRole("button", { name: /^Novo item em/ }).click();
    await fechar(await conferir("Novo item", "novo-item"));

    await ir(page, "/app/ajustes/categorias?tipo=V");
    await page.getByRole("button", { name: "+ Nova categoria" }).click();
    await fechar(await conferir("Nova categoria", "nova-categoria"));
    const tipo = page.getByRole("button", { name: "Despesas variáveis" });
    if ((await tipo.getAttribute("aria-expanded")) !== "true") await tipo.click();
    await botao(page, "Renomear").first().click();
    await fechar(await conferir("Renomear", "renomear"));
    await ir(page, "/app/ajustes/cartoes");
    await page.getByRole("button", { name: "Adicionar cartão" }).click();
    await fechar(await conferir("Adicionar cartão", "cartao"));
    await page.locator(".mo-ajustes__linha").getByRole("button", { name: "Editar" }).first().click();
    await fechar(await conferir("Editar cartão", "editar-cartao"));
  });
}

const PAGINAS = ["resumo", "orcamento?tipo=F", "orcamento?tipo=V", `lancamentos?mes=${MES}`, "ano", "ajustes", "ajustes/conta", "ajustes/categorias", "ajustes/categorias?aba=arquivados", "ajustes/cartoes", "ajustes/limites", "ajustes/importar-planilha", "ajustes/importar-fatura", "ajustes/exportar", "ajustes/exemplo", "ajustes/excluir"];

for (const width of [360, 390]) {
  test(`CA7: nada passa da tela em ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await lancar(page, LONGO);
    for (const caminho of PAGINAS) {
      await ir(page, `/app/${caminho}`);
      await page.waitForTimeout(300);
      const largura = await page.evaluate(() => document.documentElement.scrollWidth);
      expect.soft(largura, caminho).toBe(width);
    }
    const barra = page.locator(".mo-nav");
    expect((await caixa(barra)).height).toBe(76);
    for (const rotulo of ["Resumo", "Orçamento", "Lançamentos", "Ano", "Ajustes"]) {
      const texto = barra.getByText(rotulo, { exact: true });
      const c = await caixa(texto);
      expect(c.x).toBeGreaterThanOrEqual(0);
      expect(c.x + c.width).toBeLessThanOrEqual(width);
      expect(await texto.evaluate((el) => el.scrollWidth <= el.clientWidth || getComputedStyle(el).display === "inline")).toBe(true);
    }
    await irLancamentos(page);
    // O ícone desenha em 24 px: a pílula em volta não toma o espaço dele.
    for (const icone of await barra.locator(".mo-nav__item .mo-nav__icone").all()) {
      const desenho = await icone.evaluate((el) => {
        const estilo = getComputedStyle(el);
        return el.getBoundingClientRect().width - parseFloat(estilo.paddingLeft) - parseFloat(estilo.paddingRight);
      });
      expect(Math.round(desenho)).toBe(24);
    }
    const ativa = barra.locator('[aria-current="page"]');
    expect(await ativa.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
    expect(await ativa.locator(".mo-nav__icone").evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe("rgba(0, 0, 0, 0)");
    const rola = await conteudo(page).locator("table").evaluate((t) => {
      let el: HTMLElement | null = t.parentElement;
      while (el && el.tagName !== "MAIN") {
        if (el.scrollWidth > el.clientWidth && /auto|scroll/.test(getComputedStyle(el).overflowX)) return true;
        el = el.parentElement;
      }
      return t.scrollWidth <= window.innerWidth;
    });
    expect(rola).toBe(true);
    await foto(page, `ca7-lancamentos-${width}-claro`);
    await ir(page, "/app/resumo");
    await foto(page, `ca7-resumo-${width}-claro`);
  });
}

test.describe("CA9 em 390 px", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("fechar de quatro formas devolve o foco e não grava", async ({ page }) => {
    const descricao = await lancar(page);
    await irLancamentos(page);
    const p = dialogo(page, "Registrar lançamento");
    for (const sair of ["Cancelar", "fora", "voltar", "Esc"]) {
      await page.locator("#registrar-lateral:visible, #registrar-flutuante:visible").click();
      await expect(p.getByLabel("Item")).toBeFocused();
      await p.getByLabel("Descrição").fill("não grava");
      if (sair === "Cancelar") await botao(p, "Cancelar").click();
      if (sair === "fora") await page.mouse.click(195, 10);
      if (sair === "voltar") await page.goBack();
      if (sair === "Esc") await page.keyboard.press("Escape");
      await expect(p).toHaveCount(0);
      await expect(page.locator("#registrar-lateral:visible, #registrar-flutuante:visible")).toBeFocused();
      await expect(page).toHaveURL(/lancamentos\?mes=2026-11/);
    }
    expect(await doMes(page, MES, "não grava")).toEqual([]);

    // Tab não sai do formulário.
    await page.locator("#registrar-lateral:visible, #registrar-flutuante:visible").click();
    for (let i = 0; i < 14; i += 1) {
      await page.keyboard.press("Tab");
      expect(await p.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    }
    await page.keyboard.press("Escape");

    // Diálogo sobre formulário: fecha só o de cima, e o foco volta a Excluir lançamento.
    await linha(page, descricao).click();
    const editar = dialogo(page, "Editar lançamento");
    const pergunta = dialogo(page, "Excluir lançamento?");
    for (const sair of ["Esc", "voltar", "fora", "Cancelar"]) {
      await botao(editar, "Excluir lançamento").click();
      await expect(pergunta).toBeVisible();
      if (sair === "Esc") await page.keyboard.press("Escape");
      if (sair === "voltar") await page.goBack();
      if (sair === "fora") await page.mouse.click(5, 5);
      if (sair === "Cancelar") await botao(pergunta, "Cancelar").click();
      await expect(pergunta).toHaveCount(0);
      await expect(editar).toBeVisible();
      await expect(botao(editar, "Excluir lançamento")).toBeFocused();
    }
    await page.goBack();
    await expect(editar).toHaveCount(0);
    await expect(conteudo(page).getByRole("button", { name: `Editar ${descricao}` })).toBeFocused();
  });

  test("voltar depois de usar formulários sai da página num passo só", async ({ page }) => {
    await ir(page, "/app/resumo");
    await page.getByRole("navigation", { name: "Principal" }).getByRole("button", { name: "Lançamentos" }).click();
    await page.waitForURL("**/app/lancamentos**");
    const p = dialogo(page, "Registrar lançamento");
    for (let i = 0; i < 3; i += 1) {
      await page.locator("#registrar-lateral:visible, #registrar-flutuante:visible").click();
      await expect(p).toBeVisible();
      await botao(p, "Cancelar").click();
      await expect(p).toHaveCount(0);
      await page.waitForTimeout(200);
    }
    const descricao = unico("Voltar 051");
    criados.push(descricao);
    await preencherRegistro(page, descricao);
    await botao(p, "Salvar").click();
    await expect(p).toHaveCount(0);
    await page.waitForTimeout(500);
    await page.goBack();
    await page.waitForURL("**/app/resumo**");
  });

  test("novo item: salvar leva à categoria e voltar não pula páginas", async ({ page }) => {
    await ir(page, "/app/resumo");
    await ir(page, `/app/orcamento?mes=${MES}&tipo=V`);
    const nome = unico("Item 051 V");
    await page.getByRole("button", { name: /^Novo item em/ }).click();
    const novo = dialogo(page, "Novo item");
    await novo.getByLabel("Nome").fill(nome);
    await novo.getByLabel("Categoria").fill("Alimentação");
    await botao(novo, "Salvar").click();
    await page.waitForURL(/aberta=Alimenta/);
    await expect(botao(page, `Arquivar ${nome}`)).toBeVisible();
    await page.waitForTimeout(500);
    await expect(page).toHaveURL(/aberta=Alimenta/);
    await botao(page, `Arquivar ${nome}`).click();
    await botao(dialogo(page, `Arquivar ${nome}?`), "Arquivar").click();
    await expect(botao(page, `Arquivar ${nome}`)).toHaveCount(0);
  });

  test("plano: foco no valor, sem selecionar", async ({ page }) => {
    await ir(page, `/app/orcamento?mes=${MES}&tipo=V&aberta=Alimenta%C3%A7%C3%A3o`);
    const item = conteudo(page).getByRole("button", { name: /^Supermercado/ }).first();
    await item.click();
    const campo = dialogo(page, "Supermercado").getByLabel("Valor do mês");
    await expect(campo).toBeFocused();
    expect(await campo.evaluate((el: HTMLInputElement) => el.selectionStart === el.selectionEnd)).toBe(true);
    await page.goBack();
    await expect(dialogo(page, "Supermercado")).toHaveCount(0);
    await expect(item).toBeFocused();
  });

  test("com menos movimento, a transição dura zero", async ({ page }) => {
    await irLancamentos(page);
    await page.locator("#registrar-lateral:visible, #registrar-flutuante:visible").click();
    const p = dialogo(page, "Registrar lançamento");
    expect(await p.evaluate((el) => getComputedStyle(el).animationDuration)).toBe("0.2s");
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(await p.evaluate((el) => [getComputedStyle(el).animationDuration, getComputedStyle(el).animationName])).toEqual(["0s", "none"]);
  });
});

test("R1: pular para o conteúdo fica acima de tudo", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await irLancamentos(page);
  const pular = page.getByRole("link", { name: "Ir para o conteúdo" });
  await pular.focus();
  expect(await pular.evaluate((el) => getComputedStyle(el).zIndex)).toBe("70");
});
