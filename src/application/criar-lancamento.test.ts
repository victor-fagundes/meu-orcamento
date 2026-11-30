import type { PGlite } from "@electric-sql/pglite";
import { eq, sql } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db";
import { cartoes, itens, lancamentos } from "@/db/schema";
import { bancoDeTeste, contaDeTeste } from "@/test/banco";
import { CABECALHO } from "../../e2e/apoio/fatura-f";
import { pdfComPaginas } from "../../e2e/apoio/pdf";
import { exportOrcamentoCsv, exportOrcamentoJson } from "./export-orcamento";
import { commitImportPdf, lerFaturaPdf } from "./import-pdf";
import { createLancamentos, deleteLancamentos, restoreLancamentos, updateLancamento } from "./lancamentos";

/** 060: compra parcelada em andamento, do registro à mão até o banco. */

type Linha = typeof lancamentos.$inferSelect;
type Entrada = Parameters<typeof createLancamentos>[2];

let db: Db;
let client: PGlite;

beforeEach(async () => {
  ({ db, client } = await bancoDeTeste());
  for (const conta of ["a", "b"]) {
    await contaDeTeste(db, conta);
    await db.insert(itens).values([
      { id: `despesa-${conta}`, orcamentoId: conta, tipo: "V", grupo: "Outros", nome: "Outros" },
      { id: `arquivado-${conta}`, orcamentoId: conta, tipo: "V", grupo: "Casa", nome: "Velho", arquivado: 1 },
    ]);
  }
  await db.insert(cartoes).values([
    { id: "c20", orcamentoId: "a", apelido: "C20", diaFechamento: 20 },
    { id: "c5", orcamentoId: "a", apelido: "C5", diaFechamento: 5 },
    { id: "cs", orcamentoId: "a", apelido: "CS", diaFechamento: null },
    { id: "inativo", orcamentoId: "a", apelido: "Inativo", diaFechamento: 20, ativo: 0 },
    { id: "b20", orcamentoId: "b", apelido: "B20", diaFechamento: 20 },
  ]);
});

afterEach(async () => {
  await client.close();
});

async function todas(conta = "a"): Promise<Linha[]> {
  const linhas = await db.select().from(lancamentos).where(eq(lancamentos.orcamentoId, conta));
  return linhas.sort((x, y) => (x.parcelaN ?? 0) - (y.parcelaN ?? 0));
}

/** Z4: ZETA, R$ 1.000,00 em 10×, 10/05/2026, começa na 4, no C20. */
const Z4: Entrada = {
  itemId: "despesa-a",
  descricao: "ZETA",
  valorBRL: "1000.00",
  dataISO: "2026-05-10",
  pagamento: "c20",
  parcelas: 10,
  parcelaInicial: 4,
};
const criar = (extra: Partial<Entrada> = {}) => createLancamentos(db, "a", { ...Z4, ...extra });
async function gravar(extra: Partial<Entrada> = {}): Promise<Linha[]> {
  const res = await criar(extra);
  if (!res.ok) throw new Error(res.error);
  return todas();
}
const numeros = (linhas: Linha[]) => linhas.map((l) => `${l.parcelaN}/${l.parcelaTotal}`);
const meses = (linhas: Linha[]) => linhas.map((l) => l.competencia);
const soma = (linhas: Linha[]) => linhas.reduce((total, l) => total + l.valorCentavos, 0);
const SETE_MESES = ["2026-08", "2026-09", "2026-10", "2026-11", "2026-12", "2027-01", "2027-02"];

