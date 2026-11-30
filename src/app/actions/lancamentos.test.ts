import type { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Db } from "@/db";
import { cartoes, itens, lancamentos } from "@/db/schema";
import { createLancamentos } from "@/application/lancamentos";
import { bancoDeTeste, contaDeTeste } from "@/test/banco";

const sessao = vi.hoisted(() => ({ requireSessionOrcamento: vi.fn() }));
vi.mock("@/lib/session", () => ({ requireSessionOrcamento: sessao.requireSessionOrcamento }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/telemetry", () => ({ track: vi.fn() }));

import { criarLancamentoAction, editarLancamentoAction, excluirLancamentoAction } from "./lancamentos";

/** 057: a ação do site, na conta A. */

let db: Db;
let client: PGlite;

beforeEach(async () => {
  ({ db, client } = await bancoDeTeste());
  for (const conta of ["a", "b"]) {
    await contaDeTeste(db, conta);
    await db.insert(itens).values({ id: `item-${conta}`, orcamentoId: conta, tipo: "V", grupo: "Outros", nome: "Outros" });
    await db.insert(cartoes).values({ id: `c20-${conta}`, orcamentoId: conta, apelido: "C20", diaFechamento: 20 });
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
  sessao.requireSessionOrcamento.mockResolvedValue({ db, orcamento: { id: "a" } });
});

afterEach(async () => {
  await client.close();
});

async function da(conta: string) {
  const linhas = await db.select().from(lancamentos).where(eq(lancamentos.orcamentoId, conta));
  return linhas.sort((x, y) => (x.parcelaN ?? 0) - (y.parcelaN ?? 0));
}

const editar = (id: string, scope: "one" | "future") =>
  editarLancamentoAction({ id, itemId: "item-a", descricao: "X", valorBRL: "40,00", dataISO: "2026-05-10", pagamento: "c20-a", scope });

describe("criar (060)", () => {
  const criar = (extra: { itemId?: string; pagamento?: string } = {}) =>
    criarLancamentoAction({
      itemId: "item-a",
      descricao: "Y",
      valorBRL: "1000,00",
      dataISO: "2026-05-10",
      pagamento: "c20-a",
      parcelas: 10,
      parcelaInicial: 4,
      ...extra,
    });

  it("R7: o site grava da 4/10 à 10/10", async () => {
    expect(await criar()).toEqual({ ok: true, count: 7 });
    expect((await da("a")).filter((l) => l.descricao === "Y").map((l) => l.parcelaN)).toEqual([4, 5, 6, 7, 8, 9, 10]);
  });

  it.each([
    [{ itemId: "item-b" }, { itemId: "nao-existe" }],
    [{ pagamento: "c20-b" }, { pagamento: "nao-existe" }],
  ])("CA12: %o de B responde como um id inexistente e nada é gravado", async (deB, inexistente) => {
    const antes = [await da("a"), await da("b")];
    const resposta = await criar(deB);
    expect(resposta.ok).toBe(false);
    expect(resposta).toEqual(await criar(inexistente));
    expect([await da("a"), await da("b")]).toEqual(antes);
  });
});

describe("ações de Lançamentos (057)", () => {
  it.each(["one", "future"] as const)("CA19: editar o de B responde como um id inexistente (%s)", async (scope) => {
    const antes = await da("b");
    const resposta = await editar(antes[1]!.id, scope);
    expect(resposta.ok).toBe(false);
    expect(resposta).toEqual(await editar("nao-existe", scope));
    expect(await da("b")).toEqual(antes);
  });

  it.each(["one", "future", "all"] as const)("CA24: excluir o de B responde como um id inexistente (%s)", async (scope) => {
    const antes = await da("b");
    const resposta = await excluirLancamentoAction({ id: antes[1]!.id, scope });
    expect(resposta.ok).toBe(false);
    expect(resposta).toEqual(await excluirLancamentoAction({ id: "nao-existe", scope }));
    expect(await da("b")).toEqual(antes);
  });

  it("R8: editar devolve o mês gravado", async () => {
    const [, segunda] = await da("a");
    expect(await editar(segunda!.id, "one")).toEqual({ ok: true, affected: 1, competencia: "2026-06" });
  });
});
