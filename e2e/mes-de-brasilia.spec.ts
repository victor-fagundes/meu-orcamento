import { writeFileSync } from "node:fs";
import { expect, test, type Browser, type BrowserContext, type Page } from "@playwright/test";

/**
 * 061: mês e ano atuais pelo horário de Brasília. Roda com `playwright.mes.config.ts`, com o servidor em UTC, como em
 * produção: com o servidor no horário do Brasil o defeito não aparece. Os dias são de 2030, e não de 2026 como na spec,
 * porque o servidor de desenvolvimento não compila com o relógio atrasado; 2026 está no teste de unidade (CA15).
 */
test.describe.configure({ mode: "default", timeout: 240_000 });

const T0 = new Date("2030-12-01T02:59:00Z"); // 30/11 23:59
const T1 = new Date("2030-12-01T01:00:00Z"); // 30/11 22:00
const T2 = new Date("2031-01-01T02:00:00Z"); // 31/12 23:00
const T3 = new Date("2030-12-01T03:00:01Z"); // 01/12 00:00
const T4 = new Date("2031-01-01T03:00:01Z"); // 01/01 00:00
const VIRADA = new Date("2030-12-01T03:01:00Z"); // 01/12 00:01
const BRASILIA = "America/Sao_Paulo";
const DOIS_DIAS = 2 * 24 * 60 * 60 * 1000;

type Vespera = { quando: Date; mes: string; nome: string; anterior: string; proximo: string; plano: RegExp; disponivel: string; descricao: string };

const VESPERAS: Record<"T1" | "T2", Vespera> = {
  T1: { quando: T1, mes: "2030-11", nome: "novembro de 2030", anterior: "2030-10", proximo: "2030-12", plano: /R\$\s300\b.*R\$\s600\b/, disponivel: "300,00", descricao: "Gasto de novembro" },
  T2: { quando: T2, mes: "2030-12", nome: "dezembro de 2030", anterior: "2030-11", proximo: "2031-01", plano: /R\$\s310\b.*R\$\s620\b/, disponivel: "310,00", descricao: "Gasto de dezembro" },
};
const CHAVES = ["T1", "T2"] as const;
const GASTOS = ["Gasto de novembro", "Gasto de dezembro", "Gasto de janeiro"];
const AREAS = [
  ["orcamento", "Orçamento"],
  ["lancamentos", "Lançamentos"],
  ["resumo", "Resumo"],
] as const;

const conteudo = (page: Page) => page.locator("main#conteudo");
const titulo = (page: Page) => page.locator(".mo-cabecalho__titulo");
const mesDoEndereco = (page: Page) => new URL(page.url()).searchParams.get("mes");
const colunaAtual = (page: Page) => page.getByRole("columnheader", { name: /mês atual/ });

function escrever(variavel: "RELOGIO_DE_TESTE" | "FALHA_DE_TESTE", texto: string) {
  const arquivo = process.env[variavel];
  if (!arquivo) throw new Error("Use playwright.mes.config.ts");
  writeFileSync(arquivo, texto);
}

async function relogioDoServidor(quando: Date) {
  escrever("RELOGIO_DE_TESTE", String(quando.getTime() - Date.now()));
  await new Promise((resolver) => setTimeout(resolver, 300));
}

async function relogio(page: Page, quando: Date, adiantoDoAparelho = 0) {
  await relogioDoServidor(quando);
  await page.clock.setFixedTime(new Date(quando.getTime() + adiantoDoAparelho));
}

async function nova(browser: Browser, timezoneId: string, width: number): Promise<{ contexto: BrowserContext; page: Page }> {
  const contexto = await browser.newContext({
    baseURL: "http://localhost:3000",
    timezoneId,
    locale: "pt-BR",
    viewport: { width, height: 844 },
  });
  return { contexto, page: await contexto.newPage() };
}

async function autenticar(page: Page, rota: "sign-up" | "sign-in", email: string) {
  const resposta = await page.request.post(`/api/auth/${rota}/email`, {
    headers: { origin: "http://localhost:3000" },
    data: { ...(rota === "sign-up" ? { name: "Brasília" } : {}), email, password: "senha-de-teste" },
  });
  expect(resposta.ok()).toBeTruthy();
}

