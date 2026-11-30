import type { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db";
import { cartoes, itens, lancamentos } from "@/db/schema";
import { alternarLinha } from "@/domain/duplicata-fatura";
import { ERRO_SEM_COMPRAS, type PdfPreviewRow } from "@/domain/import-pdf";
import { aplicarValor, textoDoValor } from "@/domain/import-pdf-valor";
import { opcoesDeMes } from "@/domain/mes-parcela";
import { bancoDeTeste, contaDeTeste } from "@/test/banco";
import {
  CABECALHO_I,
  ETA,
  FATURA_I,
  LINHAS_BOLETO,
  LINHAS_I,
  MANUAL,
  MERCADO,
  PADARIA,
  PAGINA_2_I,
  PAGINA_3_I,
  PAGINA_BOLETO,
  TITULO_BOLETO,
  ZETA,
} from "../../e2e/apoio/fatura-i";
import { colunaDeTextos, pdfComPaginas, pdfComTextos, type TextoNoPdf } from "../../e2e/apoio/pdf";
import { commitImportPdf, compararFatura, ERRO_CARTAO, lerFaturaPdf } from "./import-pdf";

/** 058, com PDF fictício no formato do Inter, leitor e gravação reais. */

const LINHA_DIGITAVEL = "00000.00000 00000.000000 00000.000000 0 00000000000000";
/** Cabeçalho sem data nem valor, para os testes que não são da fatura I inteira. */
const INTER = "Fatura do cartão Banco Inter de teste, sem valor fiscal";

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
    { id: "x", orcamentoId: "a", apelido: "Cartão X", diaFechamento: 20 },
    { id: "bx", orcamentoId: "b", apelido: "Cartão de B", diaFechamento: 20 },
  ]);
});

afterEach(async () => {
  await client.close();
});

const bytes = (pdf: Buffer): ArrayBuffer => new Uint8Array(pdf).buffer;

async function lerPdf(pdf: Buffer) {
  const res = await lerFaturaPdf(bytes(pdf));
  if (!res.ok) throw new Error(res.error);
  return res;
}

const ler = async (paginas: readonly (readonly string[])[]) => (await lerPdf(pdfComPaginas(paginas))).preview;

const resumo = (rows: PdfPreviewRow[]) => rows.map((r) => [r.dt, r.desc, r.valCents, r.estorno, r.ignore]);
const trocar = (de: string, para: string) => FATURA_I.map((pagina) => pagina.map((l) => (l === de ? para : l)));

type Opcoes = { cartaoId?: string; estornoMode?: "R" | "ignore"; conta?: string; mesFatura?: string };

function confirmar(rows: PdfPreviewRow[], opcoes: Opcoes = {}) {
  const { cartaoId = "x", estornoMode = "ignore", conta = "a", mesFatura } = opcoes;
  return commitImportPdf(db, conta, { cartaoId, rows, estornoMode, mesFatura });
}

async function duplicatas(rows: PdfPreviewRow[], cartaoId = "x", conta = "a") {
  const { duplicatas: numeros } = await compararFatura(db, conta, { cartaoId, rows });
  return rows.filter((r) => numeros.includes(r.n)).map((r) => r.desc);
}

async function gravados(cartaoId = "x") {
  return (await db.select().from(lancamentos)).filter((l) => l.cartaoId === cartaoId);
}

async function total(cartaoId = "x") {
  const doCartao = await gravados(cartaoId);
  return [doCartao.length, doCartao.reduce((soma, l) => soma + l.valorCentavos, 0)];
}

async function meses(descricao: string) {
  return (await gravados())
    .filter((l) => l.descricao === descricao)
    .sort((a, b) => (a.parcelaN ?? 0) - (b.parcelaN ?? 0))
    .map((l) => [l.valorCentavos, l.competencia, l.itemId]);
}

async function lancar(patch: Partial<typeof lancamentos.$inferInsert>) {
  await db.insert(lancamentos).values({
    id: crypto.randomUUID(),
    orcamentoId: "a",
    itemId: "despesa-a",
    cartaoId: "x",
    descricao: "LOJA",
    valorCentavos: 2000,
    dataTransacao: "2026-06-13",
    competencia: "2026-06",
    meio: "cartao",
    ...patch,
  });
}

