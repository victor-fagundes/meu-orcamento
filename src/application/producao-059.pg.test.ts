import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";
import { itens, planos, user } from "@/db/schema";
import { contaDeTeste } from "@/test/banco";
import { postgresDeTeste, type Conexao } from "@/test/postgres";
import { bancoTemporario, ensaiar } from "../../scripts/ensaiar-conversao.mjs";
import { abrir, conferir, copiar, lerTudo } from "../../scripts/plano-059.mjs";
import { copiarAnoDeTodos, copiarAnoDoItem, lerPlanos, updateItemPlano } from "./plano";

/** Ensaio da produção (059, P1, P2 e P4) e cópias ao mesmo tempo, em PostgreSQL real e com dados fictícios. */

const ALUGUEL = [...Array<number>(11).fill(180000), 190000];
const ZEROS = Array<number>(12).fill(0);

type Banco = Awaited<ReturnType<typeof bancoTemporario>>;
let origem: Banco;
let pasta: string;

beforeAll(async () => {
  pasta = mkdtempSync(path.join(tmpdir(), "copias-059-"));
  origem = await bancoTemporario();
  const { sql } = origem;
  for (const id of ["a", "b"]) {
    await sql`INSERT INTO "user" (id, name, email) VALUES (${id}, ${`Nome "com" acentuação, ${id}`}, ${`${id}@test.local`})`;
    await sql`INSERT INTO orcamentos (id, user_id) VALUES (${id}, ${id})`;
  }
  const item = (id: string, conta: string, plano: number[]) => sql`
    INSERT INTO itens (id, orcamento_id, tipo, grupo, nome, plano_centavos_json)
    VALUES (${id}, ${conta}, 'F', 'Moradia', ${id}, ${JSON.stringify(plano)})`;
  await item("aluguel", "a", ALUGUEL);
  await item("mercado", "a", ZEROS);
  await item("luz", "b", Array<number>(12).fill(4990));
  await sql`INSERT INTO categorias (id, orcamento_id, tipo, nome) VALUES ('c', 'a', 'F', 'Moradia')`;
  await sql`
    INSERT INTO lancamentos (id, orcamento_id, item_id, descricao, valor_centavos, data_transacao, competencia, meio)
    VALUES ('l1', 'a', 'aluguel', 'x', 180000, '2025-11-10', '2025-11', 'pix')`;
  // Como em produção: as duas primeiras migrações já registradas.
  await sql`INSERT INTO drizzle.__drizzle_migrations (hash, created_at) VALUES ('h0', 1794911616027), ('h1', 1795393831872)`;
});

afterAll(async () => {
  await origem?.parar();
  rmSync(pasta, { recursive: true, force: true });
});

it("P1 e P2: a cópia volta igual, converte e confere com 0 diferença; converter duas vezes não muda nada", async () => {
  const antes = await lerTudo(origem.sql);
  const { pasta: daCopia } = await copiar(origem.sql, pasta, new Date("2026-12-01T10:00:00Z"));
  expect(await lerTudo(origem.sql)).toEqual(antes);

  const destino = await bancoTemporario();
  try {
    const r = await ensaiar(destino.sql, abrir(daCopia));
    expect(r.diferencas).toEqual([]);
    expect(r).toMatchObject({ itens: 3, valores: 36, lancamentos: 1, anos: [2025, 2026] });
    expect(r.somas).toEqual({ copia: 2229880, semAno: 2229880, ano2026: 2229880 });
    expect(
      (await destino.sql`SELECT item_id, ano FROM planos ORDER BY item_id, ano`).map((l) => [l.item_id, l.ano]),
    ).toEqual([
      ["aluguel", 2025],
      ["aluguel", 2026],
      ["luz", 2026],
    ]);

    // P4: qualquer centavo, ano a mais ou mudança de item e lançamento é acusado.
    const copia = abrir(daCopia);
    const conferirAgora = async () => conferir(copia, await lerTudo(destino.sql)).diferencas;
    const mexer = async (mudar: string, desfazer: string, esperado: RegExp) => {
      await destino.sql.unsafe(mudar);
      const achadas = await conferirAgora();
      expect(achadas.some((d: string) => esperado.test(d)), `${mudar}: ${achadas.join("; ")}`).toBe(true);
      await destino.sql.unsafe(desfazer);
      expect(await conferirAgora()).toEqual([]);
    };
    const umCentavoAMenos = JSON.stringify([...ALUGUEL.slice(0, 11), 189999]);
    for (const ano of [2025, 2026]) {
      await mexer(
        `UPDATE planos SET valores_json = '${umCentavoAMenos}' WHERE item_id = 'aluguel' AND ano = ${ano}`,
        `UPDATE planos SET valores_json = '${JSON.stringify(ALUGUEL)}' WHERE item_id = 'aluguel' AND ano = ${ano}`,
        new RegExp(`aluguel, ${ano}, mês 12`),
      );
    }
    await mexer(
      `INSERT INTO planos (item_id, ano, valores_json) VALUES ('aluguel', 2027, '${JSON.stringify(ALUGUEL)}')`,
      "DELETE FROM planos WHERE ano = 2027",
      /plano a mais: aluguel, ano 2027/,
    );
    await mexer(
      `UPDATE itens SET plano_centavos_json = '${umCentavoAMenos}' WHERE id = 'aluguel'`,
      `UPDATE itens SET plano_centavos_json = '${JSON.stringify(ALUGUEL)}' WHERE id = 'aluguel'`,
      /plano sem ano diferente/,
    );
    await mexer(
      "UPDATE lancamentos SET valor_centavos = 1",
      "UPDATE lancamentos SET valor_centavos = 180000",
      /lançamentos mudaram/,
    );
  } finally {
    await destino.parar();
  }
});

