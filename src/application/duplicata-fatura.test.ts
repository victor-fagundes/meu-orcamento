import type { PGlite } from "@electric-sql/pglite";
import { sql } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db";
import { cartoes, itens, lancamentos } from "@/db/schema";
import type { PdfPreviewRow } from "@/domain/import-pdf";
import { aplicarValor } from "@/domain/import-pdf-valor";
import { bancoDeTeste, contaDeTeste } from "@/test/banco";
import { CABECALHO, FATURA_F, LINHAS_F, PAGINA_1 } from "../../e2e/apoio/fatura-f";
import { pdfComPaginas } from "../../e2e/apoio/pdf";
import { commitImportPdf, compararFatura, ERRO_CARTAO, ERRO_IMPORTACAO, lerFaturaPdf } from "./import-pdf";

const F1 = [[CABECALHO, ...PAGINA_1]];
const ZETA = "10/05/2026 LOJA ZETA";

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
    { id: "y", orcamentoId: "a", apelido: "Cartão Y", diaFechamento: 20 },
    { id: "bx", orcamentoId: "b", apelido: "Cartão de B", diaFechamento: 20 },
  ]);
});

afterEach(async () => {
  await client.close();
});

async function ler(paginas: readonly (readonly string[])[]): Promise<PdfPreviewRow[]> {
  const res = await lerFaturaPdf(new Uint8Array(pdfComPaginas(paginas)).buffer);
  if (!res.ok) throw new Error(res.error);
  return res.preview;
}

const lerLinhas = (...linhas: string[]) => ler([[CABECALHO, ...linhas]]);

type Opcoes = { cartaoId?: string; estornoMode?: "R" | "ignore"; conta?: string; mesFatura?: string };

function confirmar(rows: PdfPreviewRow[], { cartaoId = "x", estornoMode = "ignore", conta = "a", mesFatura }: Opcoes = {}) {
  return commitImportPdf(db, conta, { cartaoId, rows, estornoMode, mesFatura });
}

const comparar = (rows: PdfPreviewRow[], cartaoId = "x", conta = "a") =>
  compararFatura(db, conta, { cartaoId, rows });

async function gravados(cartaoId = "x") {
  const todos = await db.select().from(lancamentos);
  return todos.filter((l) => l.cartaoId === cartaoId);
}

async function total(cartaoId = "x") {
  const doCartao = await gravados(cartaoId);
  return [doCartao.length, doCartao.reduce((soma, l) => soma + l.valorCentavos, 0)];
}

async function lancar(patch: Partial<typeof lancamentos.$inferInsert> = {}) {
  await db.insert(lancamentos).values({
    id: crypto.randomUUID(),
    orcamentoId: "a",
    itemId: "despesa-a",
    cartaoId: "x",
    descricao: "UBER",
    valorCentavos: 2210,
    dataTransacao: "2026-05-11",
    competencia: "2026-05",
    meio: "cartao",
    ...patch,
  });
}

const trocar = (rows: PdfPreviewRow[], n: number, patch: Partial<PdfPreviewRow>) =>
  rows.map((r) => (r.n === n ? { ...r, ...patch } : r));

describe("mesma fatura, mesmo cartão", () => {
  it("CA1: marca as 7 e não grava nenhuma", async () => {
    const rows = await ler(FATURA_F);
    expect((await comparar(rows)).duplicatas).toEqual([]);
    expect(await confirmar(rows)).toEqual({ imported: 7, skipped: 1, rejected: 0, duplicates: 0 });
    expect(await comparar(rows)).toEqual({ duplicatas: [1, 2, 3, 4, 5, 6, 7], outroCartao: null });
    expect(await confirmar(rows)).toEqual({ imported: 0, skipped: 1, rejected: 0, duplicates: 7 });
    expect(await total()).toEqual([7, 152471]);
  });

  it("CA2: importar mesmo assim só o MERCADO ALFA", async () => {
    const rows = await ler(FATURA_F);
    await confirmar(rows);
    const forcada = trocar(rows, 1, { importarDuplicata: true });
    expect(await confirmar(forcada)).toEqual({ imported: 1, skipped: 1, rejected: 0, duplicates: 6 });
    expect(await total()).toEqual([8, 167561]);
  });
});

describe("outro cartão", () => {
  it("CA3: não é duplicata, avisa com o apelido e grava 7 em cada cartão", async () => {
    const rows = await ler(FATURA_F);
    await confirmar(rows);
    expect(await comparar(rows, "y")).toEqual({ duplicatas: [], outroCartao: "Cartão X" });
    expect((await confirmar(rows, { cartaoId: "y" })).imported).toBe(7);
    expect(await total("x")).toEqual([7, 152471]);
    expect(await total("y")).toEqual([7, 152471]);
  });

  it("CA3: só a página 1 em X não avisa em Y", async () => {
    await confirmar(await ler(F1));
    expect((await comparar(await ler(FATURA_F), "y")).outroCartao).toBeNull();
  });
});

