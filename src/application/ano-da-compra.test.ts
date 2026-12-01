import type { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Db } from "@/db";
import { cartoes, itens, lancamentos } from "@/db/schema";
import { datarLinhas, opcoesDoCampo } from "@/domain/ano-compra";
import { alternarLinha } from "@/domain/duplicata-fatura";
import { mesDeBrasilia } from "@/domain/hoje";
import type { PdfPreviewRow } from "@/domain/import-pdf";
import { aplicarData } from "@/domain/import-pdf-valor";
import { ERRO_MES_FATURA } from "@/domain/mes-parcela";
import { bancoDeTeste, contaDeTeste } from "@/test/banco";
import {
  CABECALHO_J,
  ETA_J,
  FATURA_J,
  FATURA_J_SEM_CABECALHO,
  LINHAS_J,
  LINHAS_J_SEM_CABECALHO,
  MANUAL_J,
  MERCADO_J,
  PADARIA_J,
  ZETA_J,
} from "../../e2e/apoio/fatura-j";
import { pdfComPaginas } from "../../e2e/apoio/pdf";
import { commitImportPdf, compararFatura, ERRO_CARTAO, lerFaturaPdf } from "./import-pdf";

/** 056, com PDF fictício no formato do Inter, leitor e gravação reais. */

type Paginas = readonly (readonly string[])[];

let db: Db;
let client: PGlite;

const relogio = (data: string) => vi.setSystemTime(new Date(`${data}T15:00:00Z`));

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  relogio("2027-01-30");
  ({ db, client } = await bancoDeTeste());
  for (const conta of ["a", "b"]) {
    await contaDeTeste(db, conta);
    await db.insert(itens).values([
      { id: `despesa-${conta}`, orcamentoId: conta, tipo: "V", grupo: "Outros", nome: "Outros" },
      { id: `receita-${conta}`, orcamentoId: conta, tipo: "R", grupo: "Outros", nome: "Outros" },
    ]);
  }
  await db.insert(cartoes).values([
    { id: "c20", orcamentoId: "a", apelido: "Cartão 20", diaFechamento: 20 },
    { id: "d20", orcamentoId: "a", apelido: "Outro 20", diaFechamento: 20 },
    { id: "c28", orcamentoId: "a", apelido: "Cartão 28", diaFechamento: 28 },
    { id: "sem", orcamentoId: "a", apelido: "Cartão sem", diaFechamento: null },
    { id: "b20", orcamentoId: "b", apelido: "Cartão de B", diaFechamento: 20 },
  ]);
});

afterEach(async () => {
  await client.close();
  vi.useRealTimers();
});

async function leitura(paginas: Paginas) {
  const res = await lerFaturaPdf(new Uint8Array(pdfComPaginas(paginas)).buffer);
  if (!res.ok) throw new Error(res.error);
  return res;
}

const ler = async (paginas: Paginas) => (await leitura(paginas)).preview;
const resumo = (rows: readonly PdfPreviewRow[]) => rows.map((r) => [r.dt, r.desc, r.valCents, r.estorno, r.ignore]);
const mudar = (paginas: Paginas, f: (linha: string) => string) => paginas.map((pagina) => pagina.map(f));
const comVencimento = (data: string, paginas: Paginas = FATURA_J) =>
  mudar(paginas, (l) => l.replace("28/01/2027", data));
const cabecalhoDe = (data: string) => CABECALHO_J.replace("28/01/2027", data);
const naPagina2 = (paginas: string[][], ...linhas: string[]): string[][] => [paginas[0]!, [...paginas[1]!, ...linhas]];
const dataDe = (rows: readonly PdfPreviewRow[], desc: string) => rows.find((r) => r.desc === desc)?.dt;

type Opcoes = { cartaoId?: string; conta?: string; estornoMode?: "R" | "ignore"; mesFatura?: unknown };

function confirmar(rows: PdfPreviewRow[], opcoes: Opcoes = {}) {
  const { cartaoId = "c20", conta = "a", estornoMode = "ignore", mesFatura } = opcoes;
  return commitImportPdf(db, conta, { cartaoId, rows, estornoMode, mesFatura });
}

