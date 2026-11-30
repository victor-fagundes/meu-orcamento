/** P1: lê o banco e salva todas as tabelas em data/copias/. Não grava no banco. */
import path from "node:path";
import { conectar, copiar, enderecoDoTerminal, motivo } from "./plano-059.mjs";

let sql = null;
try {
  sql = conectar(enderecoDoTerminal());
  const { pasta, tabelas } = await copiar(sql, path.join(process.cwd(), "data", "copias"));
  for (const t of tabelas) console.info(`${t.nome}: ${t.linhas.length}`);
  console.info(`CÓPIA COMPLETA em ${path.relative(process.cwd(), pasta)}`);
} catch (e) {
  console.error(`PARE. ${motivo(e)}`);
  process.exitCode = 1;
} finally {
  await sql?.end();
}