describe("valores e meses", () => {
  it("CA1: 4/10 a 10/10, um grupo, data da compra", async () => {
    const linhas = await gravar();
    expect(numeros(linhas)).toEqual(["4/10", "5/10", "6/10", "7/10", "8/10", "9/10", "10/10"]);
    expect(meses(linhas)).toEqual(SETE_MESES);
    expect(linhas.map((l) => l.valorCentavos)).toEqual(Array(7).fill(10000));
    expect(soma(linhas)).toBe(70000);
    expect(new Set(linhas.map((l) => l.dataTransacao))).toEqual(new Set(["2026-05-10"]));
    expect(new Set(linhas.map((l) => l.grupoParcelaId)).size).toBe(1);
    expect(linhas[0]?.grupoParcelaId).toBeTruthy();
  });

  it.each([
    ["c5", "2026-05-10", "2026-09", "2027-03"],
    ["cs", "2026-05-10", "2026-08", "2027-02"],
    ["c20", "2026-05-19", "2026-08", "2027-02"],
    ["c20", "2026-05-20", "2026-09", "2027-03"],
    ["c20", "2026-12-25", "2027-04", "2027-10"],
  ])("CA2 e CA3: %s com %s vai de %s a %s", async (pagamento, dataISO, primeiro, ultimo) => {
    const linhas = await gravar({ pagamento, dataISO });
    expect([linhas.length, linhas[0]?.competencia, linhas.at(-1)?.competencia]).toEqual([7, primeiro, ultimo]);
  });

  it("CA4: o resto fica nas primeiras da compra", async () => {
    const linhas = await gravar({ valorBRL: "100.00", parcelas: 6 });
    expect(linhas.map((l) => [l.valorCentavos, l.competencia])).toEqual([
      [1667, "2026-08"],
      [1666, "2026-09"],
      [1666, "2026-10"],
    ]);
    expect(soma(linhas)).toBe(4999);
  });

  it("CA5: só a 10/10, ainda parcela", async () => {
    const linhas = await gravar({ parcelaInicial: 10 });
    expect(numeros(linhas)).toEqual(["10/10"]);
    expect(linhas[0]).toMatchObject({ valorCentavos: 10000, competencia: "2027-02" });
  });

  it.each([1, undefined])("CA6: começando na %s, como hoje", async (parcelaInicial) => {
    const linhas = await gravar({ valorBRL: "100.00", parcelas: 3, parcelaInicial });
    expect(linhas.map((l) => [l.parcelaN, l.valorCentavos, l.competencia])).toEqual([
      [1, 3334, "2026-05"],
      [2, 3333, "2026-06"],
      [3, 3333, "2026-07"],
    ]);
  });

  it("CA6: 1× é à vista, sem parcela nem grupo", async () => {
    const [unica] = await gravar({ valorBRL: "100.00", parcelas: 1, parcelaInicial: 1 });
    expect(unica).toMatchObject({ parcelaN: null, parcelaTotal: null, grupoParcelaId: null, valorCentavos: 10000 });
  });

  it("CA7: mudar o fechamento não move o gravado", async () => {
    const antes = await gravar();
    await db.update(cartoes).set({ diaFechamento: 5 }).where(eq(cartoes.id, "c20"));
    expect(await todas()).toEqual(antes);
  });
});

describe("erros", () => {
  it("CA9: Pix ignora parcelas e parcela inicial", async () => {
    const linhas = await gravar({ pagamento: "pix" });
    expect(linhas).toHaveLength(1);
    expect(linhas[0]).toMatchObject({ valorCentavos: 100000, competencia: "2026-05", parcelaN: null, grupoParcelaId: null });
  });

  it("CA10: falha na terceira parcela não grava nenhuma; repetir grava 7", async () => {
    await db.execute(sql`
      CREATE FUNCTION falha() RETURNS trigger AS $$
      BEGIN
        IF NEW.parcela_n = 6 THEN RAISE EXCEPTION 'falha forçada'; END IF;
        RETURN NEW;
      END $$ LANGUAGE plpgsql`);
    await db.execute(sql`CREATE TRIGGER falha BEFORE INSERT ON lancamentos FOR EACH ROW EXECUTE FUNCTION falha()`);
    await expect(criar()).rejects.toThrow();
    expect(await todas()).toEqual([]);
    await db.execute(sql`DROP TRIGGER falha ON lancamentos`);
    expect(await gravar()).toHaveLength(7);
  });

  it.each([
    [{ itemId: "despesa-b" }, { itemId: "nao-existe" }],
    [{ pagamento: "b20" }, { pagamento: "nao-existe" }],
  ])("CA12: %o de B responde como inexistente e nada é gravado", async (deB, inexistente) => {
    const recusa = await criar(deB);
    expect(recusa).toMatchObject({ ok: false, code: "nao_encontrado" });
    expect(recusa).toEqual(await criar(inexistente));
    expect([await todas("a"), await todas("b")]).toEqual([[], []]);
  });

  it.each([{ itemId: "arquivado-a" }, { pagamento: "inativo" }])("CA12: %o da própria conta é recusa comum", async (extra) => {
    const recusa = await criar(extra);
    expect(recusa.ok).toBe(false);
    expect(recusa).not.toHaveProperty("code");
    expect(await todas()).toEqual([]);
  });

  it.each([1, 4, 10])("CA21: 9 centavos em 10× começando na %s grava 0", async (parcelaInicial) => {
    expect(await criar({ valorBRL: "0.09", parcelaInicial })).toMatchObject({ ok: false });
    expect(await todas()).toEqual([]);
  });

  it("CA21: 10 centavos em 10× grava 7 de 1; 1 centavo à vista grava", async () => {
    const linhas = await gravar({ valorBRL: "0.10" });
    expect(linhas.map((l) => l.valorCentavos)).toEqual(Array(7).fill(1));
    await db.delete(lancamentos);
    expect(await gravar({ valorBRL: "0.01", parcelas: 1, parcelaInicial: 1 })).toMatchObject([{ valorCentavos: 1 }]);
  });
});