/** Como o leitor antigo gravava: com a sobra na descrição. */
async function gravadoComSobra(sobra = "(Parcela )") {
  await lancar({
    descricao: `LOJA ZETA ${sobra}`,
    valorCentavos: 3333,
    dataTransacao: "2026-04-12",
    parcelaN: 3,
    parcelaTotal: 12,
  });
  for (const k of [1, 2, 3]) {
    await lancar({ descricao: `LOJA ETA ${sobra}`, competencia: `2026-0${5 + k}`, parcelaN: k, parcelaTotal: 3 });
  }
}

describe("leitura da fatura I", () => {
  it("CA1: as 11 linhas da tabela, com confiança 100%", async () => {
    const res = await lerPdf(pdfComPaginas(FATURA_I));
    expect(resumo(res.preview)).toEqual(LINHAS_I);
    expect(res.issuer).toBe("inter");
    expect(res.confidence).toBe(100);
    expect(res.preview.filter((r) => r.parcelaTotal).map((r) => [r.desc, r.parcelaN, r.parcelaTotal])).toEqual([
      ["LOJA ZETA", 3, 12],
      ["LOJA ETA", 1, 3],
    ]);
  });

  it("CA2: textos separados e fora de ordem", async () => {
    const paginas = FATURA_I.map((linhas) =>
      linhas.flatMap((linha, i): TextoNoPdf[] => {
        const y = colunaDeTextos([""], 0, i)[0]!.y;
        const m = /^(\d+ de \S+ \d{4}) (.+) - (\+ )?(R\$) (\S+)$/.exec(linha);
        if (!m) return [{ x: 40, y, texto: linha }];
        return [
          { x: 490, y, texto: m[5]! },
          { x: 470, y, texto: m[4]! },
          ...(m[3] ? [{ x: 458, y, texto: "+" }] : []),
          { x: 140, y, texto: m[2]! },
          { x: 400, y, texto: "-" },
          { x: 40, y, texto: m[1]! },
        ];
      }),
    );
    expect(resumo((await lerPdf(pdfComTextos(paginas))).preview)).toEqual(LINHAS_I);
  });

  it.each([["Banco Inter", INTER], ["sem nome de banco", "Fatura do cartão de crédito de teste, sem banco"]])(
    "CA3: + só é estorno com R$ (%s)",
    async (_, cabecalho) => {
      const linhas = [
        "MANUAL + R$ 179,00",
        "MANUAL +R$ 179,00",
        "DISNEY + 43,90",
        "DISNEY R$ +43,90",
        "DISNEY+ R$ 43,90",
        "DISNEY+ - R$ 43,90",
        "LOJA - R$ 20,00",
        "LOJA R$ -20,00",
      ];
      const rows = await ler([[cabecalho, ...linhas.map((l) => `11/06/2026 ${l}`)]]);
      expect(rows.map((r) => [r.desc, r.valCents, r.estorno])).toEqual([
        ["MANUAL", 17900, true],
        ["MANUAL", 17900, true],
        ["DISNEY", 4390, false],
        ["DISNEY", 4390, false],
        ["DISNEY", 4390, false],
        ["DISNEY", 4390, false],
        ["LOJA", 2000, false],
        ["LOJA", 2000, true],
      ]);
      expect(rows.every((r) => r.ok && !r.ignore)).toBe(true);
    },
  );

  it("CA5: no boleto, linha com data vem ignorada; corrigida e marcada, é gravada", async () => {
    const rows = await ler([
      [...PAGINA_BOLETO, "28/06/2026 BOLETO 249,28", "16/06/2026 LOJA 12345"],
      PAGINA_2_I,
      PAGINA_3_I,
    ]);
    expect(resumo(rows.slice(3, 5))).toEqual([
      ["2026-06-28", "BOLETO", 24928, false, true],
      ["2026-06-16", "LOJA 12345", 0, false, true],
    ]);
    await confirmar(rows);
    expect(await total()).toEqual([6, 28928]);

    const loja = alternarLinha(aplicarValor(rows[4]!, "55,30"), true);
    expect(await confirmar([loja])).toMatchObject({ imported: 1 });
    expect(await total()).toEqual([7, 28928 + 5530]);
  });

  it.each(["Ficha de Compensação", "FICHA DE COMPENSACAO", LINHA_DIGITAVEL, `077-9 ${LINHA_DIGITAVEL}`])(
    "CA5: boleto começa em %s",
    async (titulo) => {
      const res = await lerPdf(pdfComPaginas(trocar(TITULO_BOLETO, titulo)));
      expect(resumo(res.preview)).toEqual(LINHAS_I);
      expect(res.confidence).toBe(100);
    },
  );

  it("CA6: valor ilegível fora do boleto continua inválido e conta na confiança", async () => {
    const res = await lerPdf(
      pdfComPaginas([PAGINA_BOLETO, PAGINA_2_I, [...PAGINA_3_I, "16 de jun. 2026 LOJA 12345"]]),
    );
    expect(res.preview.at(-1)).toMatchObject({ ok: false, why: "Valor inválido", ignore: false });
    expect(res.confidence).toBe(83);
  });

  it("CA7: só o boleto vem todo ignorado; sem nenhuma data, vale a mensagem da 052", async () => {
    const res = await lerPdf(pdfComPaginas([PAGINA_BOLETO]));
    expect(res.preview.map((r) => r.ignore)).toEqual([true, true, true]);
    expect(res.confidence).toBe(0);
    expect(await confirmar(res.preview)).toMatchObject({ imported: 0, skipped: 3 });
    expect(await total()).toEqual([0, 0]);

    const semData = pdfComPaginas([[INTER, TITULO_BOLETO, LINHA_DIGITAVEL, "Central de atendimento do banco de teste"]]);
    expect(await lerFaturaPdf(bytes(semData))).toEqual({ ok: false, error: ERRO_SEM_COMPRAS });
  });

  it("CA8: fora do Inter, o título do boleto não ignora nada", async () => {
    const rows = await ler([["Fatura do cartão de teste", TITULO_BOLETO, "10/05/2026 LOJA 20,00"]]);
    expect(resumo(rows)).toEqual([["2026-05-10", "LOJA", 2000, false, false]]);
  });

  it("ajuste 2: toda linha com data segue na prévia, dentro e fora do boleto", async () => {
    const linhas = [
      "16/06/2026 LOJA A 10,00",
      "17/06/2026 LOJA B 12345",
      "18/06/2026 LOJA C 1,00 2,00",
      "19/06/2026",
      "20/06/2026 20,00",
      "31/02/2026 LOJA D 5,00",
      "Vencimento 28/06/2026 R$ 249,28",
      "Vencimento 28/06/2026 Valor 249,28",
    ];
    const fora = await ler([[INTER, ...linhas]]);
    const dentro = await ler([[INTER, TITULO_BOLETO, ...linhas]]);
    expect(fora).toHaveLength(linhas.length);
    expect(dentro.map((r) => [r.dt, r.desc, r.valCents])).toEqual(fora.map((r) => [r.dt, r.desc, r.valCents]));
    expect(dentro.every((r) => r.ignore)).toBe(true);
  });

  it("a compra acima do boleto, na mesma página, e a página seguinte ficam ativas", async () => {
    const rows = await ler([[INTER, MERCADO, TITULO_BOLETO, ...LINHAS_BOLETO], [INTER, PADARIA]]);
    expect(rows.map((r) => r.ignore)).toEqual([false, true, true, false]);
  });

  it("ponto 4: em duas colunas, o boleto vale abaixo da altura do título, sem criar coluna falsa", async () => {
    const esquerda = [INTER, "10/06/2026 LOJA A 1,00", "11/06/2026 LOJA B 2,00", TITULO_BOLETO, "12/06/2026 LOJA C 3,00"];
    const direita = ["13/06/2026 LOJA D 4,00", "14/06/2026 LOJA E 5,00", "", "15/06/2026 LOJA F 6,00"];
    const textos = [...colunaDeTextos(esquerda), ...colunaDeTextos(direita, 320, 1).filter((t) => t.texto)];
    const { preview } = await lerPdf(pdfComTextos([textos]));
    expect(preview.map((r) => [r.desc, r.ignore]).sort()).toEqual([
      ["LOJA A", false],
      ["LOJA B", false],
      ["LOJA C", true],
      ["LOJA D", false],
      ["LOJA E", false],
      ["LOJA F", true],
    ]);

    const x = 150;
    const boleto = [4, 5].flatMap((i) => [
      { x: 40, y: 790 - i * 18, texto: "21/06/2026 1,00" },
      { x, y: 790 - i * 18, texto: "21/06/2026 N" },
    ]);
    const compras = colunaDeTextos([INTER, "10/06/2026 LOJA A 1,00"]);
    const alinhada: TextoNoPdf[] = [
      { x: 40, y: 790 - 2 * 18, texto: "11/06/2026 LOJA" },
      { x, y: 790 - 2 * 18, texto: "BETA 2,00" },
    ];
    const titulo = [{ x: 40, y: 790 - 3 * 18, texto: TITULO_BOLETO }];
    const semFalsa = (await lerPdf(pdfComTextos([[...compras, ...alinhada, ...titulo, ...boleto]]))).preview;
    expect(semFalsa.filter((r) => !r.ignore).map((r) => [r.desc, r.valCents])).toEqual([
      ["LOJA A", 100],
      ["LOJA BETA", 200],
    ]);
  });
});