describe("fatura parcialmente igual", () => {
  it("CA5: 4 duplicatas, 3 novas", async () => {
    await confirmar(await ler(F1));
    expect(await total()).toEqual([4, 24015]);
    const rows = await ler(FATURA_F);
    expect((await comparar(rows)).duplicatas).toEqual([1, 2, 3, 4]);
    expect(await confirmar(rows)).toEqual({ imported: 3, skipped: 1, rejected: 0, duplicates: 4 });
    expect(await total()).toEqual([7, 152471]);
  });

  it("CA6: um UBER manual", async () => {
    await lancar();
    const rows = await ler(F1);
    expect((await comparar(rows)).duplicatas).toEqual([3]);
    expect((await confirmar(rows)).imported).toBe(3);
    expect(await total()).toEqual([4, 24015]);
  });

  it.each([
    ["igual sem acento, caixa e espaços", {}, [2]],
    ["outro valor", { valorCentavos: 4506 }, []],
    ["outra data", { dataTransacao: "2026-05-12" }, []],
    ["PIX", { meio: "pix", cartaoId: null }, []],
  ])("CA7: %s", async (_, patch, esperado) => {
    await lancar({ descricao: " Padária BETA ", valorCentavos: 4505, ...patch });
    expect((await comparar(await ler(F1))).duplicatas).toEqual(esperado);
  });

  it("CA8: valor corrigido deixa de ser duplicata e volta a ser", async () => {
    const rows = await ler(FATURA_F);
    await confirmar(rows);
    const corrigida = rows.map((r) => (r.n === 1 ? aplicarValor(r, "150,91") : r));
    expect((await comparar(corrigida)).duplicatas).toEqual([2, 3, 4, 5, 6, 7]);
    const devolta = corrigida.map((r) => (r.n === 1 ? aplicarValor(r, "150,90") : r));
    expect((await comparar(devolta)).duplicatas).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect((await confirmar(corrigida)).imported).toBe(1);
    expect((await gravados()).map((l) => l.valorCentavos)).toContain(15091);
  });

  it("CA9: estorno não é duplicata da compra de mesmo valor", async () => {
    const rows = await lerLinhas("12/05/2026 LOJA -20,00", "12/05/2026 LOJA 20,00");
    expect((await confirmar(rows)).imported).toBe(1);
    expect((await comparar(rows)).duplicatas).toEqual([2]);
    expect(await confirmar(rows, { estornoMode: "R" })).toMatchObject({ imported: 1, duplicates: 1 });
    expect((await gravados()).map((l) => [l.itemId, l.valorCentavos])).toEqual([
      ["despesa-a", 2000],
      ["receita-a", 2000],
    ]);
  });

  it("estorno sem item de receita não é duplicata", async () => {
    await lancar({ descricao: "LOJA", valorCentavos: 2000, dataTransacao: "2026-05-12" });
    expect((await comparar(await lerLinhas("12/05/2026 LOJA -20,00"))).duplicatas).toEqual([]);
  });

  it("CA10: falha no meio da gravação desfaz só a importação nova", async () => {
    await confirmar(await ler(F1));
    await db.execute(sql`
      CREATE FUNCTION falha() RETURNS trigger AS $$
      BEGIN
        IF NEW.descricao = 'FARMACIA DELTA' THEN RAISE EXCEPTION 'falha forçada'; END IF;
        RETURN NEW;
      END $$ LANGUAGE plpgsql`);
    await db.execute(sql`CREATE TRIGGER falha BEFORE INSERT ON lancamentos FOR EACH ROW EXECUTE FUNCTION falha()`);
    await expect(confirmar(await ler(FATURA_F))).rejects.toThrow(ERRO_IMPORTACAO);
    expect(await total()).toEqual([4, 24015]);
  });

  it("linha ignorada que também é duplicata conta só como ignorada", async () => {
    const rows = await ler(FATURA_F);
    await confirmar(rows);
    expect(await confirmar(trocar(rows, 1, { ignore: true }))).toEqual({
      imported: 0,
      skipped: 2,
      rejected: 0,
      duplicates: 6,
    });
  });
});

