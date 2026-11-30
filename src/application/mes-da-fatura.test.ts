import type { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db";
import { cartoes, itens, lancamentos } from "@/db/schema";
import type { PdfPreviewRow } from "@/domain/import-pdf";
import { aplicarData } from "@/domain/import-pdf-valor";
import { ERRO_MES_FATURA } from "@/domain/mes-parcela";
import { bancoDeTeste, contaDeTeste } from "@/test/banco";
import { CABECALHO } from "../../e2e/apoio/fatura-f";
import { pdfComPaginas } from "../../e2e/apoio/pdf";
import { commitImportPdf, compararFatura, ERRO_CARTAO, lerFaturaPdf } from "./import-pdf";

/** 055, com PDF fictício, leitor e gravação reais. */

const mercado = (data: string) => `${data} MERCADO ALFA 150,90`;
const zeta = (data: string, resto: string) => `${data} LOJA ZETA ${resto}`;
const CA1 = [mercado("10/06/2026"), zeta("10/05/2026", "02/03 33,33")];
const CA2 = [mercado("10/06/2026"), zeta("10/06/2026", "02/03 33,33")];
const CA5 = [mercado("10/05/2026"), zeta("10/05/2026", "01/03 33,34")];

let db: Db;
let client: PGlite;

beforeEach(async () => {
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
    { id: "c20b", orcamentoId: "a", apelido: "Outro 20", diaFechamento: 20 },
    { id: "c5", orcamentoId: "a", apelido: "Cartão 5", diaFechamento: 5 },
    { id: "sem", orcamentoId: "a", apelido: "Cartão sem", diaFechamento: null },
    { id: "b20", orcamentoId: "b", apelido: "Cartão de B", diaFechamento: 20 },
  ]);
});

afterEach(async () => {
  await client.close();
});

async function ler(linhas: readonly string[]): Promise<PdfPreviewRow[]> {
  const res = await lerFaturaPdf(new Uint8Array(pdfComPaginas([[CABECALHO, ...linhas]])).buffer);
  if (!res.ok) throw new Error(res.error);
  return res.preview;
}

type Opcoes = { cartaoId?: string; conta?: string; estornoMode?: "R" | "ignore"; mesFatura?: string | null };

function confirmar(rows: PdfPreviewRow[], opcoes: Opcoes = {}) {
  const { cartaoId = "c20", conta = "a", estornoMode = "ignore", mesFatura } = opcoes;
  return commitImportPdf(db, conta, { cartaoId, rows, estornoMode, mesFatura });
}

const importar = async (linhas: readonly string[], opcoes: Opcoes = {}) => confirmar(await ler(linhas), opcoes);

async function duplicatas(linhas: readonly string[], opcoes: Opcoes = {}) {
  const { cartaoId = "c20", conta = "a", mesFatura } = opcoes;
  return (await compararFatura(db, conta, { cartaoId, rows: await ler(linhas), mesFatura })).duplicatas;
}

async function gravados(cartaoId = "c20", descricao?: string) {
  const todos = await db.select().from(lancamentos);
  return todos
    .filter((l) => l.cartaoId === cartaoId && (!descricao || l.descricao === descricao))
    .sort((a, b) => (a.parcelaN ?? 0) - (b.parcelaN ?? 0));
}

async function total(cartaoId = "c20", descricao?: string) {
  const achados = await gravados(cartaoId, descricao);
  return [achados.length, achados.reduce((soma, l) => soma + l.valorCentavos, 0)];
}

/** [centavos, mês] de cada lançamento com essa descrição. */
async function meses(cartaoId = "c20", descricao = "LOJA ZETA") {
  return (await gravados(cartaoId, descricao)).map((l) => [l.valorCentavos, l.competencia]);
}

const CARTOES = ["c20", "c5", "sem"] as const;