async function criarConta(page: Page): Promise<string> {
  const email = `brasilia-${Date.now()}-${Math.random().toString(36).slice(2)}@test.local`;
  await autenticar(page, "sign-up", email);
  return email;
}

/** O Mercado da spec é o Supermercado do catálogo. */
async function mercado(page: Page): Promise<string> {
  const { itens } = (await (await page.request.get("/api/v1/itens")).json()) as { itens: { id: string; nome: string }[] };
  const item = itens.find(({ nome }) => nome === "Supermercado");
  if (!item) throw new Error("sem Supermercado");
  return item.id;
}

/** Conta A da spec: só o Mercado tem plano. */
async function contaA(page: Page): Promise<string> {
  const email = await criarConta(page);
  const itemId = await mercado(page);
  const plano = (valores: Record<number, number>) => Array.from({ length: 12 }, (_, i) => valores[i + 1] ?? 0);
  for (const [ano, mesesCentavos] of [
    [2030, plano({ 11: 60000, 12: 62000 })],
    [2031, plano({ 1: 45000 })],
  ] as const) {
    expect((await page.request.put("/api/v1/plano", { data: { itemId, ano, mesesCentavos } })).ok()).toBeTruthy();
  }
  for (const [descricao, dataISO, valorCentavos] of [
    ["Gasto de novembro", "2030-11-10", 30000],
    ["Gasto de dezembro", "2030-12-10", 31000],
    ["Gasto de janeiro", "2031-01-01", 9000],
  ] as const) {
    const resposta = await page.request.post("/api/v1/lancamentos", {
      data: { itemId, descricao, valorCentavos, dataISO, pagamento: "deb" },
    });
    expect(resposta.ok()).toBeTruthy();
  }
  return email;
}

/** O botão do topo só existe quando a página já responde ao toque. */
async function abrir(page: Page, endereco: string) {
  await page.goto(endereco);
  await expect(page.locator('body[data-registrar="pronto"]')).toBeVisible({ timeout: 20_000 });
}

async function tocarSeta(page: Page, nome: "Mês anterior" | "Próximo mês", mes: string) {
  await page.getByRole("button", { name: nome }).click();
  await expect.poll(() => mesDoEndereco(page), { timeout: 15_000 }).toBe(mes);
}

async function soAparece(page: Page, descricao: string) {
  for (const gasto of GASTOS) {
    await expect(conteudo(page).getByRole("row").filter({ has: page.getByRole("button", { name: `Editar ${gasto}` }) })).toHaveCount(gasto === descricao ? 1 : 0);
  }
}

async function confereSetas(page: Page, endereco: string, v: Vespera) {
  for (const [nome, mes] of [
    ["Mês anterior", v.anterior],
    ["Próximo mês", v.proximo],
  ] as const) {
    await abrir(page, endereco);
    expect(mesDoEndereco(page)).toBeNull();
    await tocarSeta(page, nome, mes);
  }
}

/** Título, conteúdo e setas das três telas com mês, sem `?mes=`, e o título já no HTML do servidor. */
async function confereVespera(page: Page, v: Vespera) {
  await abrir(page, "/app/orcamento?tipo=V");
  await expect(conteudo(page).getByText(v.plano).first()).toBeVisible();
  await expect(titulo(page)).toHaveText(`Orçamento · ${v.nome}`);
  await confereSetas(page, "/app/orcamento?tipo=V", v);

  await abrir(page, "/app/lancamentos");
  await soAparece(page, v.descricao);
  await expect(titulo(page)).toHaveText(`Lançamentos · ${v.nome}`);
  await confereSetas(page, "/app/lancamentos", v);

  await abrir(page, "/app/resumo");
  await expect(conteudo(page).getByText("Usou 50% do planejado · Faltam 0 dias")).toBeVisible();
  await expect(conteudo(page).getByText(new RegExp(`^R\\$\\s${v.disponivel}$`)).first()).toBeVisible();
  await expect(conteudo(page).getByText(/^Média diária: R\$\s10,00 em /)).toBeVisible();
  await expect(titulo(page)).toHaveText(`Resumo · ${v.nome}`);
  await confereSetas(page, "/app/resumo", v);

  for (const [area, nome] of AREAS) {
    const html = await (await page.request.get(`/app/${area}`)).text();
    // Título e mês ficam em partes separadas do cabeçalho (063, R15): compara só o texto.
    expect(html.replace(/<[^>]*>/g, "")).toContain(`${nome} · ${v.nome}`);
  }
}

