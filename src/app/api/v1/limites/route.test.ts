import type { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Db } from "@/db";
import { limitesAlerta } from "@/db/schema";
import { bancoDeTeste, contaDeTeste } from "@/test/banco";

const sessao = vi.hoisted(() => ({ requireApiSession: vi.fn() }));
vi.mock("@/lib/api-session", () => ({
  requireApiSession: sessao.requireApiSession,
  isApiError: (r: unknown) => r instanceof Response,
}));

import { GET, PUT } from "./route";

const CATS = JSON.stringify({ Habitação: 50 });
let db: Db;
let client: PGlite;

function pedido(corpo: object) {
  return new Request("http://localhost/api/v1/limites", { method: "PUT", body: JSON.stringify(corpo) });
}

beforeEach(async () => {
  ({ db, client } = await bancoDeTeste());
  await contaDeTeste(db, "a");
  await db.insert(limitesAlerta).values({ orcamentoId: "a", globalPct: 80, catsJson: CATS });
  sessao.requireApiSession.mockResolvedValue({ db, orcamento: { id: "a" }, userId: "user-a" });
});

afterEach(async () => {
  await client.close();
});

describe("/api/v1/limites (050 CA7)", () => {
  it("ignora cats, mesmo inválido, e grava o global", async () => {
    const resposta = await PUT(pedido({ globalPct: 70, cats: { Habitação: 150 } }));
    expect(resposta.status).toBe(200);
    expect(await resposta.json()).toEqual({ limites: { globalPct: 70 } });
    const [linha] = await db.select().from(limitesAlerta);
    expect(linha).toMatchObject({ globalPct: 70, catsJson: CATS });
  });

  it("a leitura não traz cats", async () => {
    const resposta = await GET(new Request("http://localhost/api/v1/limites?competencia=2026-11"));
    expect((await resposta.json()).limites).toEqual({ globalPct: 80 });
  });

  it("global fora da faixa não grava", async () => {
    expect((await PUT(pedido({ globalPct: 101 }))).status).toBe(400);
    const [linha] = await db.select().from(limitesAlerta);
    expect(linha?.globalPct).toBe(80);
  });
});