describe("gravação", () => {
  it("CA9: estorno ignorado e parcelas com a descrição limpa", async () => {
    const rows = await ler(FATURA_I);
    expect(textoDoValor(rows[5]!).replace(/\s/g, " ")).toBe("−R$ 179,00");
    expect(await confirmar(rows)).toEqual({ imported: 6, skipped: 7, rejected: 0, duplicates: 0 });
    expect(await total()).toEqual([6, 28928]);
    expect((await gravados()).every((l) => l.itemId === "despesa-a" && !/parcela/i.test(l.descricao))).toBe(true);
    expect(await meses("MERCADO ALFA")).toEqual([[15090, "2026-06", "despesa-a"]]);
    expect(await meses("LOJA ZETA")).toEqual([[3333, "2026-06", "despesa-a"]]);
    expect(await meses("PADARIA BETA")).toEqual([[4505, "2026-06", "despesa-a"]]);
    expect(await meses("LOJA ETA")).toEqual(["2026-06", "2026-07", "2026-08"].map((m) => [2000, m, "despesa-a"]));
  });

  it("CA10: como receita, o MANUAL entra; o PAGAMENTO não, nem marcado com Ignorar", async () => {
    const rows = await ler(FATURA_I);
    expect(await confirmar(rows, { estornoMode: "R" })).toEqual({ imported: 7, skipped: 6, rejected: 0, duplicates: 0 });
    expect(await total()).toEqual([7, 28928 + 17900]);
    expect(await meses("MANUAL")).toEqual([[17900, "2026-06", "receita-a"]]);
    expect(await meses("PAGAMENTO ON LINE")).toEqual([]);

    const pagamento = alternarLinha(rows.at(-1)!, true);
    expect(await confirmar([pagamento])).toMatchObject({ imported: 0, skipped: 1 });
  });
});

