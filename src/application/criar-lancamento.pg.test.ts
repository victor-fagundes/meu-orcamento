import { afterAll, beforeAll, expect, it } from "vitest";
import { cartoes, itens, lancamentos } from "@/db/schema";
import { contaDeTeste } from "@/test/banco";
import { postgresDeTeste, type Conexao } from "@/test/postgres";
import { createLancamentos } from "./lancamentos";

/** 060, CA10 no PostgreSQL real. */

let servidor: Awaited<ReturnType<typeof postgresDeTeste>>;
let a: Conexao;

beforeAll(async () => {
  servidor = await postgresDeTeste();
  a = servidor.conectar();
  await contaDeTeste(a.db, "a");
  await a.db.insert(cartoes).values({ id: "c20", orcamentoId: "a", apelido: "C20", diaFechamento: 20 });
  await a.db.insert(itens).values({ id: "despesa", orcamentoId: "a", tipo: "V", grupo: "Outros", nome: "Outros" });
  await a.sql.unsafe(`
    CREATE FUNCTION falha() RETURNS trigger AS $$
    BEGIN
      IF NEW.parcela_n = 6 THEN RAISE EXCEPTION 'falha forçada'; END IF;
      RETURN NEW;
    END $$ LANGUAGE plpgsql;
    CREATE TRIGGER falha BEFORE INSERT ON lancamentos FOR EACH ROW EXECUTE FUNCTION falha();
  `);
});

afterAll(async () => {
  await a?.fechar();
  await servidor?.parar();
});

const criar = () =>
  createLancamentos(a.db, "a", {
    itemId: "despesa",
    descricao: "ZETA",
    valorBRL: "1000.00",
    dataISO: "2026-05-10",
    pagamento: "c20",
    parcelas: 10,
    parcelaInicial: 4,
  });

it("CA10: falha na terceira parcela não grava nenhuma; repetir grava 7", async () => {
  await expect(criar()).rejects.toThrow();
  expect(await a.db.select().from(lancamentos)).toEqual([]);
  await a.sql.unsafe("DROP TRIGGER falha ON lancamentos");
  expect(await criar()).toEqual({ ok: true, count: 7 });
  const linhas = await a.db.select().from(lancamentos);
  expect(linhas.map((l) => l.parcelaN).sort((x, y) => (x ?? 0) - (y ?? 0))).toEqual([4, 5, 6, 7, 8, 9, 10]);
});