describe("os dois formatos de data", () => {
  it.each([
    ["CA1", "10/05/2026", "02/03", "10/06/2026", ["2026-06", "2026-07", "2026-06"]],
    ["CA2", "10/06/2026", "02/03", "10/06/2026", ["2026-06", "2026-07", "2026-06"]],
    ["CA3", "10/05/2026", "03/03", "10/07/2026", ["2026-07", "2026-08", "2026-07"]],
    ["CA4", "10/07/2026", "03/03", "10/07/2026", ["2026-07", "2026-08", "2026-07"]],
  ])("%s", async (_, data, k, referencia, esperado) => {
    for (const [i, cartaoId] of CARTOES.entries()) {
      await importar([mercado(referencia), zeta(data, `${k} 33,33`)], { cartaoId });
      expect(await meses(cartaoId)).toEqual([[3333, esperado[i]]]);
      const [gravado] = await gravados(cartaoId, "LOJA ZETA");
      expect(gravado!.dataTransacao).toBe(data.split("/").reverse().join("-"));
    }
  });

  it.each([
    ["com MERCADO", CA5],
    ["sem MERCADO", CA5.slice(1)],
  ])("CA5: a 1/3 gera as três, %s", async (_, linhas) => {
    const esperado = [
      ["2026-05", "2026-06", "2026-07"],
      ["2026-06", "2026-07", "2026-08"],
      ["2026-05", "2026-06", "2026-07"],
    ];
    for (const [i, cartaoId] of CARTOES.entries()) {
      await importar(linhas, { cartaoId });
      expect(await meses(cartaoId)).toEqual(esperado[i]!.map((mes) => [3334, mes]));
    }
  });

  it("CA6: véspera e dia do fechamento", async () => {
    await importar([mercado("10/06/2026"), zeta("19/05/2026", "02/03 33,33"), "20/05/2026 LOJA ETA 02/03 33,33"]);
    expect(await meses()).toEqual([[3333, "2026-06"]]);
    expect(await meses("c20", "LOJA ETA")).toEqual([[3333, "2026-06"]]);
  });

  it("CA7: sem fechamento", async () => {
    await importar(
      [
        mercado("22/04/2026"),
        mercado("20/05/2026"),
        zeta("18/04/2026", "02/03 33,33"),
        "25/04/2026 LOJA ETA 02/03 33,33",
      ],
      { cartaoId: "sem" },
    );
    expect(await meses("sem")).toEqual([[3333, "2026-05"]]);
    expect(await meses("sem", "LOJA ETA")).toEqual([[3333, "2026-04"]]);
  });

  it("CA8: virada de ano e dia 31", async () => {
    const linhas = [mercado("10/02/2027"), zeta("10/11/2026", "04/12 25,00")];
    for (const [cartaoId, mes] of [
      ["c20", "2027-02"],
      ["c5", "2027-03"],
      ["sem", "2027-02"],
    ] as const) {
      await importar(linhas, { cartaoId });
      expect(await meses(cartaoId)).toEqual([[2500, mes]]);
    }
    await importar([mercado("28/02/2027"), "31/01/2027 LOJA ETA 02/03 33,33"], { cartaoId: "sem" });
    expect(await meses("sem", "LOJA ETA")).toEqual([[3333, "2027-02"]]);
  });

  it("CA9: mês mais frequente; empate vai para o mais recente", async () => {
    const k = zeta("10/06/2026", "02/03 33,33");
    await importar([mercado("10/06/2026"), mercado("11/06/2026"), mercado("21/06/2026"), k]);
    expect(await meses()).toEqual([[3333, "2026-06"]]);
    await importar([mercado("10/06/2026"), mercado("21/06/2026"), k], { cartaoId: "c20b" });
    expect(await meses("c20b")).toEqual([[3333, "2026-07"]]);
  });

  it("CA10: não passa do mês da fatura", async () => {
    await importar([mercado("10/06/2026"), zeta("18/05/2026", "05/06 20,00")]);
    expect(await meses()).toEqual([[2000, "2026-06"]]);
  });

  it("CA12: vencimento marcado ou não, e MERCADO desmarcado", async () => {
    const rows = await ler(["Vencimento 28/07/2026 Valor 558,30", ...CA1]);
    expect(rows.map((r) => r.ignore)).toEqual([true, false, false]);
    const marcado = rows.map((r) => ({ ...r, ignore: false }));
    const semMercado = rows.map((r) => ({ ...r, ignore: r.n !== 3 }));
    for (const previa of [rows, marcado, semMercado]) {
      await db.delete(lancamentos);
      await confirmar(previa);
      expect(await meses()).toEqual([[3333, "2026-06"]]);
    }
  });

  it("CA13: antecipadas", async () => {
    await importar(["01/03 33,34", "02/03 33,33", "03/03 33,33"].map((resto) => zeta("10/05/2026", resto)));
    expect(await meses()).toEqual([
      [3334, "2026-05"],
      [3333, "2026-05"],
      [3333, "2026-05"],
    ]);
    expect(await total()).toEqual([3, 10000]);
  });

  it.each(["10/05/2026", "10/06/2026"])("CA14: próximas faturas, data %s", async (data) => {
    const rows = await ler([mercado("10/05/2026"), "PRÓXIMAS FATURAS", zeta(data, "02/03 33,33")]);
    expect(rows.map((r) => r.ignore)).toEqual([false, true]);
    await confirmar(rows.map((r) => ({ ...r, ignore: false })));
    expect(await meses()).toEqual([[3333, "2026-06"]]);
  });

  it("CA15: estorno como receita", async () => {
    await importar([mercado("10/06/2026"), zeta("10/05/2026", "02/03 -33,33")], { estornoMode: "R" });
    expect(await meses()).toEqual([[3333, "2026-06"]]);
    expect((await gravados("c20", "LOJA ZETA"))[0]!.itemId).toBe("receita-a");
  });

  it("CA16: data editada na prévia", async () => {
    const rows = await ler(CA1);
    await confirmar(rows.map((r) => (r.n === 2 ? aplicarData(r, "2026-06-10") : r)));
    expect(await gravados("c20", "LOJA ZETA")).toMatchObject([{ competencia: "2026-06", dataTransacao: "2026-06-10" }]);
  });
});