const importar = async (paginas: Paginas, opcoes: Opcoes = {}) => confirmar(await ler(paginas), opcoes);

async function duplicatas(paginas: Paginas, opcoes: Opcoes = {}) {
  const { cartaoId = "c20", conta = "a", mesFatura } = opcoes;
  const rows = await ler(paginas);
  const numeros = (await compararFatura(db, conta, { cartaoId, rows, mesFatura })).duplicatas;
  return rows.filter((r) => numeros.includes(r.n)).map((r) => r.desc);
}

async function gravados(cartaoId = "c20") {
  return (await db.select().from(lancamentos))
    .filter((l) => l.cartaoId === cartaoId)
    .sort((a, b) => (a.parcelaN ?? 0) - (b.parcelaN ?? 0));
}

async function total(cartaoId = "c20") {
  const todos = await gravados(cartaoId);
  return [todos.length, todos.reduce((soma, l) => soma + l.valorCentavos, 0)];
}

/** [centavos, data, mês] de cada lançamento com essa descrição. */
async function de(descricao: string, cartaoId = "c20") {
  return (await gravados(cartaoId))
    .filter((l) => l.descricao === descricao)
    .map((l) => [l.valorCentavos, l.dataTransacao, l.competencia]);
}

async function esperaCA9(cartaoId = "c20") {
  expect(await total(cartaoId)).toEqual([6, 28928]);
  expect(await de("MERCADO ALFA", cartaoId)).toEqual([[15090, "2026-12-28", "2027-01"]]);
  expect(await de("LOJA ZETA", cartaoId)).toEqual([[3333, "2026-10-12", "2027-01"]]);
  expect(await de("PADARIA BETA", cartaoId)).toEqual([[4505, "2027-01-10", "2027-01"]]);
  expect(await de("LOJA ETA", cartaoId)).toEqual(
    ["2027-01", "2027-02", "2027-03"].map((mes) => [2000, "2026-12-29", mes]),
  );
}

async function lancar(patch: Partial<typeof lancamentos.$inferInsert>) {
  await db.insert(lancamentos).values({
    id: crypto.randomUUID(),
    orcamentoId: "a",
    itemId: "despesa-a",
    cartaoId: "c20",
    descricao: "Mercado Alfa",
    valorCentavos: 15090,
    dataTransacao: "2026-12-28",
    competencia: "2027-01",
    meio: "cartao",
    ...patch,
  });
}

/** "28 de dez." vira "28/12". */
const emNumeros = (paginas: Paginas) =>
  mudar(paginas, (l) => l.replace(" de dez.", "/12").replace(" de out.", "/10").replace(" de jan.", "/01"));
const comAno = (paginas: Paginas) =>
  mudar(paginas, (l) =>
    l
      .replace("de dez.", "de dez. 2026")
      .replace("de out.", "de out. 2026")
      .replace("de jan.", "de jan. 2027"),
  );

