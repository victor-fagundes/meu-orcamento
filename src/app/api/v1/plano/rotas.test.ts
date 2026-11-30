import { beforeAll, beforeEach, expect, it, vi } from "vitest";
import { copiarAnoAction, salvarPlanoAction } from "@/app/actions/plano";
import { lerPlanos } from "@/application/plano";
import type { Db } from "@/db";
import { itens, planos, user } from "@/db/schema";
import { bancoDeTeste, contaDeTeste } from "@/test/banco";

const sessao = vi.hoisted(() => ({ requireApiSession: vi.fn(), requireSessionOrcamento: vi.fn() }));
vi.mock("@/lib/api-session", () => ({
  requireApiSession: sessao.requireApiSession,
  isApiError: (r: unknown) => r instanceof Response,
}));
vi.mock("@/lib/session", () => ({ requireSessionOrcamento: sessao.requireSessionOrcamento }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import { POST as copiar } from "./copiar-ano/route";
import { GET, PUT } from "./route";

/** API e ações do plano por ano (059, CA16 e CA17). */

const ALUGUEL = [...Array<number>(11).fill(180000), 190000];
const ZEROS = Array<number>(12).fill(0);
const JANEIRO = [200000, ...ZEROS.slice(1)];

let db: Db;

function entrarComo(id: string) {
  sessao.requireApiSession.mockResolvedValue({ db, orcamento: { id }, userId: `user-${id}` });
  sessao.requireSessionOrcamento.mockResolvedValue({ db, orcamento: { id } });
}

const corpo = (dados: object) => new Request("http://localhost/api", { method: "POST", body: JSON.stringify(dados) });
const ler = async (itemId: string, ano: number) => (await lerPlanos(db, "a", ano)).get(itemId) ?? ZEROS;

async function planoDaApi(competencia: string) {
  const resposta = await GET(new Request(`http://localhost/api/v1/plano?competencia=${competencia}`));
  const { itens: lidos } = (await resposta.json()) as {
    itens: { id: string; planoCentavos: number[]; planoMesCentavos: number }[];
  };
  return lidos.find((i) => i.id === "aluguel")!;
}

beforeAll(async () => {
  ({ db } = await bancoDeTeste());
});

beforeEach(async () => {
  vi.useFakeTimers({ now: new Date("2027-01-15T12:00:00Z"), toFake: ["Date"] });
  await db.delete(user);
  await contaDeTeste(db, "a");
  await contaDeTeste(db, "b");
  await db.insert(itens).values([
    { id: "aluguel", orcamentoId: "a", tipo: "F", grupo: "Moradia", nome: "Aluguel" },
    { id: "salario", orcamentoId: "a", tipo: "R", grupo: "Renda", nome: "Salário" },
  ]);
  await db.insert(planos).values([
    { itemId: "aluguel", ano: 2026, valoresJson: JSON.stringify(ALUGUEL) },
    { itemId: "salario", ano: 2026, valoresJson: JSON.stringify(Array(12).fill(650000)) },
  ]);
  entrarComo("a");
});

it("CA16: GET usa o ano da competência", async () => {
  expect((await planoDaApi("2026-12")).planoMesCentavos).toBe(190000);
  expect((await planoDaApi("2026-12")).planoCentavos).toEqual(ALUGUEL);
  expect((await planoDaApi("2027-12")).planoMesCentavos).toBe(0);
});

it("CA16: PUT com ano não muda os outros; sem ano vale o atual", async () => {
  const gravar = (dados: object) => PUT(corpo({ itemId: "aluguel", mesesCentavos: JANEIRO, ...dados }));
  expect((await gravar({ ano: 2028 })).status).toBe(200);
  expect(await ler("aluguel", 2028)).toEqual(JANEIRO);
  expect(await ler("aluguel", 2027)).toEqual(ZEROS);
  expect((await gravar({})).status).toBe(200);
  expect(await ler("aluguel", 2027)).toEqual(JANEIRO);
  expect(await ler("aluguel", 2026)).toEqual(ALUGUEL);
  expect((await gravar({ ano: 1999 })).status).toBe(400);
});

it("CA16: copiar um item e copiar tudo", async () => {
  const um = await copiar(corpo({ ano: 2027, itemId: "aluguel" }));
  expect(um.status).toBe(200);
  expect(await um.json()).toEqual({ planoCentavos: ALUGUEL });
  const tudo = await copiar(corpo({ ano: 2027 }));
  expect(await tudo.json()).toEqual({ itens: 1 });
  const total = [...(await ler("aluguel", 2027)), ...(await ler("salario", 2027))].reduce((s, v) => s + v, 0);
  expect(total).toBe(9970000);
});

it("CA16: sem confirmar, 409 e nada gravado; ano fora da faixa, 400; sem plano anterior, 400", async () => {
  await PUT(corpo({ itemId: "aluguel", mesesCentavos: JANEIRO, ano: 2027 }));
  expect((await copiar(corpo({ ano: 2027, itemId: "aluguel" }))).status).toBe(409);
  expect((await copiar(corpo({ ano: 2027, itemId: "aluguel", confirmar: "sim" }))).status).toBe(409);
  expect(await ler("aluguel", 2027)).toEqual(JANEIRO);
  expect((await copiar(corpo({ ano: 2027, itemId: "aluguel", confirmar: true }))).status).toBe(200);
  expect(await ler("aluguel", 2027)).toEqual(ALUGUEL);
  for (const ano of [1999, 2100, "x", undefined]) expect((await copiar(corpo({ ano, itemId: "aluguel" }))).status).toBe(400);
  expect((await copiar(corpo({ ano: 2029, itemId: "aluguel" }))).status).toBe(400);
});

it("CA17: item de outra conta responde 404 na API e não é encontrado no site", async () => {
  entrarComo("b");
  expect((await copiar(corpo({ ano: 2027, itemId: "aluguel" }))).status).toBe(404);
  expect((await PUT(corpo({ itemId: "aluguel", mesesCentavos: JANEIRO, ano: 2026 }))).status).toBe(404);
  const erro = { ok: false, code: "nao_encontrado", error: "Item não encontrado." };
  expect(await copiarAnoAction({ itemId: "aluguel", ano: 2027, confirmar: true })).toEqual(erro);
  expect(await salvarPlanoAction({ itemId: "aluguel", ano: 2026, mesesBRL: Array(12).fill("1,00") })).toEqual(erro);
  expect(await ler("aluguel", 2026)).toEqual(ALUGUEL);
  expect(await ler("aluguel", 2027)).toEqual(ZEROS);
});
