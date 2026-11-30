/**
 * P2: restaura a cópia em um PostgreSQL temporário nesta máquina, converte e confere.
 * Não usa o banco de produção. Uso: node scripts/ensaiar-conversao.mjs <pasta da cópia>
 */
import { randomBytes } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import EmbeddedPostgres from "embedded-postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { abrir, conectar, conferir, ErroConhecido, lerTudo, mostrar, motivo, restaurar } from "./plano-059.mjs";

const DRIZZLE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "drizzle");
const ANTES = ["0000_deep_malice.sql", "0001_categorias.sql"];

function portaLivre() {
  return new Promise((resolve, reject) => {
    const servidor = createServer();
    servidor.once("error", reject);
    servidor.listen(0, "127.0.0.1", () => {
      const { port } = /** @type {import("node:net").AddressInfo} */ (servidor.address());
      servidor.close(() => resolve(port));
    });
  });
}

/** Banco vazio com as tabelas de antes da 059; devolve o endereço e como parar. */
export async function bancoTemporario() {
  const pasta = mkdtempSync(path.join(tmpdir(), "plano-059-"));
  const port = await portaLivre();
  const password = randomBytes(16).toString("hex");
  const pg = new EmbeddedPostgres({
    databaseDir: path.join(pasta, "dados"),
    port,
    user: "postgres",
    password,
    persistent: false,
    initdbFlags: ["--encoding=UTF8", "--locale=C"],
    postgresFlags: ["-h", "127.0.0.1", "-c", "io_method=sync"],
    onLog: () => undefined,
    onError: () => undefined,
  });
  await pg.initialise();
  await pg.start();
  const sql = conectar(`postgresql://postgres:${password}@127.0.0.1:${port}/postgres`);
  for (const arquivo of ANTES) await sql.unsafe(readFileSync(path.join(DRIZZLE, arquivo), "utf8"));
  await sql.unsafe(`
    CREATE SCHEMA drizzle;
    CREATE TABLE drizzle.__drizzle_migrations (id SERIAL PRIMARY KEY, hash text NOT NULL, created_at bigint);`);
  return {
    sql,
    parar: async () => {
      await sql.end();
      await pg.stop();
      rmSync(pasta, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    },
  };
}

/** Restaura, converte pelo mesmo caminho da produção, confere e repete a conversão (garantia 1). */
export async function ensaiar(sql, copia) {
  if (copia.tabelas.some((t) => t.nome === "planos")) throw new ErroConhecido("Esta cópia já está convertida.");
  const migracoes = copia.tabelas.find((t) => t.nome === "__drizzle_migrations")?.linhas.length ?? 0;
  if (migracoes !== ANTES.length) throw new ErroConhecido(`Esperadas ${ANTES.length} migrações na cópia; há ${migracoes}.`);
  await restaurar(sql, copia);

  const converter = () => migrate(drizzle({ client: sql }), { migrationsFolder: DRIZZLE });
  await converter();
  const uma = await lerTudo(sql);

  await converter();
  const conversao = readFileSync(path.join(DRIZZLE, "0002_planos.sql"), "utf8").split("--> statement-breakpoint").at(-1);
  await sql.unsafe(conversao ?? "");
  const duas = await lerTudo(sql);
  const resultado = conferir(copia, duas);
  if (JSON.stringify(uma) !== JSON.stringify(duas)) resultado.diferencas.push("converter de novo mudou o banco");
  return resultado;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const pasta = process.argv[2];
  let banco = null;
  try {
    if (!pasta) throw new ErroConhecido("Informe a pasta da cópia.");
    const copia = abrir(pasta);
    banco = await bancoTemporario();
    const resultado = await ensaiar(banco.sql, copia);
    console.info("Cópia restaurada igual, convertida duas vezes em banco temporário.");
    mostrar(resultado);
    if (resultado.diferencas.length > 0) process.exitCode = 1;
  } catch (e) {
    console.error(`PARE. ${motivo(e)}`);
    process.exitCode = 1;
  } finally {
    await banco?.parar();
  }
}