async function confereAno(page: Page, ano: string, coluna: string) {
  await page.goto("/app/ano");
  await expect(page.locator(".mo-ano__ano")).toContainText(ano);
  await expect(colunaAtual(page)).toHaveCount(1);
  await expect(colunaAtual(page)).toHaveText(`${coluna} mês atual`);
}

async function irPeloMenu(page: Page, nome: string, area: string, mes: string) {
  const menu = page.getByRole("navigation").getByText(nome, { exact: true }).first();
  await expect(async () => {
    if (new URL(page.url()).pathname !== `/app/${area}`) await menu.click();
    await expect.poll(() => new URL(page.url()).pathname, { timeout: 5_000 }).toBe(`/app/${area}`);
  }).toPass({ timeout: 30_000 });
  expect(mesDoEndereco(page)).toBe(mes);
}

test.afterEach(() => {
  escrever("RELOGIO_DE_TESTE", "0");
  escrever("FALHA_DE_TESTE", "");
});

for (const [fuso, width] of [
  [BRASILIA, 390],
  [BRASILIA, 1280],
  ["Asia/Tokyo", 390],
  ["Asia/Tokyo", 1280],
  ["America/Los_Angeles", 390],
  ["America/Los_Angeles", 1280],
] as const) {
  for (const chave of CHAVES) {
    test(`CA1 a CA4 e CA6: ${chave}, ${fuso}, ${width} px`, async ({ browser }) => {
      const { contexto, page } = await nova(browser, fuso, width);
      const v = VESPERAS[chave];
      await relogio(page, v.quando);
      await contaA(page);
      await confereVespera(page, v);

      await confereAno(page, "2030", chave === "T1" ? "Nov" : "Dez");
      await expect(async () => {
        const ano = page.locator(".mo-ano__ano");
        if (!(await ano.innerText()).includes("2031")) await page.getByRole("button", { name: "Próximo ano" }).click();
        await expect(ano).toContainText("2031", { timeout: 5_000 });
      }).toPass({ timeout: 30_000 });
      await expect(colunaAtual(page)).toHaveCount(0);
      await contexto.close();
    });
  }

  test(`CA5 e CA6: depois da virada, ${fuso}, ${width} px`, async ({ browser }) => {
    const { contexto, page } = await nova(browser, fuso, width);
    await relogio(page, T3);
    const email = await contaA(page);
    for (const [quando, nome, descricao, media, ano, coluna] of [
      [T3, "dezembro de 2030", "Gasto de dezembro", "310,00", "2030", "Dez"],
      [T4, "janeiro de 2031", "Gasto de janeiro", "90,00", "2031", "Jan"],
    ] as const) {
      await relogio(page, quando);
      // De uma virada à outra a sessão de 30 dias vence.
      await autenticar(page, "sign-in", email);
      await abrir(page, "/app/orcamento");
      await expect(titulo(page)).toHaveText(`Orçamento · ${nome}`);
      await abrir(page, "/app/lancamentos");
      await soAparece(page, descricao);
      await expect(titulo(page)).toHaveText(`Lançamentos · ${nome}`);
      await abrir(page, "/app/resumo");
      await expect(titulo(page)).toHaveText(`Resumo · ${nome}`);
      await expect(conteudo(page).getByText(/Faltam 30 dias/)).toBeVisible();
      await expect(conteudo(page).getByText(new RegExp(`^Média diária: R\\$\\s${media} em `))).toBeVisible();
      await confereAno(page, ano, coluna);
    }
    await contexto.close();
  });
}