describe("leitura", () => {
  it.each(["2027-01-30", "2026-12-31", "2028-03-15"])("CA1: as 8 linhas, com relógio em %s", async (hoje) => {
    relogio(hoje);
    for (const paginas of [FATURA_J, emNumeros(FATURA_J)]) {
      const res = await leitura(paginas);
      expect(res.issuer).toBe("inter");
      expect(resumo(res.preview)).toEqual(LINHAS_J);
      expect(res.preview[3]).toMatchObject({ parcelaN: 4, parcelaTotal: 12 });
      expect(res.preview[5]).toMatchObject({ parcelaN: 1, parcelaTotal: 3 });
      expect(res.confidence).toBe(100);
    }
  });

  it.each([
    ["28/12/2026", "c20"],
    ["05/01/2027", "c28"],
  ])("CA2: só dezembro, vencimento %s", async (vencimento, cartaoId) => {
    await importar(
      [[cabecalhoDe(vencimento), MERCADO_J.replace("28 de", "01 de"), PADARIA_J.replace("de jan.", "de dez.")]],
      { cartaoId },
    );
    expect(await total(cartaoId)).toEqual([2, 19595]);
    expect(await de("MERCADO ALFA", cartaoId)).toEqual([[15090, "2026-12-01", "2026-12"]]);
    expect(await de("PADARIA BETA", cartaoId)).toEqual([[4505, "2026-12-10", "2026-12"]]);
  });

  it("CA3: ano impresso e data editada valem", async () => {
    const rows = await ler(mudar(FATURA_J, (l) => l.replace("28 de dez. MERCADO", "28 de dez. 2025 MERCADO")));
    expect(dataDe(rows, "MERCADO ALFA")).toBe("2025-12-28");
    expect(resumo(rows).filter((_, i) => i !== 1)).toEqual(LINHAS_J.filter((_, i) => i !== 1));

    const editadas = (await ler(FATURA_J)).map((r) => (r.desc === "PADARIA BETA" ? aplicarData(r, "2026-01-10") : r));
    await confirmar(editadas);
    expect(await de("PADARIA BETA")).toEqual([[4505, "2026-01-10", "2026-01"]]);
  });

  it.each([
    ["sem o cabeçalho", FATURA_J_SEM_CABECALHO],
    ["com vencimento sem ano", comVencimento("28/01")],
  ])("CA4: %s, a prévia pede o mês", async (_, paginas) => {
    const res = await leitura(paginas);
    expect(resumo(res.preview)).toEqual(LINHAS_J_SEM_CABECALHO.map(([, ...resto]) => [null, ...resto]));
    expect(res.preview.map((r) => r.semAno && [r.semAno.dia, r.semAno.mes])).toEqual([
      [28, 12],
      [30, 12],
      [12, 10],
      [29, 12],
      [10, 1],
      [5, 1],
    ]);
    expect(res.confidence).toBe(100);
    const opcoes = opcoesDoCampo(res.preview, 20, "ignore", mesDeBrasilia());
    expect([opcoes[0], opcoes.at(-1), opcoes.length]).toEqual(["2026-01", "2027-02", 14]);

    for (const mesFatura of [undefined, null, "", "2026-13", 202701]) {
      await expect(confirmar(res.preview, { mesFatura })).rejects.toMatchObject({
        status: 400,
        message: ERRO_MES_FATURA,
      });
    }
    expect(await total()).toEqual([0, 0]);

    const datadas = datarLinhas(res.preview, { diaFechamento: 20, mesFatura: "2027-01" });
    expect(resumo(datadas)).toEqual(LINHAS_J_SEM_CABECALHO);
    await confirmar(res.preview, { mesFatura: "2027-01" });
    await esperaCA9();
  });

  it("CA4: com ano nas compras e em MANUAL não há campo, mesmo com PAGAMENTO sem ano", async () => {
    const rows = await ler(mudar(comAno(FATURA_J_SEM_CABECALHO), (l) => l.replace("05 de jan. 2027", "05 de jan.")));
    expect(rows[5]).toMatchObject({ dt: null, ignore: true });
    expect(opcoesDoCampo(rows, 20, "R", "2027-01")).toEqual([]);
    await confirmar(rows);
    await esperaCA9();
  });

  it("CA5: o vencimento do boleto não conta", async () => {
    const boleto = ["Banco Inter", "Recibo do Pagador", "Vencimento 28/01/2028"];
    const rows = await ler([boleto, ...FATURA_J]);
    expect(resumo(rows)).toEqual(LINHAS_J);
  });

  it("CA6: data impossível", async () => {
    const comImpossiveis = naPagina2(FATURA_J, "31 de fev. LOJA A - R$ 20,00", "29 de fev. LOJA B - R$ 20,00");
    const rows = await ler(comImpossiveis);
    for (const desc of ["LOJA A", "LOJA B"]) {
      expect(rows.find((r) => r.desc === desc)).toMatchObject({ ok: false, dt: null, why: "Data inválida" });
    }
    expect(dataDe(await ler(comVencimento("28/03/2028", comImpossiveis)), "LOJA B")).toBe("2028-02-29");
  });

  it.each([
    ["com cabeçalho", FATURA_J, undefined],
    ["sem cabeçalho", FATURA_J_SEM_CABECALHO, "2027-01"],
  ])("CA7: parcela 12 em diante, %s", async (_, paginas, mesFatura) => {
    const comParcelas = naPagina2(
      paginas,
      "10 de jan. LOJA TETA (Parcela 13 de 24) - R$ 20,00",
      "10 de dez. LOJA IOTA (Parcela 14 de 24) - R$ 20,00",
      "22 de jan. LOJA KAPA (Parcela 12 de 12) - R$ 20,00",
    );
    await importar(comParcelas, { mesFatura });
    expect(await de("LOJA TETA")).toEqual([[2000, "2026-01-10", "2027-01"]]);
    expect(await de("LOJA IOTA")).toEqual([[2000, "2025-12-10", "2027-01"]]);
    expect(await de("LOJA KAPA")).toEqual([[2000, "2026-01-22", "2027-01"]]);
  });

  it("CA8: próximas faturas", async () => {
    const rows = await ler(
      naPagina2(
        FATURA_J,
        "PRÓXIMAS FATURAS",
        "10 de fev. LOJA LAMBDA (Parcela 03 de 03) - R$ 20,00",
        "10 de dez. LOJA MI (Parcela 03 de 03) - R$ 20,00",
      ),
    );
    const seguintes = rows.filter((r) => /LAMBDA|LOJA MI$/.test(r.desc));
    expect(seguintes.map((r) => [r.dt, r.ignore])).toEqual([
      ["2027-02-10", true],
      ["2026-12-10", true],
    ]);
    await confirmar(rows.map((r) => (seguintes.includes(r) ? alternarLinha(r, true) : r)));
    expect(await de("LOJA LAMBDA")).toEqual([[2000, "2027-02-10", "2027-02"]]);
    expect(await de("LOJA MI")).toEqual([[2000, "2026-12-10", "2027-02"]]);
  });
});