describe("duplicata (054)", () => {
  it("CA11: importar de novo não grava nada", async () => {
    const rows = await ler(FATURA_I);
    await confirmar(rows);
    expect(await duplicatas(rows)).toEqual(["MERCADO ALFA", "LOJA ZETA", "LOJA ETA", "PADARIA BETA"]);
    expect(await confirmar(rows)).toEqual({ imported: 0, skipped: 7, rejected: 0, duplicates: 4 });
    expect((await gravados()).length).toBe(6);
  });

  it("CA11: o mesmo com estorno como receita", async () => {
    const rows = await ler(FATURA_I);
    await confirmar(rows, { estornoMode: "R" });
    expect(await confirmar(rows, { estornoMode: "R" })).toEqual({ imported: 0, skipped: 6, rejected: 0, duplicates: 5 });
    expect((await gravados()).length).toBe(7);
  });

  it.each(["(Parcela )", "Parcela", "()"])("CA12: gravado com a sobra %s é duplicata e não muda", async (sobra) => {
    await gravadoComSobra(sobra);
    const antes = await gravados();
    const rows = await ler(FATURA_I);
    expect(await duplicatas(rows)).toEqual(["LOJA ZETA", "LOJA ETA"]);
    await confirmar(rows);
    const depois = await gravados();
    const novos = depois.filter((l) => !antes.some((a) => a.id === l.id));
    expect(novos.map((l) => l.descricao).sort()).toEqual(["MERCADO ALFA", "PADARIA BETA"]);
    expect(novos.reduce((soma, l) => soma + l.valorCentavos, 0)).toBe(19595);
    expect(depois.filter((l) => antes.some((a) => a.id === l.id))).toEqual(antes);
  });

  it.each([
    ["13 de jun. 2026", "20,00", true],
    ["13 de jul. 2026", "20,00", true],
    ["13 de jun. 2026", "20,03", false],
  ])("CA13: 02/03 em %s de %s", async (data, valor, esperado) => {
    await gravadoComSobra();
    const rows = await ler([
      [INTER, `${data} LOJA ETA (Parcela 02 de 03) - R$ ${valor}`, "10 de jul. 2026 MERCADO ALFA - R$ 150,90"],
    ]);
    expect(await duplicatas(rows)).toEqual(esperado ? ["LOJA ETA"] : []);
  });

  it("CA14: à vista com a sobra não casa com à vista limpa nem com a 1/3", async () => {
    await lancar({ descricao: "LOJA ETA (Parcela )" });
    const rows = await ler([[INTER, "13 de jun. 2026 LOJA ETA - R$ 20,00", ETA]]);
    expect(await duplicatas(rows)).toEqual([]);
  });

  it("CA15: crédito já gravado como gasto continua igual", async () => {
    await lancar({ descricao: "MANUAL", valorCentavos: 17900, dataTransacao: "2026-06-11" });
    const [antigo] = await gravados();
    const rows = await ler(FATURA_I);
    expect(await duplicatas(rows)).toEqual([]);
    await confirmar(rows);
    const depois = await gravados();
    expect(depois.filter((l) => l.descricao === "MANUAL")).toEqual([antigo]);
    expect(depois.filter((l) => l.itemId === "receita-a")).toEqual([]);
  });

  it("R4: a 1/N não gera a parcela já gravada com a sobra", async () => {
    await lancar({ descricao: "LOJA ETA (Parcela )", competencia: "2026-07", parcelaN: 2, parcelaTotal: 3 });
    await confirmar(await ler([[INTER, ETA]]));
    expect((await meses("LOJA ETA")).map(([, mes]) => mes)).toEqual(["2026-06", "2026-08"]);
    expect(await total()).toEqual([3, 6000]);
  });

  it("R4: descrição que era só a sobra", async () => {
    await lancar({ descricao: "(Parcela )", parcelaN: 1, parcelaTotal: 3 });
    expect(await duplicatas(await ler([[INTER, "13 de jun. 2026 (Parcela 01 de 03) - R$ 20,00"]]))).toEqual([
      "Sem descrição",
    ]);
  });
});

