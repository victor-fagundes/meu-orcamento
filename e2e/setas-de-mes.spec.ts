import { expect, test, type Browser, type Page } from "@playwright/test";
import { temaNoTeste } from "./apoio/tema";

/** 053: setas de mês em Orçamento e Lançamentos. Cada teste cria a própria conta. */

test.describe.configure({ mode: "default", timeout: 150_000 });

type Item = { id: string; nome: string; tipo: string; grupo: string };

const titulo = (page: Page) => page.locator(".mo-cabecalho__titulo");
const seta = (page: Page, nome: "Mês anterior" | "Próximo mês") => page.getByRole("button", { name: nome });
/** O botão do topo só aparece quando a página já responde ao toque. */
async function abrir(page: Page, endereco: string) {
  await page.goto(endereco);
  await expect(page.locator('body[data-registrar="pronto"]')).toBeVisible();
}

async function recarregar(page: Page) {
  await page.reload();
  await expect(page.locator('body[data-registrar="pronto"]')).toBeVisible();
}

const conteudo = (page: Page) => page.locator("main#conteudo");
const linha = (page: Page, descricao: string) => conteudo(page).getByRole("row").filter({ has: page.getByRole("button", { name: `Editar ${descricao}` }) });

async function criarConta(page: Page) {
  const resposta = await page.request.post("/api/auth/sign-up/email", {
    headers: { origin: "http://localhost:3000" },
    data: { name: "Setas", email: `setas-${Date.now()}-${Math.random().toString(36).slice(2)}@test.local`, password: "senha-de-teste" },
  });
  expect(resposta.ok()).toBeTruthy();
  await page.goto("/app/resumo");
}

async function item(page: Page, nome: string): Promise<Item> {
  const { itens } = (await (await page.request.get("/api/v1/itens")).json()) as { itens: Item[] };
  const achado = itens.find((atual) => atual.nome === nome);
  if (!achado) throw new Error(`sem ${nome}`);
  return achado;
}

async function lancar(page: Page, nomeDoItem: string, descricao: string, dataISO: string, valorCentavos = 5000, pagamento = "deb") {
  const { id } = await item(page, nomeDoItem);
  const resposta = await page.request.post("/api/v1/lancamentos", {
    data: { itemId: id, descricao, valorCentavos, dataISO, pagamento },
  });
  expect(resposta.ok()).toBeTruthy();
}

async function gravarPlano(page: Page, itemId: string, ano: number, mesesCentavos: number[]) {
  expect((await page.request.put("/api/v1/plano", { data: { itemId, ano, mesesCentavos } })).ok()).toBeTruthy();
}

async function planoDoAno(page: Page, itemId: string, ano: number): Promise<number[]> {
  const resposta = await page.request.get(`/api/v1/plano?competencia=${ano}-01`);
  const { itens } = (await resposta.json()) as { itens: { id: string; planoCentavos: number[] }[] };
  return itens.find((atual) => atual.id === itemId)?.planoCentavos ?? [];
}

const so = (mes: number, centavos: number) => Array.from({ length: 12 }, (_, i) => (i === mes - 1 ? centavos : 0));

async function parametros(page: Page, esperado: Record<string, string | null>) {
  await expect
    .poll(() => {
      const atual = new URL(page.url()).searchParams;
      return Object.fromEntries(Object.keys(esperado).map((chave) => [chave, atual.get(chave)]));
    })
    .toEqual(esperado);
}

test.beforeEach(async ({ page }) => {
  await criarConta(page);
});