describe("sem referência: mês desta fatura", () => {
  const so = [zeta("10/05/2026", "02/03 33,33")];

  it.each(["c20", "sem"])("CA11: no cartão %s, sem mês ou com mês inválido grava 0; com junho, 3333", async (cartaoId) => {
    for (const mesFatura of [undefined, null, "", "2026-13"]) {
      await expect(importar(so, { cartaoId, mesFatura })).rejects.toMatchObject({ message: ERRO_MES_FATURA, status: 400 });
    }
    expect(await total(cartaoId)).toEqual([0, 0]);
    await importar(so, { cartaoId, mesFatura: "2026-06" });
    expect(await meses(cartaoId)).toEqual([[3333, "2026-06"]]);
  });

  it("CA11: cartão 5, com julho", async () => {
    await importar(so, { cartaoId: "c5", mesFatura: "2026-07" });
    expect(await meses("c5")).toEqual([[3333, "2026-07"]]);
  });

  it("CA26: data do mês", async () => {
    await importar([zeta("10/06/2026", "02/03 33,33")], { mesFatura: "2026-06" });
    expect(await meses()).toEqual([[3333, "2026-06"]]);
  });

  it("CA27: os dois formatos na mesma fatura", async () => {
    await importar([...so, "10/06/2026 LOJA ETA 03/04 20,00"], { mesFatura: "2026-06" });
    expect((await gravados()).map((l) => l.competencia)).toEqual(["2026-06", "2026-06"]);
    expect(await total()).toEqual([2, 5333]);
  });

  it("CA28: escolher o mês muda quem é duplicata", async () => {
    await importar(CA5);
    const linhas = [zeta("10/06/2026", "02/03 33,33")];
    expect(await duplicatas(linhas)).toEqual([]);
    expect(await duplicatas(linhas, { mesFatura: "2026-06" })).toEqual([1]);
    expect(await duplicatas(linhas, { mesFatura: "2026-07" })).toEqual([]);
    expect(await importar(linhas, { mesFatura: "2026-06" })).toMatchObject({ imported: 0, duplicates: 1 });
    expect(await total()).toEqual([4, 25092]);
  });

  it("CA28: com referência o mês enviado não conta", async () => {
    await importar(CA1, { mesFatura: "2026-12" });
    expect(await meses()).toEqual([[3333, "2026-06"]]);
  });

  it("tudo já lançado pela data não exige o mês", async () => {
    await importar(so, { mesFatura: "2026-06" });
    expect(await importar(so)).toMatchObject({ imported: 0, duplicates: 1 });
  });

  it("estorno ignorado não exige o mês; como receita, exige", async () => {
    const linhas = [zeta("10/05/2026", "02/03 -33,33")];
    expect(await importar(linhas)).toMatchObject({ imported: 0, skipped: 1 });
    await expect(importar(linhas, { estornoMode: "R" })).rejects.toMatchObject({ message: ERRO_MES_FATURA });
    expect(await total()).toEqual([0, 0]);
  });
});

