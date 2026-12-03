import type { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Db } from "@/db";
import { user } from "@/db/schema";
import { jsonError } from "@/lib/api-v1";
import { bancoDeTeste, contaDeTeste } from "@/test/banco";

const sessao = vi.hoisted(() => ({ requireApiSession: vi.fn() }));
vi.mock("@/lib/api-session", () => ({
  requireApiSession: sessao.requireApiSession,
  isApiError: (r: unknown) => r instanceof Response,
}));

import { GET, PUT } from "./route";

let db: Db;
let client: PGlite;

function pedido(corpo: unknown) {
  return new Request("http://localhost/api/v1/conta/tema", { method: "PUT", body: JSON.stringify(corpo) });
}

async function temaDe(id: string) {
  const [linha] = await db.select({ tema: user.tema }).from(user).where(eq(user.id, id));
  return linha?.tema;
}

beforeEach(async () => {
  ({ db, client } = await bancoDeTeste());
  await contaDeTeste(db, "a");
  await contaDeTeste(db, "b");
  sessao.requireApiSession.mockResolvedValue({ db, orcamento: { id: "a" }, userId: "user-a" });
});

afterEach(async () => {
  await client.close();
});

describe("/api/v1/conta/tema (068)", () => {
  it("conta nova começa no Claro (R2)", async () => {
    expect(await temaDe("user-a")).toBe("light");
    expect(await (await GET(new Request("http://localhost/api/v1/conta/tema"))).json()).toEqual({ tema: "light" });
  });

  it("grava a escolha só na conta da sessão (R3, CA8)", async () => {
    const resposta = await PUT(pedido({ tema: "dark" }));
    expect(resposta.status).toBe(200);
    expect(await resposta.json()).toEqual({ tema: "dark" });
    expect(await temaDe("user-a")).toBe("dark");
    expect(await temaDe("user-b")).toBe("light");
  });

  it("valor fora dos três é recusado e nada muda (CA8)", async () => {
    await PUT(pedido({ tema: "system" }));
    for (const corpo of [{ tema: "escuro" }, { tema: 1 }, {}, "x"]) {
      expect((await PUT(pedido(corpo))).status).toBe(400);
    }
    expect(await temaDe("user-a")).toBe("system");
  });

  it("sem sessão responde 401 (CA8)", async () => {
    sessao.requireApiSession.mockResolvedValue(jsonError(401, "Não autenticado"));
    expect((await PUT(pedido({ tema: "dark" }))).status).toBe(401);
    expect(await temaDe("user-a")).toBe("light");
  });
});
