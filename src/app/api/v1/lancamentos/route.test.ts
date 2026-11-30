import type { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Db } from "@/db";
import { cartoes, itens, lancamentos } from "@/db/schema";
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

describe("/api/v1/lancamentos (060)", () => {
  beforeEach(async () => {
    await contaDeTeste(db, "b");
    await db.insert(itens).values([
      { id: "item-b", orcamentoId: "b", tipo: "V", grupo: "Outros", nome: "Outros" },
      { id: "arquivado", orcamentoId: "a", tipo: "V", grupo: "Outros", nome: "Velho", arquivado: 1 },
    ]);
    await db.insert(cartoes).values([
      { id: "c20", orcamentoId: "a", apelido: "C20", diaFechamento: 20 },
      { id: "inativo", orcamentoId: "a", apelido: "Inativo", diaFechamento: 20, ativo: 0 },
      { id: "b20", orcamentoId: "b", apelido: "B20", diaFechamento: 20 },
    ]);
  });

  const postar = (corpo: Record<string, unknown> = {}) =>
    POST(
      new Request("http://localhost/api/v1/lancamentos", {
        method: "POST",
        body: JSON.stringify({
          itemId: "item",
          descricao: "ZETA",
          valorCentavos: 100000,
          dataISO: "2026-05-10",
          pagamento: "c20",
          parcelas: 10,
          ...corpo,
        }),
      }),
    );
  const gravados = async () =>
    (await db.select().from(lancamentos))
      .map((l) => [l.parcelaN, l.valorCentavos, l.competencia] as const)
      .sort((x, y) => (x[0] ?? 0) - (y[0] ?? 0));

  it("CA11: parcelaInicial 4 grava de 4/10 a 10/10", async () => {
    const resposta = await postar({ parcelaInicial: 4 });
    expect(resposta.status).toBe(201);
    expect(await resposta.json()).toMatchObject({ count: 7 });
    expect(await gravados()).toEqual([
      [4, 10000, "2026-08"],
      [5, 10000, "2026-09"],
      [6, 10000, "2026-10"],
      [7, 10000, "2026-11"],
      [8, 10000, "2026-12"],
      [9, 10000, "2027-01"],
      [10, 10000, "2027-02"],
    ]);
  });

  it("CA11: sem o campo, começa na 1", async () => {
    expect((await postar({ valorCentavos: 10000, parcelas: 3 })).status).toBe(201);
    expect(await gravados()).toEqual([
      [1, 3334, "2026-05"],
      [2, 3333, "2026-06"],
      [3, 3333, "2026-07"],
    ]);
  });

  it.each([0, 11, 2.5, "4", null])("CA11: parcelaInicial %j responde 400 e grava 0", async (parcelaInicial) => {
    expect((await postar({ parcelaInicial })).status).toBe(400);
    expect(await gravados()).toEqual([]);
  });

  it("CA9: no Pix, a parcela inicial é ignorada", async () => {
    expect((await postar({ pagamento: "pix", parcelaInicial: 4 })).status).toBe(201);
    expect(await gravados()).toEqual([[null, 100000, "2026-05"]]);
  });

  it.each([
    [{ itemId: "item-b" }, { itemId: "nao-existe" }],
    [{ pagamento: "b20" }, { pagamento: "nao-existe" }],
  ])("CA12: %o de B responde 404 com o corpo de um id inexistente", async (deB, inexistente) => {
    const [x, y] = [await postar(deB), await postar(inexistente)];
    expect([x.status, y.status]).toEqual([404, 404]);
    expect(await x.json()).toEqual(await y.json());
    expect(await gravados()).toEqual([]);
  });

  it.each([{ itemId: "arquivado" }, { pagamento: "inativo" }])("CA12: %o da própria conta responde 400", async (corpo) => {
    expect((await postar(corpo)).status).toBe(400);
    expect(await gravados()).toEqual([]);
  });

  it.each([1, 4, 10])("CA21: 9 centavos em 10x começando na %i responde 400", async (parcelaInicial) => {
    const resposta = await postar({ valorCentavos: 9, parcelaInicial });
    expect(resposta.status).toBe(400);
    expect(await resposta.json()).toEqual({ error: "O valor precisa ser de pelo menos R$ 0,01 por parcela." });
    expect(await gravados()).toEqual([]);
  });
});
