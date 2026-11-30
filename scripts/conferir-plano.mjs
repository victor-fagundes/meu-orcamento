/** P4: compara o banco convertido com a cópia, valor por valor. Não grava no banco. Uso: node scripts/conferir-plano.mjs <pasta da cópia> */
import { abrir, conectar, conferir, enderecoDoTerminal, lerTudo, mostrar, motivo } from "./plano-059.mjs";

const pasta = process.argv[2];
if (!pasta) {
  console.error("PARE. Informe a pasta da cópia.");
  process.exit(1);
}
let sql = null;
try {
  sql = conectar(enderecoDoTerminal());
  const resultado = conferir(abrir(pasta), await lerTudo(sql));
  mostrar(resultado);
  if (resultado.diferencas.length > 0) process.exitCode = 1;
} catch (e) {
  console.error(`PARE. ${motivo(e)}`);
  process.exitCode = 1;
} finally {
  await sql?.end();
}