const SO_ETA = [[cabecalhoDe("28/12/2026"), ETA_J.replace("29 de", "13 de")]];

describe("gravação e parcelas", () => {
  it("CA9: 6 lançamentos", async () => {
    expect(await importar(FATURA_J)).toEqual({ imported: 6, skipped: 4, rejected: 0, duplicates: 0 });
    await esperaCA9();
  });

  it("CA10: sem fechamento", async () => {
    await importar(FATURA_J, { cartaoId: "sem" });
    const meses = async (desc: string) => (await de(desc, "sem")).map((l) => l[2]);
    expect(await meses("MERCADO ALFA")).toEqual(["2026-12"]);
    expect(await meses("LOJA ETA")).toEqual(["2026-12", "2027-01", "2027-02"]);
    expect(await meses("LOJA ZETA")).toEqual(["2027-01"]);
    expect(await meses("PADARIA BETA")).toEqual(["2027-01"]);
  });

  it("CA11: 1/N de dezembro", async () => {
    await importar(SO_ETA);
    expect(await de("LOJA ETA")).toEqual(["2026-12", "2027-01", "2027-02"].map((mes) => [2000, "2026-12-13", mes]));
  });

  it("CA12: só parcela e estorno", async () => {
    const rows = await ler([[CABECALHO_J, ZETA_J, MANUAL_J]]);
    expect(opcoesDoCampo(rows, 20, "ignore", "2027-01")).toEqual([
      "2026-10",
      "2026-11",
      "2026-12",
      "2027-01",
      "2027-02",
    ]);
    await expect(confirmar(rows)).rejects.toMatchObject({ status: 400, message: ERRO_MES_FATURA });
    await confirmar(rows, { mesFatura: "2027-01" });
    expect(await de("LOJA ZETA")).toEqual([[3333, "2026-10-12", "2027-01"]]);

    await importar([[ZETA_J, MANUAL_J]], { cartaoId: "d20", mesFatura: "2027-01" });
    expect(await de("LOJA ZETA", "d20")).toEqual([[3333, "2026-10-12", "2027-01"]]);
    expect(await total("d20")).toEqual([1, 3333]);
  });
});