for (const width of [390, 1280]) {
  test.describe(`${width} px`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
    });

    test("CA1: setas no cabeçalho de Orçamento e Lançamentos, nenhuma em Ano e Ajustes", async ({ page }) => {
      for (const area of ["orcamento", "lancamentos"]) {
        await page.goto(`/app/${area}`);
        for (const nome of ["Mês anterior", "Próximo mês"] as const) {
          await expect(seta(page, nome)).toHaveCount(1);
          await expect(conteudo(page).getByRole("button", { name: nome })).toHaveCount(0);
        }
      }
      for (const area of ["ano", "ajustes"]) {
        await page.goto(`/app/${area}`);
        await expect(page.getByRole("navigation", { name: "Principal" })).toBeVisible();
        await expect(seta(page, "Mês anterior")).toHaveCount(0);
        await expect(seta(page, "Próximo mês")).toHaveCount(0);
      }
    });

    test("CA2: o Orçamento mantém tipo e categorias abertas", async ({ page }) => {
      await abrir(page, "/app/orcamento?mes=2026-11&tipo=V&aberta=Alimenta%C3%A7%C3%A3o&aberta=Lazer");
      await seta(page, "Próximo mês").click();
      await expect(titulo(page)).toHaveText("Orçamento · dezembro de 2026");
      await parametros(page, { mes: "2026-12", tipo: "V" });
      await expect(page.getByRole("radio", { name: "Variáveis", exact: true })).toBeChecked();
      for (const categoria of ["Alimentação", "Lazer"]) {
        await expect(conteudo(page).locator(".mo-grupo__cabecalho", { hasText: categoria })).toHaveAttribute("aria-expanded", "true");
      }
      await expect(conteudo(page).locator('.mo-grupo__cabecalho[aria-expanded="true"]')).toHaveCount(2);
    });

    test("CA3: o plano é o do ano do mês destino e nada é gravado", async ({ page }) => {
      const aluguel = await item(page, "Aluguel");
      await gravarPlano(page, aluguel.id, 2026, so(12, 40000));
      await gravarPlano(page, aluguel.id, 2027, so(1, 45000));
      await abrir(page, `/app/orcamento?mes=2026-12&tipo=${aluguel.tipo}&aberta=${encodeURIComponent(aluguel.grupo)}`);
      const doItem = conteudo(page).locator(".mo-linha-item", { hasText: "Aluguel" }).first();
      await expect(doItem).toContainText("R$ 400");
      await seta(page, "Próximo mês").click();
      await expect(titulo(page)).toHaveText("Orçamento · janeiro de 2027");
      await expect(doItem).toContainText("R$ 450");
      await seta(page, "Mês anterior").click();
      await expect(titulo(page)).toHaveText("Orçamento · dezembro de 2026");
      await expect(doItem).toContainText("R$ 400");
      expect(await planoDoAno(page, aluguel.id, 2026)).toEqual(so(12, 40000));
      expect(await planoDoAno(page, aluguel.id, 2027)).toEqual(so(1, 45000));
    });

    test("CA4: total, realizado, frase e banner são os do mês destino", async ({ page }) => {
      const mercado = await item(page, "Supermercado");
      await gravarPlano(page, mercado.id, 2026, so(11, 10000).map((c, i) => (i === 11 ? 10000 : c)));
      await lancar(page, "Supermercado", "Estouro", "2026-11-10", 10500);
      await abrir(page, "/app/orcamento?mes=2026-11&tipo=V&aberta=Alimenta%C3%A7%C3%A3o");
      const doItem = conteudo(page).locator(".mo-linha-item", { hasText: "Supermercado" }).first();
      await expect(doItem).toContainText("Estourou em R$ 5,00");
      await expect(conteudo(page).locator(".mo-banner")).toBeVisible();
      await expect(conteudo(page)).toContainText(/R\$\s105\s+de R\$\s100 planejados/);
      await seta(page, "Próximo mês").click();
      await expect(titulo(page)).toHaveText("Orçamento · dezembro de 2026");
      await expect(doItem).toContainText("Dentro do planejado");
      await expect(doItem).not.toContainText("Estourou");
      await expect(conteudo(page).locator(".mo-banner")).toHaveCount(0);
      await expect(conteudo(page)).toContainText(/R\$\s0\s+de R\$\s100 planejados/);
    });

    test("CA5 e CA9: busca e pagamento seguem, e o endereço aguenta recarregar e voltar", async ({ page }) => {
      await lancar(page, "Supermercado", "Uber nov", "2026-11-10");
      await lancar(page, "Supermercado", "Uber dez", "2026-12-10");
      await lancar(page, "Supermercado", "Uber pix", "2026-12-11", 5000, "pix");
      await lancar(page, "Supermercado", "Padaria dez", "2026-12-12");
      await abrir(page, "/app/lancamentos?mes=2026-11&q=uber&pagamento=deb");
      await expect(linha(page, "Uber nov")).toBeVisible();
      await seta(page, "Próximo mês").click();
      await expect(titulo(page)).toHaveText("Lançamentos · dezembro de 2026");

      const confere = async () => {
        await parametros(page, { mes: "2026-12", q: "uber", pagamento: "deb" });
        await expect(page.getByLabel("Buscar por descrição")).toHaveValue("uber");
        await expect(page.locator("#filtro-pagamento")).toHaveAccessibleName("Pagamento: Débito");
        await expect(linha(page, "Uber dez")).toBeVisible();
        await expect(conteudo(page).locator("tbody tr")).toHaveCount(1);
      };
      await confere();
      await recarregar(page);
      await confere();
      await page.goBack();
      await expect(titulo(page)).toHaveText("Lançamentos · novembro de 2026");
      await parametros(page, { mes: "2026-11", q: "uber", pagamento: "deb" });
      await expect(linha(page, "Uber nov")).toBeVisible();

      await abrir(page, "/app/orcamento?mes=2026-11&tipo=V");
      await seta(page, "Próximo mês").click();
      await parametros(page, { mes: "2026-12", tipo: "V" });
      await recarregar(page);
      await expect(titulo(page)).toHaveText("Orçamento · dezembro de 2026");
      await page.goBack();
      await expect(titulo(page)).toHaveText("Orçamento · novembro de 2026");
      await expect(page.getByRole("radio", { name: "Variáveis", exact: true })).toBeChecked();
      await seta(page, "Próximo mês").click();
      await parametros(page, { mes: "2026-12" });
      await page.getByRole("navigation", { name: "Principal" }).getByRole("button", { name: "Lançamentos" }).click();
      await expect(titulo(page)).toHaveText("Lançamentos · dezembro de 2026");
    });

    test("CA6: item sem lançamento no mês diz o motivo e deixa limpar", async ({ page }) => {
      const mercado = await item(page, "Supermercado");
      await lancar(page, "Supermercado", "Feira nov", "2026-11-10");
      await lancar(page, "Aluguel", "Aluguel dez", "2026-12-05");
      await lancar(page, "Aluguel", "Aluguel pix", "2026-12-06", 5000, "pix");
      await abrir(page, `/app/lancamentos?mes=2026-11&item=${mercado.id}&pagamento=deb`);
      await expect(linha(page, "Feira nov")).toBeVisible();
      await seta(page, "Próximo mês").click();
      const motivo = conteudo(page).getByRole("heading", { name: "Nenhum lançamento de Supermercado neste mês." });
      const campo = page.locator("#filtro-item");
      for (const vez of ["ao chegar", "ao recarregar"]) {
        await expect(motivo, vez).toBeVisible();
        await expect(conteudo(page).getByText("Limpe o filtro de item para ver os outros lançamentos.")).toBeVisible();
        await expect(campo).toHaveAccessibleName("Item: Supermercado");
        await recarregar(page);
      }
      await page.getByRole("button", { name: "Limpar filtro", exact: true }).click();
      await expect(linha(page, "Aluguel dez")).toBeVisible();
      await expect(conteudo(page).locator("tbody tr")).toHaveCount(1);
      await parametros(page, { mes: "2026-12", item: null, pagamento: "deb" });
      await expect(campo).toBeFocused();
      await expect(campo).toHaveAccessibleName("Item: Todos os itens");

      await lancar(page, "Supermercado", "Feira pix", "2026-12-08", 5000, "pix");
      await abrir(page, `/app/lancamentos?mes=2026-12&item=${mercado.id}&pagamento=deb`);
      await expect(conteudo(page).getByText("Nenhum lançamento com esses filtros.")).toBeVisible();
      await expect(page.getByRole("button", { name: "Limpar filtro", exact: true })).toHaveCount(0);
    });

    test("CA7: mês destino sem lançamento", async ({ page }) => {
      const mercado = await item(page, "Supermercado");
      await lancar(page, "Supermercado", "Uber nov", "2026-11-10");
      await abrir(page, `/app/lancamentos?mes=2026-11&q=uber&item=${mercado.id}&pagamento=deb`);
      await expect(linha(page, "Uber nov")).toBeVisible();
      await seta(page, "Próximo mês").click();
      await expect(conteudo(page).getByText('Nenhum resultado para "uber"')).toBeVisible();
      await page.getByRole("button", { name: "Limpar busca" }).click();
      await expect(conteudo(page).getByRole("heading", { name: "Nenhum lançamento em dezembro" })).toBeVisible();
      await seta(page, "Mês anterior").click();
      await expect(linha(page, "Uber nov")).toBeVisible();
      await parametros(page, { mes: "2026-11", item: mercado.id, pagamento: "deb" });
      await expect(page.locator("#filtro-item")).toHaveAccessibleName("Item: Supermercado");
    });

    test("CA11: teclado, foco na seta e foco visível", async ({ page }) => {
      for (const tema of ["light", "dark"] as const) {
        await temaNoTeste(page, tema);
        for (const [area, nome] of [["orcamento", "Orçamento"], ["lancamentos", "Lançamentos"]]) {
          await abrir(page, `/app/${area}?mes=2026-10`);
          const proximo = seta(page, "Próximo mês");
          await seta(page, "Mês anterior").focus();
          await page.keyboard.press("Tab");
          for (const mes of ["novembro", "dezembro"]) {
            await page.keyboard.press("Enter");
            await expect(titulo(page)).toHaveText(`${nome} · ${mes} de 2026`);
            await expect(proximo).toBeFocused();
          }
          expect(await proximo.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe("solid");
        }
      }
    });

    test("CA12: Desfazer atravessa a troca de mês", async ({ page }) => {
      await lancar(page, "Supermercado", "Vai e volta", "2026-11-10");
      await abrir(page, "/app/lancamentos?mes=2026-11");
      await linha(page, "Vai e volta").click();
      await page.getByRole("dialog", { name: "Editar lançamento" }).getByRole("button", { name: "Excluir lançamento" }).click();
      await page.getByRole("dialog", { name: "Excluir lançamento?" }).getByRole("button", { name: "Excluir lançamento" }).click();
      const aviso = page.locator(".mo-snackbar");
      await expect(aviso).toContainText("Lançamento excluído.");
      await seta(page, "Próximo mês").click();
      await expect(titulo(page)).toHaveText("Lançamentos · dezembro de 2026");
      await aviso.getByRole("button", { name: "Desfazer" }).click();
      await expect(aviso).toHaveCount(0);
      await seta(page, "Mês anterior").click();
      await expect(linha(page, "Vai e volta")).toHaveCount(1);
    });

    test("CA13: valores ocultos continuam ocultos", async ({ page }) => {
      await lancar(page, "Supermercado", "Out", "2026-11-10");
      await lancar(page, "Supermercado", "Dez", "2026-12-10");
      await page.evaluate(() => localStorage.setItem("mo-ocultar-valores", "1"));
      await abrir(page, "/app/lancamentos?mes=2026-11");
      await expect(linha(page, "Out")).toContainText("R$ •••••");
      await seta(page, "Próximo mês").click();
      await expect(linha(page, "Dez")).toContainText("R$ •••••");
      await abrir(page, "/app/orcamento?mes=2026-11&tipo=V");
      await seta(page, "Próximo mês").click();
      await expect(titulo(page)).toHaveText("Orçamento · dezembro de 2026");
      await expect(conteudo(page)).toContainText("de R$ ••••• planejados");
    });

    test("CA15: lançamento e item de outra conta não aparecem", async ({ page, browser }) => {
      const alheio = await outraConta(browser);
      await lancar(page, "Aluguel", "Meu dez", "2026-12-05");
      await abrir(page, "/app/lancamentos?mes=2026-11");
      await seta(page, "Próximo mês").click();
      await expect(linha(page, "Meu dez")).toBeVisible();
      await expect(page.getByText("Segredo alheio")).toHaveCount(0);
      await page.locator("#filtro-item").click();
      // Menu a partir de 720 px; folha de opções abaixo disso (066, R5).
      const opcoes = page.getByRole("menuitemradio").or(page.locator(".mo-folha-opcoes__opcao"));
      await expect(opcoes).toHaveText(["Todos os itens", "Aluguel"]);
      await page.keyboard.press("Escape");
      expect((await page.request.patch(`/api/v1/lancamentos/${alheio.lancamentoId}`, { data: { itemId: (await item(page, "Aluguel")).id, descricao: "x", valorCentavos: 100, dataISO: "2026-12-07", pagamento: "deb" } })).status()).toBe(404);

      await abrir(page, `/app/orcamento?mes=2026-11&tipo=V&aberta=Alimenta%C3%A7%C3%A3o`);
      await seta(page, "Próximo mês").click();
      await expect(titulo(page)).toHaveText("Orçamento · dezembro de 2026");
      await expect(conteudo(page)).not.toContainText("777");

      for (const id of [alheio.itemId, "nao-existe"]) {
        await abrir(page, `/app/lancamentos?mes=2026-12&item=${id}`);
        await expect(linha(page, "Meu dez")).toBeVisible();
        await expect(page.locator("#filtro-item")).toHaveAccessibleName("Item: Todos os itens");
        await expect(page.getByText("Item secreto")).toHaveCount(0);
      }
    });
  });
}

