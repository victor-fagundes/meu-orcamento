import type { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Db } from "@/db";
import { itens, lancamentos } from "@/db/schema";
import { bancoDeTeste, contaDeTeste } from "@/test/banco";

const sessao = vi.hoisted(() => ({ requireApiSession: vi.fn() }));
vi.mock("@/lib/api-session", () => ({
  requireApiSession: sessao.requireApiSession,
  isApiError: (r: unknown) => r instanceof Response,
}));

import { POST } from "./route";

let db: Db;
let client: PGlite;

beforeEach(async () => {
  ({ db, client } = await bancoDeTeste());
  await contaDeTeste(db, "a");
  await db.insert(itens).values({ id: "item", orcamentoId: "a", tipo: "V", grupo: "Alimentação", nome: "Mercado" });
  sessao.requireApiSession.mockResolvedValue({ db, orcamento: { id: "a" }, userId: "user-a" });
});

afterEach(async () => {
  await client.close();
});

describe("/api/v1/lancamentos (050 CA5)", () => {
  it.each([18640, 123456])("recebe %i centavos e grava o mesmo", async (valorCentavos) => {
    const resposta = await POST(
      new Request("http://localhost/api/v1/lancamentos", {
        method: "POST",
        body: JSON.stringify({ itemId: "item", valorCentavos, dataISO: "2026-11-12", pagamento: "pix" }),
      }),
    );
    expect(resposta.status).toBe(201);
    expect(await db.select().from(lancamentos)).toMatchObject([{ valorCentavos }]);
  });
});
