import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";
import { cartoes, itens, lancamentos } from "@/db/schema";
import { contaDeTeste } from "@/test/banco";
import { postgresDeTeste, type Conexao } from "@/test/postgres";
import { createLancamentos, updateLancamento } from "./lancamentos";

/** 057, CA23 no PostgreSQL real. */

let servidor: Awaited<ReturnType<typeof postgresDeTeste>>;
let a: Conexao;
let b: Conexao;

beforeAll(async () => {
  servidor = await postgresDeTeste();
  a = servidor.conectar();
  b = servidor.conectar();
  await contaDeTeste(a.db, "a");
  await a.db.insert(cartoes).values({ id: "c20", orcamentoId: "a", apelido: "C20", diaFechamento: 20 });
  await a.db.insert(itens).values({ id: "despesa", orcamentoId: "a", tipo: "V", grupo: "Outros", nome: "Outros" });
  await a.sql.unsafe(`
    CREATE FUNCTION falha() RETURNS trigger AS $$
    BEGIN
      IF NEW.parcela_n = 3 THEN RAISE EXCEPTION 'falha forçada'; END IF;
      RETURN NEW;
    END $$ LANGUAGE plpgsql;
  `);
});

afterAll(async () => {
  for (const conexao of [a, b]) await conexao?.fechar();
  await servidor?.parar();
});

beforeEach(async () => {
  await a.db.delete(lancamentos);
  const res = await createLancamentos(a.db, "a", {
    itemId: "despesa",
    descricao: "ZETA",
    valorBRL: "100,00",
    dataISO: "2026-05-10",
    pagamento: "c20",
    parcelas: 3,
  });
  if (!res.ok) throw new Error(res.error);
});

async function todas() {
  return (await a.db.select().from(lancamentos)).sort((x, y) => (x.parcelaN ?? 0) - (y.parcelaN ?? 0));
}

async function editar(conexao: Conexao, parcelaN: number, valorBRL: string) {
  const alvo = (await todas()).find((l) => l.parcelaN === parcelaN);
  if (!alvo) throw new Error("sem parcela");
  return updateLancamento(conexao.db, "a", {
    id: alvo.id,
    itemId: "despesa",
    descricao: "ZETA",
    valorBRL,
    dataISO: alvo.dataTransacao,
    pagamento: "c20",
    scope: "future",
  });
}

it("CA23: falha na segunda parcela não grava nenhuma", async () => {
  const antes = await todas();
  await a.sql.unsafe("CREATE TRIGGER falha BEFORE UPDATE ON lancamentos FOR EACH ROW EXECUTE FUNCTION falha()");
  await expect(editar(a, 2, "40,00")).rejects.toThrow();
  expect(await todas()).toEqual(antes);
  await a.sql.unsafe("DROP TRIGGER falha ON lancamentos");
  expect(await editar(a, 2, "40,00")).toMatchObject({ ok: true, affected: 2, competencia: "2026-06" });
  expect((await todas()).map((l) => [l.valorCentavos, l.competencia])).toEqual([
    [3334, "2026-05"],
    [4000, "2026-06"],
    [4000, "2026-07"],
  ]);
});

it("duas edições do mesmo grupo ao mesmo tempo não se misturam nem travam", async () => {
  const [x, y] = await Promise.all([editar(a, 1, "40,00"), editar(b, 1, "50,00")]);
  expect([x?.ok, y?.ok]).toEqual([true, true]);
  const valores = new Set((await todas()).map((l) => l.valorCentavos));
  expect(valores.size).toBe(1);
});