async function outraConta(browser: Browser): Promise<{ lancamentoId: string; itemId: string }> {
  const contexto = await browser.newContext();
  const page = await contexto.newPage();
  await criarConta(page);
  const criado = await page.request.post("/api/v1/itens", { data: { tipo: "V", grupo: "Alimentação", nome: "Item secreto" } });
  expect(criado.ok()).toBeTruthy();
  const secreto = await item(page, "Item secreto");
  await lancar(page, "Item secreto", "Segredo alheio", "2026-12-07", 77700);
  const { lancamentos } = (await (await page.request.get("/api/v1/lancamentos?competencia=2026-12")).json()) as { lancamentos: { id: string }[] };
  await contexto.close();
  const primeiro = lancamentos[0];
  if (!primeiro) throw new Error("sem lançamento alheio");
  return { lancamentoId: primeiro.id, itemId: secreto.id };
}

for (const width of [360, 390, 719, 720, 959, 960, 1280]) {
  test(`CA10: título, setas e botão não se sobrepõem em ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await lancar(page, "Supermercado", "Uma linha", "2026-11-10");
    const telas = ["orcamento?tipo=R&", "orcamento?tipo=F&", "orcamento?tipo=V&", "orcamento?tipo=E&", "lancamentos?"];
    for (const tela of telas) for (const mes of ["2026-09", "2026-11"]) {
      await abrir(page, `/app/${tela}mes=${mes}`);
      const medida = await page.evaluate(() => {
        const caixas = [".mo-cabecalho__titulo", "[aria-label='Mês anterior']", "[aria-label='Próximo mês']", ".mo-cabecalho__acoes button"]
          .map((seletor) => document.querySelector<HTMLElement>(seletor))
          .map((el) => ({ el, r: el?.getBoundingClientRect() }))
          // Lançamentos não tem mais botão no cabeçalho (067, R1): só entra o que existe depois das setas.
          .filter((caixa, i) => i < 3 || caixa.el);
        const sobrepostos: string[] = [];
        const cobertos: string[] = [];
        caixas.forEach((a, i) => {
          if (!a.el || !a.r) { sobrepostos.push(`falta ${i}`); return; }
          if (i > 0) {
            const alvo = document.elementFromPoint(a.r.x + a.r.width / 2, a.r.y + a.r.height / 2);
            if (!alvo || !a.el.contains(alvo)) cobertos.push(String(i));
          }
          for (let j = i + 1; j < caixas.length; j += 1) {
            const b = caixas[j]?.r;
            if (b && a.r.left < b.right - 0.5 && b.left < a.r.right - 0.5 && a.r.top < b.bottom - 0.5 && b.top < a.r.bottom - 0.5) sobrepostos.push(`${i}-${j}`);
          }
        });
        return { sobrepostos, cobertos, largura: document.documentElement.scrollWidth };
      });
      expect.soft(medida, `${tela}${mes}`).toEqual({ sobrepostos: [], cobertos: [], largura: width });
    }
  });
}
