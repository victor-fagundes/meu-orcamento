/** P1: lê o banco e salva todas as tabelas em data/copias/. Não grava no banco. */
import path from "node:path";
import { conectar, copiar, enderecoDoTerminal } from "./plano-059.mjs";

const sql = conectar(enderecoDoTerminal());
try {
  const { pasta, tabelas } = await copiar(sql, path.join(process.cwd(), "data", "copias"));
  for (const t of tabelas) console.info(`${t.nome}: ${t.linhas.length}`);
  console.info(`CÓPIA COMPLETA em ${path.relative(process.cwd(), pasta)}`);
} catch (e) {
  console.error(`PARE. ${e instanceof Error ? e.message : "Falha na cópia."}`);
  process.exitCode = 1;
} finally {
  await sql.end();
}