describe("duplicata", () => {
  it.each([
    ["CA1", CA1, "2026-05-10"],
    ["CA2", CA2, "2026-06-10"],
  ])("CA17: %s importado duas vezes", async (_, linhas, data) => {
    await importar(linhas);
    expect(await duplicatas(linhas)).toEqual([1, 2]);
    expect(await importar(linhas)).toEqual({ imported: 0, skipped: 0, rejected: 0, duplicates: 2 });
    expect(await gravados("c20", "LOJA ZETA")).toMatchObject([
      { valorCentavos: 3333, dataTransacao: data, competencia: "2026-06" },
    ]);
  });

  it.each([
    ["CA18: data original", CA1],
    ["CA19: data do mês", CA2],
  ])("%s depois da 1/3", async (_, linhas) => {
    await importar(CA5);
    expect(await total()).toEqual([4, 25092]);
    expect(await duplicatas(linhas)).toEqual([2]);
    expect(await importar(linhas)).toMatchObject({ imported: 1, duplicates: 1 });
    expect(await total()).toEqual([5, 40182]);
  });

  it("CA19: fora do limite não é duplicata", async () => {
    await importar(CA5);
    expect(await duplicatas([mercado("10/06/2026"), zeta("10/06/2026", "02/03 33,31")])).toEqual([]);
  });

  it.each([
    ["CA1", CA1],
    ["CA2", CA2],
  ])("CA20: 1/3 depois do %s não gera outra 2/3", async (_, linhas) => {
    await importar(linhas);
    await importar([zeta("10/05/2026", "01/03 33,34")]);
    expect(await meses()).toEqual([
      [3334, "2026-05"],
      [3333, "2026-06"],
      [3334, "2026-07"],
    ]);
    expect(await total("c20", "LOJA ZETA")).toEqual([3, 10001]);
  });

  it("CA21: duas linhas iguais, uma já lançada", async () => {
    await importar(CA5);
    const linhas = [...CA2, CA2[1]!];
    expect(await duplicatas(linhas)).toEqual([2]);
    await importar(linhas);
    expect((await meses()).filter(([, mes]) => mes === "2026-06")).toEqual([
      [3334, "2026-06"],
      [3333, "2026-06"],
    ]);
  });

  it("CA22: gravada no mês errado é duplicata e não é movida", async () => {
    await db.insert(lancamentos).values({
      id: "antiga",
      orcamentoId: "a",
      itemId: "despesa-a",
      cartaoId: "c20",
      descricao: "LOJA ZETA",
      valorCentavos: 3333,
      dataTransacao: "2026-05-10",
      competencia: "2026-05",
      meio: "cartao",
      parcelaN: 2,
      parcelaTotal: 3,
    });
    expect(await duplicatas(CA1)).toEqual([2]);
    await importar(CA1);
    expect(await meses()).toEqual([[3333, "2026-05"]]);
  });

  it("CA23: outro cartão e outra conta não têm duplicata; cartão de A para B é 404", async () => {
    await importar(CA5);
    expect(await duplicatas(CA2, { cartaoId: "c20b" })).toEqual([]);
    expect((await importar(CA2, { cartaoId: "c20b" })).imported).toBe(2);
    expect(await duplicatas(CA2, { cartaoId: "b20", conta: "b" })).toEqual([]);
    expect((await importar(CA2, { cartaoId: "b20", conta: "b" })).imported).toBe(2);
    await expect(importar(CA2, { conta: "b" })).rejects.toMatchObject({ message: ERRO_CARTAO, status: 404 });
    await expect(duplicatas(CA2, { conta: "b" })).rejects.toMatchObject({ message: ERRO_CARTAO, status: 404 });
    await expect(importar([zeta("10/05/2026", "02/03 33,33")], { conta: "b" })).rejects.toMatchObject({ status: 404 });
    expect(await total()).toEqual([4, 25092]);
  });
});