for (const chave of CHAVES) {
  for (const width of [390, 1280]) {
    test(`CA6: ${chave}, relógio do aparelho 2 dias adiantado, ${width} px`, async ({ browser }) => {
      const { contexto, page } = await nova(browser, BRASILIA, width);
      const v = VESPERAS[chave];
      await relogio(page, v.quando, DOIS_DIAS);
      await contaA(page);
      await confereVespera(page, v);
      await contexto.close();
    });

    test(`CA7: ${chave}, o menu leva ao mês mostrado, ${width} px`, async ({ browser }) => {
      const { contexto, page } = await nova(browser, BRASILIA, width);
      const v = VESPERAS[chave];
      await relogio(page, v.quando);
      await contaA(page);
      for (const origem of ["resumo", "ano", "ajustes"]) {
        for (const [area, nome] of AREAS.slice(0, 2)) {
          await page.goto(`/app/${origem}`);
          await irPeloMenu(page, nome, area, v.mes);
          await expect(titulo(page)).toHaveText(`${nome} · ${v.nome}`);
          if (area === "lancamentos") await soAparece(page, v.descricao);
        }
      }
      await contexto.close();
    });

    test(`CA8: ${chave}, com o mês no endereço, ${width} px`, async ({ browser }) => {
      const { contexto, page } = await nova(browser, BRASILIA, width);
      await relogio(page, VESPERAS[chave].quando);
      await contaA(page);
      for (const v of Object.values(VESPERAS)) {
        await abrir(page, `/app/lancamentos?mes=${v.mes}`);
        await soAparece(page, v.descricao);
        await expect(titulo(page)).toHaveText(`Lançamentos · ${v.nome}`);
        await tocarSeta(page, "Próximo mês", v.proximo);
        await abrir(page, `/app/orcamento?mes=${v.mes}&tipo=V`);
        await expect(conteudo(page).getByText(v.plano).first()).toBeVisible();
        await expect(titulo(page)).toHaveText(`Orçamento · ${v.nome}`);
        await tocarSeta(page, "Próximo mês", v.proximo);
        await abrir(page, `/app/resumo?mes=${v.mes}`);
        await expect(conteudo(page).getByText(/Usou 50% do planejado/)).toBeVisible();
        await expect(conteudo(page).getByText(/Faltam/)).toHaveCount(v.mes === VESPERAS[chave].mes ? 1 : 0);
        await expect(titulo(page)).toHaveText(`Resumo · ${v.nome}`);
        await tocarSeta(page, "Próximo mês", v.proximo);
      }
      await contexto.close();
    });
  }
}

for (const width of [390, 1280]) {
  for (const [area, nome] of AREAS) {
    test(`CA9: ${nome} aberto na virada do mês, ${width} px`, async ({ browser }) => {
      const { contexto, page } = await nova(browser, BRASILIA, width);
      await relogio(page, T0);
      await contaA(page);
      const confereNovembro = async () => {
        await expect(titulo(page)).toHaveText(`${nome} · novembro de 2030`);
        if (area === "lancamentos") await soAparece(page, "Gasto de novembro");
      };
      const passarDaMeiaNoite = async () => {
        await relogio(page, T0);
        await abrir(page, `/app/${area}`);
        await confereNovembro();
        await relogio(page, VIRADA);
        await confereNovembro();
      };

      await passarDaMeiaNoite();
      await tocarSeta(page, "Próximo mês", "2030-12");
      await expect(titulo(page)).toHaveText(`${nome} · dezembro de 2030`);

      await passarDaMeiaNoite();
      const [destino, rotulo] = area === "orcamento" ? (["lancamentos", "Lançamentos"] as const) : (["orcamento", "Orçamento"] as const);
      await irPeloMenu(page, rotulo, destino, "2030-11");
      await expect(titulo(page)).toHaveText(`${rotulo} · novembro de 2030`);

      await passarDaMeiaNoite();
      await page.reload();
      await expect(page.locator('body[data-registrar="pronto"]')).toBeVisible({ timeout: 20_000 });
      await expect(titulo(page)).toHaveText(`${nome} · dezembro de 2030`);
      if (area === "lancamentos") await soAparece(page, "Gasto de dezembro");
      await tocarSeta(page, "Próximo mês", "2031-01");
      await contexto.close();
    });
  }
}