describe("duplicata", () => {
  it("CA13: já lançados à mão", async () => {
    await lancar({});
    for (const k of [1, 2, 3]) {
      await lancar({
        descricao: "Loja Eta",
        valorCentavos: 2000,
        dataTransacao: "2026-12-29",
        competencia: `2027-0${k}`,
        parcelaN: k,
        parcelaTotal: 3,
      });
    }
    expect(await duplicatas(FATURA_J)).toEqual(["MERCADO ALFA", "LOJA ETA"]);
    expect(await importar(FATURA_J)).toMatchObject({ imported: 2, duplicates: 2 });
    expect(await total()).toEqual([6, 28928]);
    expect([...(await de("LOJA ZETA")), ...(await de("PADARIA BETA"))].map((l) => l[0])).toEqual([3333, 4505]);
  });

  it.each([
    ["J", FATURA_J],
    ["J com o ano impresso", comAno(FATURA_J)],
  ])("CA14: depois de %s, J em 2028 é toda duplicata", async (_, primeira) => {
    await importar(primeira);
    relogio("2028-03-15");
    expect(await importar(FATURA_J)).toMatchObject({ imported: 0, duplicates: 4 });
    expect(await total()).toEqual([6, 28928]);
  });

  it("CA14: segunda sem cabeçalho", async () => {
    await importar(FATURA_J);
    expect(await duplicatas(FATURA_J_SEM_CABECALHO)).toEqual([]);
    const mesFatura = "2027-01";
    expect(await duplicatas(FATURA_J_SEM_CABECALHO, { mesFatura })).toHaveLength(4);
    expect(await importar(FATURA_J_SEM_CABECALHO, { mesFatura })).toMatchObject({ imported: 0, duplicates: 4 });
    expect(await total()).toEqual([6, 28928]);
  });

  it.each([
    ["13 de dez.", "20,00", true],
    ["13 de jan.", "20,00", true],
    ["13 de dez.", "20,03", false],
  ])("CA15: 2/3 em %s, R$ %s", async (data, valor, duplicata) => {
    await importar(SO_ETA);
    const seguinte = [[CABECALHO_J, PADARIA_J, `${data} LOJA ETA (Parcela 02 de 03) - R$ ${valor}`]];
    expect(await duplicatas(seguinte)).toEqual(duplicata ? ["LOJA ETA"] : []);
    if (!duplicata) return;
    await importar(seguinte);
    expect(await total()).toEqual([4, 10505]);
  });

  it("CA16: estorno como receita", async () => {
    await importar(FATURA_J, { estornoMode: "R" });
    expect(await de("MANUAL")).toEqual([[17900, "2026-12-30", "2027-01"]]);
    expect((await gravados()).find((l) => l.descricao === "MANUAL")?.itemId).toBe("receita-a");
    expect(await importar(FATURA_J, { estornoMode: "R" })).toMatchObject({ imported: 0, duplicates: 5 });
  });

  it("CA17: lançamento com o ano errado não casa nem muda", async () => {
    await lancar({ id: "antigo", dataTransacao: "2027-12-28", competencia: "2028-01" });
    const antes = (await gravados()).find((l) => l.id === "antigo");
    expect(await duplicatas(FATURA_J)).toEqual([]);
    await importar(FATURA_J);
    expect((await gravados()).find((l) => l.id === "antigo")).toEqual(antes);
  });

  it("R8: o servidor refaz a conta; a data enviada numa linha sem ano não vale", async () => {
    const rows = (await ler(FATURA_J_SEM_CABECALHO)).map((r) => ({ ...r, dt: "2020-01-01" }));
    await expect(confirmar(rows)).rejects.toMatchObject({ status: 400 });
    await confirmar(rows, { mesFatura: "2027-01" });
    await esperaCA9();
  });
});

it("CA18: outra conta", async () => {
  await importar(FATURA_J);
  const deB = { conta: "b", cartaoId: "b20" };
  expect(await duplicatas(FATURA_J, deB)).toEqual([]);
  await importar(FATURA_J, deB);
  await esperaCA9("b20");
  await esperaCA9();
  await expect(importar(FATURA_J, { conta: "b" })).rejects.toMatchObject({ status: 404, message: ERRO_CARTAO });
  expect(await total()).toEqual([6, 28928]);
});