it("P1: cópia alterada é recusada, e a cópia não é sobrescrita", async () => {
  const { pasta: daCopia } = await copiar(origem.sql, pasta, new Date("2026-12-01T11:00:00Z"));
  await expect(copiar(origem.sql, pasta, new Date("2026-12-01T11:00:00Z"))).rejects.toThrow();
  const arquivo = path.join(daCopia, "copia.json");
  writeFileSync(arquivo, readFileSync(arquivo, "utf8").replace("180000", "180001"));
  expect(() => abrir(daCopia)).toThrow("alterada");
});

it("P4 antes de converter: acusa que falta a conversão", async () => {
  const { pasta: daCopia } = await copiar(origem.sql, pasta, new Date("2026-12-01T12:00:00Z"));
  expect(existsSync(path.join(daCopia, "copia.sha256"))).toBe(true);
  expect(conferir(abrir(daCopia), await lerTudo(origem.sql)).diferencas).toEqual(["a tabela planos não existe"]);
});

describeCopias();

function describeCopias() {
  let servidor: Awaited<ReturnType<typeof postgresDeTeste>>;
  let a: Conexao;
  let b: Conexao;

  beforeAll(async () => {
    servidor = await postgresDeTeste();
    a = servidor.conectar();
    b = servidor.conectar();
  });

  afterAll(async () => {
    for (const conexao of [a, b]) await conexao?.fechar();
    await servidor?.parar();
  });

  beforeEach(async () => {
    await a.db.delete(user);
    await contaDeTeste(a.db, "a");
    await a.db.insert(itens).values([
      { id: "aluguel", orcamentoId: "a", tipo: "F", grupo: "Moradia", nome: "Aluguel" },
      { id: "salario", orcamentoId: "a", tipo: "R", grupo: "Renda", nome: "Salário" },
    ]);
    await a.db.insert(planos).values([
      { itemId: "aluguel", ano: 2026, valoresJson: JSON.stringify(ALUGUEL) },
      { itemId: "salario", ano: 2026, valoresJson: JSON.stringify(Array(12).fill(650000)) },
    ]);
  });

  it("duas cópias ao mesmo tempo não duplicam nem travam", async () => {
    await Promise.all([copiarAnoDeTodos(a.db, "a", 2027), copiarAnoDeTodos(b.db, "a", 2027), copiarAnoDoItem(b.db, "a", "aluguel", 2027)]);
    const lidos = await lerPlanos(a.db, "a", 2027);
    expect(lidos.get("aluguel")).toEqual(ALUGUEL);
    expect(lidos.size).toBe(2);
    expect(await a.db.select().from(planos)).toHaveLength(4);
  });

  it("salvar e copiar ao mesmo tempo: a cópia sem confirmação nunca apaga o valor salvo", async () => {
    for (let vez = 0; vez < 5; vez += 1) {
      await a.db.delete(planos);
      await a.db.insert(planos).values({ itemId: "aluguel", ano: 2026, valoresJson: JSON.stringify(ALUGUEL) });
      const salvar = updateItemPlano(a.db, "a", "aluguel", 2027, ["2000,00", ...Array<string>(11).fill("0,00")]);
      const copiar2027 = copiarAnoDoItem(b.db, "a", "aluguel", 2027);
      const [, copia] = await Promise.all([salvar, copiar2027]);
      const final = (await lerPlanos(a.db, "a", 2027)).get("aluguel");
      expect(final?.[0]).toBe(200000);
      if (!copia.ok) expect(copia.code).toBe("confirmar");
    }
  });
}