describe("com o que já existe", () => {
  const editar = (linha: Linha, scope: "one" | "future") =>
    updateLancamento(db, "a", {
      id: linha.id,
      itemId: linha.itemId,
      descricao: linha.descricao,
      valorBRL: "120.00",
      dataISO: linha.dataTransacao,
      pagamento: "c20",
      scope,
    });

  it.each([
    ["future", 84000],
    ["one", 72000],
  ] as const)("CA13: editar a 4/10, %s, soma %i sem mudar mês nem data", async (scope, total) => {
    const antes = await gravar();
    expect(await editar(antes[0]!, scope)).toMatchObject({ ok: true });
    const depois = await todas();
    expect(soma(depois)).toBe(total);
    expect(depois.map((l) => [l.competencia, l.dataTransacao])).toEqual(antes.map((l) => [l.competencia, l.dataTransacao]));
  });

  it.each([
    ["future", 6],
    ["all", 7],
  ] as const)("CA14: excluir a 5/10, %s, tira %i e o desfazer devolve igual", async (scope, quantidade) => {
    const antes = await gravar();
    const res = await deleteLancamentos(db, "a", { id: antes[1]!.id, scope });
    if (!res.ok) throw new Error(res.error);
    expect(res.count).toBe(quantidade);
    expect(await todas()).toHaveLength(7 - quantidade);
    await restoreLancamentos(db, "a", res.removed);
    const semHora = (linhas: Linha[]) => linhas.map((l) => ({ ...l, updatedAt: null }));
    expect(semHora(await todas())).toEqual(semHora(antes));
  });

  async function importar(linhasDaFatura: string[], mesFatura?: string) {
    const leitura = await lerFaturaPdf(new Uint8Array(pdfComPaginas([[CABECALHO, ...linhasDaFatura]])).buffer);
    if (!leitura.ok) throw new Error(leitura.error);
    return commitImportPdf(db, "a", { cartaoId: "c20", rows: leitura.preview, estornoMode: "ignore", mesFatura });
  }

  it("CA15: a fatura reconhece a 4/10 lançada à mão", async () => {
    await gravar();
    expect(await importar(["10/08/2026 MERCADO ALFA 150,90", "10/05/2026 ZETA 04/10 100,00"])).toMatchObject({
      imported: 1,
      duplicates: 1,
    });
    const linhas = await todas();
    expect(linhas.filter((l) => l.descricao === "ZETA")).toHaveLength(7);
    expect(linhas.filter((l) => l.descricao !== "ZETA")).toMatchObject([{ descricao: "MERCADO ALFA", valorCentavos: 15090 }]);
  });

  it("CA15: a 1/10 importada depois grava só da 1 à 3", async () => {
    await gravar();
    await importar(["10/05/2026 ZETA 01/10 100,00"]);
    const linhas = await todas();
    expect(numeros(linhas)).toEqual(["1/10", "2/10", "3/10", "4/10", "5/10", "6/10", "7/10", "8/10", "9/10", "10/10"]);
    expect(meses(linhas)).toEqual(["2026-05", "2026-06", "2026-07", ...SETE_MESES]);
    expect(soma(linhas)).toBe(100000);
  });

  it("CA16: com a 4/10 importada, começar na 5 não mexe nela", async () => {
    await importar(["10/08/2026 MERCADO ALFA 150,90", "10/05/2026 ZETA 04/10 100,00"]);
    const importada = (await todas()).find((l) => l.descricao === "ZETA");
    expect(importada).toMatchObject({ parcelaN: 4, competencia: "2026-08" });
    await gravar({ parcelaInicial: 5 });
    const zeta = (await todas()).filter((l) => l.descricao === "ZETA");
    expect(numeros(zeta)).toEqual(["4/10", "5/10", "6/10", "7/10", "8/10", "9/10", "10/10"]);
    expect(meses(zeta)).toEqual(SETE_MESES);
    expect(zeta[0]).toEqual(importada);
  });

  it("CA17: exportar traz os 7 com número, total e centavos", async () => {
    await gravar();
    const arquivo = await exportOrcamentoJson(db, "a");
    if (!arquivo.ok) throw new Error("sem arquivo");
    const { lancamentos: exportados } = JSON.parse(arquivo.content) as {
      lancamentos: { parcelaN: number; parcelaTotal: number; valorCentavos: number }[];
    };
    expect(exportados.map((l) => l.parcelaN).sort((x, y) => x - y)).toEqual([4, 5, 6, 7, 8, 9, 10]);
    expect(exportados.every((l) => l.parcelaTotal === 10 && l.valorCentavos === 10000)).toBe(true);
    const csv = await exportOrcamentoCsv(db, "a");
    if (!csv.ok) throw new Error("sem csv");
    expect(csv.content.split("\n").filter((l) => l.includes("ZETA") && l.includes(",10000,"))).toHaveLength(7);
  });
});
