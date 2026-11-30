import { randomBytes } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { drizzle } from "drizzle-orm/postgres-js";
import EmbeddedPostgres from "embedded-postgres";
import postgres from "postgres";
import type { Db } from "@/db";
import * as schema from "@/db/schema";
import { MIGRACOES } from "./banco";

function portaLivre(): Promise<number> {
  return new Promise((resolve, reject) => {
    const servidor = createServer();
    servidor.once("error", reject);
    servidor.listen(0, "127.0.0.1", () => {
      const endereco = servidor.address();
      const porta = typeof endereco === "object" && endereco ? endereco.port : 0;
      servidor.close(() => resolve(porta));
    });
  });
}

export type Conexao = { db: Db; sql: postgres.Sql; fechar: () => Promise<void> };

/** PostgreSQL real, temporário e só nesta máquina, com as migrações do projeto. Só para testes. */
export async function postgresDeTeste(): Promise<{ conectar: () => Conexao; parar: () => Promise<void> }> {
  const pasta = mkdtempSync(path.join(tmpdir(), "meu-orcamento-pg-"));
  const porta = await portaLivre();
  const senha = randomBytes(16).toString("hex");
  const pg = new EmbeddedPostgres({
    databaseDir: path.join(pasta, "dados"),
    port: porta,
    user: "postgres",
    password: senha,
    persistent: false,
    initdbFlags: ["--encoding=UTF8", "--locale=C"],
    // Sem processos de leitura à parte: no Windows eles sobravam depois de parar o servidor.
    postgresFlags: ["-h", "127.0.0.1", "-c", "io_method=sync"],
    onLog: () => undefined,
    onError: () => undefined,
  });
  await pg.initialise();
  await pg.start();

  // Como na produção (src/db/postgres.ts): uma conexão por instância, sem prepared statements.
  const conectar = (): Conexao => {
    const sql = postgres({
      host: "127.0.0.1",
      port: porta,
      user: "postgres",
      password: senha,
      database: "postgres",
      max: 1,
      prepare: false,
    });
    return { db: drizzle({ client: sql, schema }), sql, fechar: () => sql.end() };
  };

  const inicial = conectar();
  for (const arquivo of MIGRACOES) {
    await inicial.sql.unsafe(readFileSync(path.join(process.cwd(), "drizzle", arquivo), "utf8"));
  }
  await inicial.fechar();

  return {
    conectar,
    parar: async () => {
      await pg.stop();
      rmSync(pasta, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    },
  };
}