for (const width of [390, 1280]) {
  test(`R4: salvar com a tela aberta na virada mantém o mês, ${width} px`, async ({ browser }) => {
    const { contexto, page } = await nova(browser, BRASILIA, width);
    await relogio(page, T0);
    await contaA(page);
    await abrir(page, "/app/lancamentos");
    await relogio(page, VIRADA);
    await page.locator("#registrar-lateral:visible, #registrar-flutuante:visible").click();
    const painel = page.getByRole("dialog", { name: "Registrar lançamento" });
    // A tela ficou em novembro e o relógio já está em dezembro: outro mês abre no dia 1 dele (067, R4).
    await expect(painel.locator("#data")).toHaveValue("2030-11-01");
    await painel.locator("#data").fill("2030-11-20");
    await painel.locator("#item").selectOption(await mercado(page));
    await painel.locator("#valor").fill("12,34");
    await painel.locator("#descricao").fill("Depois da meia-noite");
    await painel.getByRole("button", { name: "Salvar" }).click();
    await expect(page.getByText("Lançamento salvo.")).toBeVisible();
    await expect(conteudo(page).getByRole("row").filter({ has: page.getByRole("button", { name: "Editar Depois da meia-noite" }) })).toBeVisible();
    await page.waitForTimeout(2_000);
    await expect(conteudo(page).getByRole("row").filter({ has: page.getByRole("button", { name: "Editar Depois da meia-noite" }) })).toBeVisible();
    await soAparece(page, "Gasto de novembro");
    await expect(titulo(page)).toHaveText("Lançamentos · novembro de 2030");
    await tocarSeta(page, "Próximo mês", "2030-12");
    await contexto.close();
  });
}

test("CA10: API sem mês ou ano", async ({ browser }) => {
  const { contexto, page } = await nova(browser, BRASILIA, 390);
  await relogio(page, T1);
  const email = await contaA(page);
  for (const [quando, mes, ano] of [
    [T1, "2030-11", "2030"],
    [T2, "2030-12", "2030"],
    [T4, "2031-01", "2031"],
  ] as const) {
    await relogioDoServidor(quando);
    await autenticar(page, "sign-in", email);
    for (const rota of ["resumo", "lancamentos", "plano", "limites"]) {
      const corpo = (await (await page.request.get(`/api/v1/${rota}`)).json()) as { competencia: string };
      expect(corpo.competencia, rota).toBe(mes);
    }
    expect(((await (await page.request.get("/api/v1/ano")).json()) as { ano: string }).ano).toBe(ano);
  }

  await relogioDoServidor(T2);
  await autenticar(page, "sign-in", email);
  const itemId = await mercado(page);
  const mesesCentavos = Array.from({ length: 12 }, () => 12345);
  expect((await page.request.put("/api/v1/plano", { data: { itemId, mesesCentavos } })).ok()).toBeTruthy();
  const planoDe = async (ano: number) => {
    const corpo = (await (await page.request.get(`/api/v1/plano?competencia=${ano}-01`)).json()) as {
      itens: { id: string; planoCentavos: number[] }[];
    };
    return corpo.itens.find(({ id }) => id === itemId)?.planoCentavos;
  };
  expect(await planoDe(2030)).toEqual(mesesCentavos);
  expect((await planoDe(2031))?.[0]).toBe(45000);
  await contexto.close();
});

