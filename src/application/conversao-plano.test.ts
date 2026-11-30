import { readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, beforeEach, expect, it } from "vitest";

/** Conversão do plano sem ano para o plano por ano (059, R3, CA1 e garantia 1). */

const PASSOS = readFileSync(path.join(process.cwd(), "drizzle", "0002_planos.sql"), "utf8").split("--> statement-breakpoint");
const CONVERSAO = PASSOS.at(-1)!;
const ALUGUEL = [...Array<number>(11).fill(180000), 190000];
const ZEROS = Array<number>(12).fill(0);

let client: PGlite;

async function conta(id: string, itens: Record<string, number[]>, competencias: string[] = []) {
  await client.query(`INSERT INTO "user" (id, name, email) VALUES ($1, $1, $1)`, [id]);
  await client.query("INSERT INTO orcamentos (id, user_id) VALUES ($1, $1)", [id]);
  for (const [item, plano] of Object.entries(itens)) {
    await client.query(
      "INSERT INTO itens (id, orcamento_id, tipo, grupo, nome, plano_centavos_json) VALUES ($1, $2, 'F', 'Moradia', $1, $3)",
      [item, id, JSON.stringify(plano)],
    );
  }
  const primeiro = Object.keys(itens)[0];
  for (const competencia of competencias) {
    await client.query(
      `INSERT INTO lancamentos (id, orcamento_id, item_id, descricao, valor_centavos, data_transacao, competencia, meio)
       VALUES (gen_random_uuid()::text, $1, $2, 'x', 1, $3, $4, 'pix')`,
      [id, primeiro, `${competencia}-10`, competencia],
    );
  }
}

type Linha = { item_id: string; ano: number; valores_json: string };

async function planos(): Promise<Linha[]> {
  const { rows } = await client.query<Linha>("SELECT item_id, ano, valores_json FROM planos ORDER BY item_id, ano");
  return rows;
}

async function migrar() {
  await client.transaction(async (tx) => {
    for (const passo of PASSOS) await tx.exec(passo);
  });
}

beforeAll(async () => {
  client = new PGlite();
  for (const arquivo of ["0000_deep_malice.sql", "0001_categorias.sql"]) {
    await client.exec(readFileSync(path.join(process.cwd(), "drizzle", arquivo), "utf8"));
  }
});

beforeEach(async () => {
  await client.exec('DROP TABLE IF EXISTS planos; DELETE FROM lancamentos; DELETE FROM "user";');
});

it("CA1: 2026 e cada ano anterior desde o primeiro lançamento; 2024 e 2027 vazios", async () => {
  await conta("a", { aluguel: ALUGUEL, mercado: ZEROS }, ["2026-03", "2025-11", "2027-02"]);
  await migrar();
  const linhas = await planos();
  expect(linhas.map((l) => [l.item_id, l.ano])).toEqual([["aluguel", 2025], ["aluguel", 2026]]);
  for (const linha of linhas) {
    const valores = JSON.parse(linha.valores_json) as number[];
    expect(valores).toEqual(ALUGUEL);
    expect(valores.reduce((s, v) => s + v, 0)).toBe(2170000);
  }
});

it("CA1: sem lançamento, ou só em 2027, vira só 2026; ano pulado também recebe", async () => {
  await conta("sem", { a: ALUGUEL });
  await conta("futuro", { b: ALUGUEL }, ["2027-01"]);
  await conta("antiga", { c: ALUGUEL }, ["2024-12"]);
  await migrar();
  expect((await planos()).map((l) => [l.item_id, l.ano])).toEqual([
    ["a", 2026],
    ["b", 2026],
    ["c", 2024],
    ["c", 2025],
    ["c", 2026],
  ]);
});

it("CA1: o plano sem ano continua igual depois da conversão", async () => {
  await conta("a", { aluguel: ALUGUEL });
  await migrar();
  const { rows } = await client.query<{ p: string }>("SELECT plano_centavos_json AS p FROM itens");
  expect(rows[0]!.p).toBe(JSON.stringify(ALUGUEL));
});

it("garantia 1: converter duas vezes dá o mesmo resultado, sem duplicar", async () => {
  await conta("a", { aluguel: ALUGUEL, mercado: ZEROS }, ["2025-11"]);
  await migrar();
  const antes = await planos();
  await client.exec(CONVERSAO);
  expect(await planos()).toEqual(antes);
});

it("garantia 1: converter de novo não desfaz edição nem cria ano, mesmo com lançamento mais antigo", async () => {
  await conta("a", { aluguel: ALUGUEL, mercado: ZEROS }, ["2025-11"]);
  await migrar();
  await client.query("UPDATE planos SET valores_json = $1 WHERE ano = 2026", [JSON.stringify(ZEROS)]);
  await client.query("INSERT INTO planos (item_id, ano, valores_json) VALUES ('mercado', 2027, $1)", [JSON.stringify(ALUGUEL)]);
  await client.query("UPDATE lancamentos SET competencia = '2023-01'");
  const antes = await planos();
  await client.exec(CONVERSAO);
  expect(await planos()).toEqual(antes);
});

it("CA1: falha no meio não deixa nada pela metade", async () => {
  await conta("a", { aluguel: ALUGUEL });
  await expect(
    client.transaction(async (tx) => {
      for (const passo of PASSOS) await tx.exec(passo);
      throw new Error("falha");
    }),
  ).rejects.toThrow("falha");
  const { rows } = await client.query<{ existe: boolean }>("SELECT to_regclass('planos') IS NOT NULL AS existe");
  expect(rows[0]!.existe).toBe(false);
});
