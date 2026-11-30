import type { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db";
import { cartoes, itens, lancamentos } from "@/db/schema";
import type { PdfPreviewRow } from "@/domain/import-pdf";
import { aplicarValor } from "@/domain/import-pdf-valor";
import { bancoDeTeste, contaDeTeste } from "@/test/banco";
import { sql } from "drizzle-orm";
import { commitImportPdf, ERRO_IMPORTACAO } from "./import-pdf";

let db: Db;
let client: PGlite;

beforeEach(async () => {
  ({ db, client } = await bancoDeTeste());
  await contaDeTeste(db, "a");
  await contaDeTeste(db, "b");
  await db.insert(cartoes).values({ id: "cartao", orcamentoId: "a", apelido: "Nubank", diaFechamento: 2 });
  await db.insert(itens).values([
    { id: "despesa", orcamentoId: "a", tipo: "V", grupo: "Outros", nome: "Outros" },
    { id: "receita", orcamentoId: "a", tipo: "R", grupo: "Outros", nome: "Outros" },
  ]);
});

afterEach(async () => {
  await client.close();
});

function linha(patch: Partial<PdfPreviewRow> = {}): PdfPreviewRow {
  return {
    n: 1,
    ok: true,
    dt: "2026-11-12",
    desc: "Mercado",
    valCents: 18640,
    totalCents: 18640,
    parcelaN: null,
    parcelaTotal: null,
    estorno: false,
    ignore: false,
    itemId: null,
    itemHint: "Outros",
    ...patch,
  };
}

async function importar(rows: PdfPreviewRow[], estornoMode: "R" | "ignore" = "ignore") {
  return commitImportPdf(db, "a", { cartaoId: "cartao", rows, estornoMode });
}

describe("importar fatura", () => {
  it("CA1: grava 123456 centavos", async () => {
    await importar([aplicarValor(linha(), "1.234,56")]);
    const gravados = await db.select().from(lancamentos);
    expect(gravados.map((l) => l.valorCentavos)).toEqual([123456]);
  });

  it("CA3: estorno entra como receita de 4000 ou é ignorado", async () => {
    const estorno = aplicarValor(linha(), "-40,00");
    expect(await importar([estorno], "ignore")).toEqual({ imported: 0, skipped: 1, rejected: 0, duplicates: 0 });
    expect(await db.select().from(lancamentos)).toHaveLength(0);
    await importar([estorno], "R");
    expect(await db.select().from(lancamentos)).toMatchObject([{ valorCentavos: 4000, itemId: "receita" }]);
  });

  it("CA4: a inválida conta como ignorada; corrigida, entra", async () => {
    const invalida = aplicarValor(linha({ n: 2 }), "abc");
    expect(await importar([linha(), invalida])).toEqual({ imported: 1, skipped: 1, rejected: 0, duplicates: 0 });
    await db.delete(lancamentos);
    expect(await importar([linha(), aplicarValor(invalida, "10,00")])).toEqual({
      imported: 2,
      skipped: 0,
      rejected: 0,
      duplicates: 0,
    });
  });

  function linhas(total: number): PdfPreviewRow[] {
    return Array.from({ length: total }, (_, i) =>
      linha({ n: i + 1, desc: `COMPRA ${i + 1}`, valCents: i + 1, totalCents: i + 1 }),
    );
  }

  it("T7a: falha na linha 150 de 301 não grava nenhuma", async () => {
    await db.execute(sql`
      CREATE FUNCTION falha_150() RETURNS trigger AS $$
      BEGIN
        IF NEW.descricao = 'COMPRA 150' THEN RAISE EXCEPTION 'falha forçada'; END IF;
        RETURN NEW;
      END $$ LANGUAGE plpgsql`);
    await db.execute(sql`CREATE TRIGGER falha BEFORE INSERT ON lancamentos FOR EACH ROW EXECUTE FUNCTION falha_150()`);
    await expect(importar(linhas(301))).rejects.toThrow(ERRO_IMPORTACAO);
    expect(await db.select().from(lancamentos)).toHaveLength(0);

    await db.execute(sql`DROP TRIGGER falha ON lancamentos`);
    expect(await importar(linhas(301))).toEqual({ imported: 301, skipped: 0, rejected: 0, duplicates: 0 });
    const gravados = await db.select().from(lancamentos);
    expect(gravados).toHaveLength(301);
    expect(gravados.reduce((total, l) => total + l.valorCentavos, 0)).toBe(45451);
  });

  it("T7a: linha marcada que não pode ser gravada também desfaz tudo", async () => {
    await expect(importar([linha(), linha({ n: 2, dt: null })])).rejects.toThrow(ERRO_IMPORTACAO);
    expect(await db.select().from(lancamentos)).toHaveLength(0);
  });

  it("052 CA11: IOF ignorada não grava; marcada, entra com 320", async () => {
    const iof = linha({ desc: "IOF", valCents: 320, totalCents: 320, ignore: true });
    expect(await importar([iof])).toEqual({ imported: 0, skipped: 1, rejected: 0, duplicates: 0 });
    await importar([{ ...iof, ignore: false }]);
    expect(await db.select().from(lancamentos)).toMatchObject([{ valorCentavos: 320 }]);
  });

  it("052 R7: parcela 1/3 continua gerando as 3 parcelas", async () => {
    await importar([linha({ valCents: 1000, totalCents: 1000, parcelaN: 1, parcelaTotal: 3 })]);
    const gravados = await db.select().from(lancamentos);
    expect(gravados.map((l) => l.valorCentavos)).toEqual([1000, 1000, 1000]);
    expect(new Set(gravados.map((l) => l.grupoParcelaId)).size).toBe(1);
  });

  it("outra conta não usa o cartão", async () => {
    await expect(
      commitImportPdf(db, "b", { cartaoId: "cartao", rows: [linha()], estornoMode: "R" }),
    ).rejects.toThrow("Cartão inválido ou inativo.");
    expect(await db.select().from(lancamentos)).toHaveLength(0);
  });
});