describe("mês da parcela (055)", () => {
  it("CA16: o estorno não é referência", async () => {
    const rows = await ler([[INTER, ZETA, MANUAL]]);
    expect(opcoesDeMes(rows, 20, "ignore")).toEqual(["2026-04", "2026-05", "2026-06", "2026-07"]);
    await confirmar(rows, { mesFatura: "2026-06" });
    expect(await meses("LOJA ZETA")).toEqual([[3333, "2026-06", "despesa-a"]]);
  });

  it("CA17: parcela com + R$ entra como receita no mês da fatura", async () => {
    const rows = await ler(trocar(ZETA, ZETA.replace("R$", "+ R$")));
    await confirmar(rows, { estornoMode: "R" });
    expect(await meses("LOJA ZETA")).toEqual([[3333, "2026-06", "receita-a"]]);
    expect((await gravados()).find((l) => l.descricao === "LOJA ZETA")).toMatchObject({ parcelaN: 3, parcelaTotal: 12 });
  });

  it("ponto 2: linha do boleto não é referência, nem marcada", async () => {
    const rows = await ler([[INTER, ZETA, TITULO_BOLETO, "28/07/2026 BOLETO 249,28"]]);
    const marcadas = rows.map((r) => alternarLinha(r, true));
    for (const linhas of [rows, marcadas]) {
      expect(opcoesDeMes(linhas, 20, "ignore")).toEqual(["2026-04", "2026-05", "2026-06", "2026-07"]);
    }
  });
});

describe("outra conta", () => {
  it("CA18: B importa a sua, sem duplicata; com o cartão de A é 404", async () => {
    const rows = await ler(FATURA_I);
    await confirmar(rows);
    expect(await duplicatas(rows, "bx", "b")).toEqual([]);
    await expect(confirmar(rows, { conta: "b" })).rejects.toMatchObject({ status: 404, message: ERRO_CARTAO });
    expect(await total()).toEqual([6, 28928]);
    expect(await confirmar(rows, { conta: "b", cartaoId: "bx" })).toMatchObject({ imported: 6, duplicates: 0 });
    expect(await total("bx")).toEqual([6, 28928]);
    expect(await total()).toEqual([6, 28928]);
  });
});

it("a fatura I tem o cabeçalho em todas as páginas", () => {
  expect(FATURA_I.every((pagina) => pagina[0] === CABECALHO_I)).toBe(true);
});
