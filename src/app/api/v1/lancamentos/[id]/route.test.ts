import type { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Db } from "@/db";
import { cartoes, itens, lancamentos } from "@/db/schema";
import { createLancamentos } from "@/application/lancamentos";
import { bancoDeTeste, contaDeTeste } from "@/test/banco";

const sessao = vi.hoisted(() => ({ requireApiSession: vi.fn() }));
vi.mock("@/lib/api-session", () => ({
  requireApiSession: sessao.requireApiSession,
  isApiError: (r: unknown) => r instanceof Response,
}));

import { DELETE, PATCH } from "./route";

let db: Db;
let client: PGlite;

beforeEach(async () => {
  ({ db, client } = await bancoDeTeste());
  for (const conta of ["a", "b"]) {
    await contaDeTeste(db, conta);
    await db.insert(itens).values([
      { id: `item-${conta}`, orcamentoId: conta, tipo: "V", grupo: "Outros", nome: "Outros" },
      { id: `arquivado-${conta}`, orcamentoId: conta, tipo: "V", grupo: "Outros", nome: "Velho", arquivado: 1 },
    ]);
    await db.insert(cartoes).values([
      { id: `c20-${conta}`, orcamentoId: conta, apelido: "C20", diaFechamento: 20 },
      { id: `inativo-${conta}`, orcamentoId: conta, apelido: "Inativo", diaFechamento: 20, ativo: 0 },
    ]);
    const res = await createLancamentos(db, conta, {
      itemId: `item-${conta}`,
      descricao: "ZETA",
      valorBRL: "100,00",
      dataISO: "2026-05-10",
      pagamento: `c20-${conta}`,
      parcelas: 3,
    });
    if (!res.ok) throw new Error(res.error);
  }
  // P (055, CA1): 02/03 importada sozinha, sem grupo.
  await db.insert(lancamentos).values({
    id: "p",
    orcamentoId: "a",
    itemId: "item-a",
    cartaoId: "c20-a",
    descricao: "LOJA ZETA",
    valorCentavos: 3333,
    dataTransacao: "2026-05-10",
    competencia: "2026-06",
    meio: "cartao",
    parcelaN: 2,
    parcelaTotal: 3,
  });
  sessao.requireApiSession.mockResolvedValue({ db, orcamento: { id: "a" }, userId: "user-a" });
});

afterEach(async () => {
  await client.close();
});

const ctx = (id: string) => ({ params: Promise.resolve({ id }) });

const patch = (id: string, corpo: Record<string, unknown> = {}) =>
  PATCH(
    new Request(`http://localhost/api/v1/lancamentos/${id}`, {
      method: "PATCH",
      body: JSON.stringify({
        itemId: "item-a",
        descricao: "X",
        valorCentavos: 4000,
        dataISO: "2026-05-10",
        pagamento: "c20-a",
        ...corpo,
      }),
    }),
    ctx(id),
  );

const excluir = (id: string, scope: string) =>
  DELETE(new Request(`http://localhost/api/v1/lancamentos/${id}?scope=${scope}`, { method: "DELETE" }), ctx(id));

async function da(conta: string) {
  const linhas = await db.select().from(lancamentos).where(eq(lancamentos.orcamentoId, conta));
  return linhas.sort((x, y) => x.id.localeCompare(y.id));
}

async function parcela(conta: string, n: number) {
  const achada = (await da(conta)).find((l) => l.grupoParcelaId && l.parcelaN === n);
  if (!achada) throw new Error("sem parcela");
  return achada;
}

describe("PATCH /api/v1/lancamentos/[id] (057)", () => {
  it.each(["one", "future"])("CA19: lançamento de B responde 404 com o corpo de um id inexistente (%s)", async (scope) => {
    const antes = await da("b");
    const deB = await patch((await parcela("b", 2)).id, { scope });
    const inexistente = await patch("nao-existe", { scope });
    expect([deB.status, inexistente.status]).toEqual([404, 404]);
    expect(await deB.json()).toEqual(await inexistente.json());
    expect(await da("b")).toEqual(antes);
  });

  it.each([{ itemId: "item-b" }, { pagamento: "c20-b" }])("CA20: %o de B responde 404", async (corpo) => {
    const antes = await da("a");
    expect((await patch("p", corpo)).status).toBe(404);
    expect(await da("a")).toEqual(antes);
  });

  it.each([{ itemId: "arquivado-a" }, { pagamento: "inativo-a" }])("CA20: %o de A responde 400", async (corpo) => {
    const antes = await da("a");
    expect((await patch("p", corpo)).status).toBe(400);
    expect(await da("a")).toEqual(antes);
  });

  it("CA20: manter o item arquivado e o cartão inativo da linha grava", async () => {
    await db.update(itens).set({ arquivado: 1 }).where(eq(itens.id, "item-a"));
    await db.update(cartoes).set({ ativo: 0 }).where(eq(cartoes.id, "c20-a"));
    expect((await patch("p")).status).toBe(200);
    expect((await da("a")).find((l) => l.id === "p")).toMatchObject({
      valorCentavos: 4000,
      competencia: "2026-06",
      itemId: "item-a",
      cartaoId: "c20-a",
    });
  });

  it("CA21: sem scope altera só esta, no mesmo mês", async () => {
    const resposta = await patch("p");
    expect(resposta.status).toBe(200);
    expect(await resposta.json()).toMatchObject({ affected: 1, competencia: "2026-06" });
    const { id } = await parcela("a", 2);
    expect((await patch(id)).status).toBe(200);
    expect(await parcela("a", 2)).toMatchObject({ valorCentavos: 4000, competencia: "2026-06" });
    expect(await parcela("a", 3)).toMatchObject({ valorCentavos: 3333, competencia: "2026-07" });
  });
});

describe("DELETE /api/v1/lancamentos/[id] (057)", () => {
  it.each(["one", "future", "all"])("CA24: lançamento de B responde 404 com o corpo de um id inexistente (%s)", async (scope) => {
    const antes = await da("b");
    const deB = await excluir((await parcela("b", 2)).id, scope);
    const inexistente = await excluir("nao-existe", scope);
    expect([deB.status, inexistente.status]).toEqual([404, 404]);
    expect(await deB.json()).toEqual(await inexistente.json());
    expect(await da("b")).toEqual(antes);
  });

  it.each([
    ["one", 1],
    ["future", 2],
    ["all", 3],
  ])("CA24: o próprio responde como antes (%s)", async (scope, count) => {
    const resposta = await excluir((await parcela("a", 2)).id, scope);
    expect(resposta.status).toBe(200);
    const corpo = await resposta.json();
    expect(Object.keys(corpo).sort()).toEqual(["count", "ok", "removed"]);
    expect([corpo.ok, corpo.count, corpo.removed.length]).toEqual([true, count, count]);
    expect(await da("a")).toHaveLength(4 - count);
  });
});