for (const [chave, datas, abre, dia] of [
  ["T1", ["15/10/2030", "15/11/2030", "15/12/2030"], "2030-11", "2030-11-30"],
  ["T2", ["15/11/2030", "15/12/2030", "15/01/2031"], "2030-12", "2030-12-31"],
] as const) {
  test(`CA11: ${chave}, mês da importação e nome do arquivo exportado`, async ({ browser }) => {
    const { contexto, page } = await nova(browser, "Asia/Tokyo", 1280);
    await relogio(page, VESPERAS[chave].quando);
    await contaA(page);
    const rows = [["Data", "Descrição", "Valor", "Item"], ...datas.map((data, i) => [data, `Pela API ${i}`, "10,00", "Supermercado"])];
    const map = { data: "0", valor: "2", desc: "1", cat: "", item: "3", tipo: "", meio: "" };
    const api = await page.request.post("/api/v1/import/planilha/confirm", {
      data: { kind: "lanc", rowsJson: JSON.stringify(rows), map, createItems: true },
    });
    expect(await api.json()).toMatchObject({ imported: 3, abrirCompetencia: abre });

    await page.goto("/app/ajustes/importar-planilha");
    await page.locator('input[type="file"]').first().setInputFiles({
      name: "gastos.csv",
      mimeType: "text/csv",
      buffer: Buffer.from(`Data;Descrição;Valor;Item\n${datas.map((data, i) => `${data};Pelo site ${i};20,00;Supermercado`).join("\n")}\n`, "utf8"),
    });
    await expect(page.getByText(/hash /)).toBeVisible({ timeout: 30_000 });
    await page.getByRole("button", { name: "Gerar prévia" }).click();
    await page.getByRole("button", { name: "Confirmar importação" }).click();
    await page.waitForURL(`**/app/lancamentos?mes=${abre}`, { timeout: 30_000 });

    for (const formato of ["csv", "json"]) {
      const resposta = await page.request.get(`/api/v1/export/${formato}`);
      expect(resposta.headers()["content-disposition"]).toContain(`meu-orcamento-${dia}.${formato}`);
      await page.goto("/app/ajustes/exportar");
      await expect(async () => {
        const baixado = page.waitForEvent("download", { timeout: 10_000 });
        await page.getByRole("button", { name: `Exportar ${formato.toUpperCase()}` }).click();
        expect((await baixado).suggestedFilename()).toBe(`meu-orcamento-${dia}.${formato}`);
      }).toPass({ timeout: 40_000 });
    }
    await contexto.close();
  });
}

for (const [fuso, width] of [
  [BRASILIA, 390],
  [BRASILIA, 1280],
  ["Asia/Tokyo", 390],
  ["Asia/Tokyo", 1280],
] as const) {
  for (const [chave, data] of [
    ["T1", "2030-11-30"],
    ["T2", "2030-12-31"],
  ] as const) {
    test(`CA12: ${chave}, data do lançamento novo, ${fuso}, ${width} px`, async ({ browser }) => {
      const { contexto, page } = await nova(browser, fuso, width);
      const v = VESPERAS[chave];
      await relogio(page, v.quando);
      await contaA(page);
      await abrir(page, "/app/lancamentos");
      await page.locator("#registrar-lateral:visible, #registrar-flutuante:visible").click();
      const painel = page.getByRole("dialog", { name: "Registrar lançamento" });
      await expect(painel.locator("#data")).toHaveValue(data);
      await painel.locator("#item").selectOption(await mercado(page));
      await painel.locator("#valor").fill("12,34");
      await painel.locator("#descricao").fill("Lançado na véspera");
      await painel.getByRole("button", { name: "Salvar" }).click();
      await expect(conteudo(page).getByRole("row").filter({ has: page.getByRole("button", { name: "Editar Lançado na véspera" }) })).toBeVisible();
      const corpo = (await (await page.request.get(`/api/v1/lancamentos?competencia=${v.mes}`)).json()) as {
        lancamentos: { descricao: string; valorCentavos: number; competencia: string }[];
      };
      expect(corpo.lancamentos.find(({ descricao }) => descricao === "Lançado na véspera")).toMatchObject({
        valorCentavos: 1234,
        competencia: v.mes,
      });
      await contexto.close();
    });
  }
}

