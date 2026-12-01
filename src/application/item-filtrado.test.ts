import type { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db";
import { itens } from "@/db/schema";
import { bancoDeTeste, contaDeTeste } from "@/test/banco";
import { buscarItemFiltrado } from "./itens";

/** 053, R4: o nome do item filtrado só sai da conta da sessão. */

let db: Db;
let client: PGlite;

beforeEach(async () => {
  ({ db, client } = await bancoDeTeste());
  for (const conta of ["a", "b"]) {
    await contaDeTeste(db, conta);
    await db.insert(itens).values([
      { id: `mercado-${conta}`, orcamentoId: conta, tipo: "V", grupo: "Casa", nome: `Mercado ${conta}` },
      { id: `velho-${conta}`, orcamentoId: conta, tipo: "V", grupo: "Casa", nome: `Velho ${conta}`, arquivado: 1 },
    ]);
  }
});

afterEach(async () => {
  await client.close();
});

describe("buscarItemFiltrado", () => {
  it("traz o item da conta, inclusive arquivado", async () => {
    expect(await buscarItemFiltrado(db, "a", "mercado-a")).toEqual({ id: "mercado-a", nome: "Mercado a" });
    expect(await buscarItemFiltrado(db, "a", "velho-a")).toEqual({ id: "velho-a", nome: "Velho a" });
  });

  it("não traz o de outra conta, o inexistente nem o vazio", async () => {
    expect(await buscarItemFiltrado(db, "a", "mercado-b")).toBeNull();
    expect(await buscarItemFiltrado(db, "a", "nada")).toBeNull();
    expect(await buscarItemFiltrado(db, "a", undefined)).toBeNull();
  });
});