describe("parcelas", () => {
  // Fatura só com a k/N pede o mês (055, R4).
  const JUNHO = { mesFatura: "2026-06" };
  const parcelas = async () =>
    (await gravados()).map((l) => [l.parcelaN, l.valorCentavos]).sort((a, b) => a[0]! - b[0]!);

  it("CA11: 2/3 já lançada, com tolerância de 2 centavos", async () => {
    await confirmar(await lerLinhas(`${ZETA} 01/03 33,34`));
    expect(await total()).toEqual([3, 10002]);
    expect((await comparar(await lerLinhas(`${ZETA} 02/03 33,33`))).duplicatas).toEqual([1]);
    expect((await comparar(await lerLinhas(`${ZETA} 02/03 33,31`))).duplicatas).toEqual([]);
  });

  it("CA12: 3/3 e à vista não são duplicata da 2/3", async () => {
    await confirmar(await lerLinhas(`${ZETA} 02/03 33,33`), JUNHO);
    expect((await comparar(await lerLinhas(`${ZETA} 03/03 33,33`))).duplicatas).toEqual([]);
    expect((await comparar(await lerLinhas(`${ZETA} 33,33`))).duplicatas).toEqual([]);
  });

  it("CA13: 1/3 depois da 2/3 grava só a 1/3 e a 3/3", async () => {
    await confirmar(await lerLinhas(`${ZETA} 02/03 33,33`), JUNHO);
    expect((await confirmar(await lerLinhas(`${ZETA} 01/03 33,34`))).imported).toBe(2);
    expect(await parcelas()).toEqual([
      [1, 3334],
      [2, 3333],
      [3, 3334],
    ]);
    expect(await total()).toEqual([3, 10001]);
  });

  it("CA18: fora de ordem, com próximas faturas ignoradas", async () => {
    await confirmar(await lerLinhas(`${ZETA} 02/03 33,33`), JUNHO);
    const rows = await lerLinhas(
      `${ZETA} 01/03 33,34`,
      "PRÓXIMAS FATURAS",
      `${ZETA} 02/03 33,33`,
      `${ZETA} 03/03 33,33`,
    );
    expect(rows.map((r) => r.ignore)).toEqual([false, true, true]);
    expect((await confirmar(rows)).imported).toBe(2);
    expect(await total()).toEqual([3, 10001]);
  });

  it("CA19: antecipadas na mesma fatura não dobram", async () => {
    const rows = await lerLinhas(`${ZETA} 01/03 33,34`, `${ZETA} 02/03 33,33`, `${ZETA} 03/03 33,33`);
    expect((await confirmar(rows)).imported).toBe(3);
    expect(await parcelas()).toEqual([
      [1, 3334],
      [2, 3333],
      [3, 3333],
    ]);
    expect(await total()).toEqual([3, 10000]);
  });

  it("CA19: desmarcada a 2/3, a 1/3 a gera", async () => {
    const rows = await lerLinhas(`${ZETA} 01/03 33,34`, `${ZETA} 02/03 33,33`, `${ZETA} 03/03 33,33`);
    await confirmar(trocar(rows, 2, { ignore: true }));
    expect(await parcelas()).toEqual([
      [1, 3334],
      [2, 3334],
      [3, 3333],
    ]);
    expect(await total()).toEqual([3, 10001]);
  });

  it("parcelas que faltam ficam no mês certo", async () => {
    await confirmar(await lerLinhas(`${ZETA} 02/03 33,33`), JUNHO);
    await confirmar(await lerLinhas(`${ZETA} 01/03 33,34`));
    const meses = (await gravados()).filter((l) => l.parcelaN !== 2).map((l) => [l.parcelaN, l.competencia]);
    expect(meses).toEqual([
      [1, "2026-05"],
      [3, "2026-07"],
    ]);
  });
});

describe("conta A e conta B", () => {
  it("CA14: B não vê marca nem aviso, e grava as suas 7", async () => {
    const rows = await ler(FATURA_F);
    await confirmar(rows);
    expect(await comparar(rows, "bx", "b")).toEqual({ duplicatas: [], outroCartao: null });
    expect((await confirmar(rows, { cartaoId: "bx", conta: "b" })).imported).toBe(7);
    expect(await total("bx")).toEqual([7, 152471]);
    expect(await total("x")).toEqual([7, 152471]);
    expect((await gravados("bx")).every((l) => l.orcamentoId === "b")).toBe(true);
  });

  it("CA15: B não usa o cartão de A", async () => {
    const rows = await ler(FATURA_F);
    await confirmar(rows);
    await expect(comparar(rows, "x", "b")).rejects.toMatchObject({ message: ERRO_CARTAO, status: 404 });
    await expect(confirmar(rows, { conta: "b" })).rejects.toMatchObject({ message: ERRO_CARTAO, status: 404 });
    expect(await total()).toEqual([7, 152471]);
  });

  it("cartão inativo responde 400 na comparação, como na confirmação", async () => {
    await db.update(cartoes).set({ ativo: 0 }).where(sql`id = 'y'`);
    const rows = await ler(F1);
    await expect(comparar(rows, "y")).rejects.toMatchObject({ message: ERRO_CARTAO, status: 400 });
    await expect(confirmar(rows, { cartaoId: "y" })).rejects.toMatchObject({ message: ERRO_CARTAO, status: 400 });
  });
});

describe("servidor decide", () => {
  it("CA16: duas confirmações juntas gravam uma vez (banco de teste, uma gravação por vez)", async () => {
    const rows = await ler(FATURA_F);
    await Promise.all([confirmar(rows), confirmar(rows)]);
    expect(await total()).toEqual([LINHAS_F.length, 152471]);
  });
});