for (const chave of CHAVES) {
  test(`CA13: ${chave}, outra conta`, async ({ browser }) => {
    const v = VESPERAS[chave];
    const a = await nova(browser, BRASILIA, 390);
    await relogio(a.page, v.quando);
    await contaA(a.page);
    const corpo = (await (await a.page.request.get(`/api/v1/lancamentos?competencia=${v.mes}`)).json()) as {
      lancamentos: { id: string; descricao: string }[];
    };
    const id = corpo.lancamentos.find(({ descricao }) => descricao === v.descricao)?.id;
    expect(id).toBeTruthy();

    const b = await nova(browser, BRASILIA, 390);
    await b.page.clock.setFixedTime(v.quando);
    await criarConta(b.page);
    for (const area of ["resumo", "orcamento", "lancamentos", "ano"]) {
      await b.page.goto(`/app/${area}`);
      await expect(area === "ano" ? b.page.locator(".mo-ano__ano") : b.page.locator('body[data-registrar="pronto"]')).toBeVisible({ timeout: 20_000 });
      await expect(b.page.getByText(/Gasto de|R\$\s(300|310|600|620)\b/)).toHaveCount(0);
    }
    for (const rota of ["resumo", "lancamentos"]) {
      const { lancamentos } = (await (await b.page.request.get(`/api/v1/${rota}`)).json()) as { lancamentos: unknown[] };
      expect(lancamentos).toEqual([]);
    }
    const itemId = await mercado(b.page);
    const alterar = await b.page.request.patch(`/api/v1/lancamentos/${id}`, {
      data: { itemId, descricao: "De B", valorCentavos: 1, dataISO: "2030-11-10", pagamento: "deb", scope: "only" },
    });
    expect(alterar.status()).toBe(404);
    expect((await b.page.request.delete(`/api/v1/lancamentos/${id}?scope=only`)).status()).toBe(404);
    await a.contexto.close();
    await b.contexto.close();
  });
}

for (const width of [390, 1280]) {
  test(`CA14: conta vazia e falha ao carregar, em T1, ${width} px`, async ({ browser }) => {
    const { contexto, page } = await nova(browser, BRASILIA, width);
    await relogio(page, T1);
    await criarConta(page);
    await abrir(page, "/app/lancamentos");
    await expect(page.getByText(/Nenhum lançamento em novembro/)).toBeVisible();
    await expect(titulo(page)).toHaveText("Lançamentos · novembro de 2030");
    await abrir(page, "/app/orcamento");
    await expect(titulo(page)).toHaveText("Orçamento · novembro de 2030");
    await tocarSeta(page, "Próximo mês", "2030-12");
    await abrir(page, "/app/resumo");
    await expect(titulo(page)).toHaveText("Resumo · novembro de 2030");
    await page.getByRole("button", { name: "Definir receitas" }).click();
    await page.waitForURL("**/app/orcamento?**");
    expect(mesDoEndereco(page)).toBe("2030-11");
    await page.goto("/app/ano");
    await expect(page.locator(".mo-ano__ano")).toContainText("2030");

    escrever("FALHA_DE_TESTE", "2030-11");
    await page.waitForTimeout(300);
    for (const [area, nome] of AREAS) {
      await page.goto(`/app/${area}`);
      await expect(page.getByText("Não foi possível carregar o mês.")).toBeVisible();
      await expect(titulo(page)).toHaveText(`${nome} · novembro de 2030`);
      await tocarSeta(page, "Próximo mês", "2030-12");
    }
    await contexto.close();
  });
}

test("R2: importar o planejamento na virada abre título e conteúdo do mesmo mês", async ({ browser }) => {
  const { contexto, page } = await nova(browser, BRASILIA, 1280);
  await relogio(page, T0);
  await contaA(page);
  await page.goto("/app/ajustes/importar-planilha");
  await page.locator('input[type="file"]').first().setInputFiles({
    name: "plano.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      "Tipo;Categoria;Item;Jan;Fev;Mar;Abr;Mai;Jun;Jul;Ago;Set;Out;Nov;Dez\nV;Alimentação;Supermercado;1;1;1;1;1;1;1;1;1;1;600,00;620,00\n",
      "utf8",
    ),
  });
  await expect(page.getByText(/hash /)).toBeVisible({ timeout: 30_000 });
  await relogio(page, VIRADA);
  await page.getByRole("button", { name: "Importar planejamento" }).click();
  await page.waitForURL("**/app/orcamento", { timeout: 30_000 });
  await expect(titulo(page)).toHaveText("Orçamento · dezembro de 2030");
  await tocarSeta(page, "Próximo mês", "2031-01");
  await contexto.close();
});
