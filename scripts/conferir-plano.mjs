/** P4: compara o banco convertido com a cópia, valor por valor. Não grava no banco. Uso: node scripts/conferir-plano.mjs <pasta da cópia> */
import { abrir, conectar, conferir, enderecoDoTerminal, lerTudo, mostrar } from "./plano-059.mjs";

const pasta = process.argv[2];
if (!pasta) {
  console.error("PARE. Informe a pasta da cópia.");
  process.exit(1);
}
const sql = conectar(enderecoDoTerminal());
try {
  const resultado = conferir(abrir(pasta), await lerTudo(sql));
  mostrar(resultado);
  if (resultado.diferencas.length > 0) process.exitCode = 1;
} catch (e) {
  console.error(`PARE. ${e instanceof Error ? e.message : "Falha na conferência."}`);
  process.exitCode = 1;
} finally {
  await sql.end();
}
