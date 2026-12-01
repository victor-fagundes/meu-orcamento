/**
 * Roda os testes e guarda o registro completo de cada rodada em registros-de-testes/ (fora do git).
 * Uso: node scripts/testes.mjs codigo|pg|navegador [argumentos]. Cada parte roda mesmo se a anterior falhar.
 */
import { execFileSync, spawn } from "node:child_process";
import { appendFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { stripVTControlCharacters } from "node:util";

const raiz = path.resolve(import.meta.dirname, "..");
const programa = (pacote, arquivo) =>
  path.join(path.dirname(createRequire(import.meta.url).resolve(`${pacote}/package.json`)), arquivo);

const [tipo, ...extras] = process.argv.slice(2);
// Cada grupo sobe o próprio servidor, antes de ele reiniciar por memória no meio de um teste (GAP-029).
const GRUPOS = extras.length > 0 ? 1 : 4;
const navegador = (nome, config, ...opcoes) => [
  nome,
  [
    programa("@playwright/test", "cli.js"), "test", "-c", config, "--output", `test-results/${nome}`, ...opcoes,
    ...(extras.length > 0 ? [...extras, "--pass-with-no-tests"] : []),
  ],
];
const comuns = () =>
  Array.from({ length: GRUPOS }, (_, i) =>
    navegador(`comuns-${i + 1}-de-${GRUPOS}`, "playwright.config.ts", "--shard", `${i + 1}/${GRUPOS}`),
  );
const TIPOS = {
  codigo: () => [["codigo", [programa("vitest", "vitest.mjs"), "run", ...extras]]],
  pg: () => [["pg", [programa("vitest", "vitest.mjs"), "run", "--config", "vitest.pg.config.ts", ...extras]]],
  navegador: () => [
    ...comuns(),
    navegador("data-controlada", "playwright.mes.config.ts"),
    navegador("sessao", "playwright.sessao.config.ts"),
  ],
};
if (!Object.hasOwn(TIPOS, tipo)) throw new Error(`Tipo de teste inválido: ${tipo}`);

const pasta = path.join(raiz, "registros-de-testes");
mkdirSync(pasta, { recursive: true });
const registro = path.join(pasta, `${new Date().toISOString().replace(/[:.]/g, "-")}-${tipo}.log`);

function escrever(texto, saida = process.stdout) {
  saida.write(texto);
  appendFileSync(registro, stripVTControlCharacters(texto));
}

function versao() {
  try {
    return execFileSync("git", ["log", "-1", "--format=%h"], { cwd: raiz, encoding: "utf8" }).trim();
  } catch {
    return "desconhecida";
  }
}

function rodar(argumentos) {
  return new Promise((resolve) => {
    const filho = spawn(process.execPath, argumentos, { cwd: raiz, stdio: ["inherit", "pipe", "pipe"] });
    for (const [origem, destino] of [[filho.stdout, process.stdout], [filho.stderr, process.stderr]]) {
      origem.setEncoding("utf8");
      origem.on("data", (texto) => escrever(texto, destino));
    }
    filho.on("error", (erro) => {
      escrever(`${erro.message}\n`, process.stderr);
      resolve(1);
    });
    filho.on("close", (codigo) => resolve(codigo ?? 1));
  });
}

escrever(`${tipo} · commit ${versao()} · ${extras.join(" ")}\n`);
const inicio = Date.now();
const resultados = [];
for (const [nome, argumentos] of TIPOS[tipo]()) resultados.push({ nome, codigo: await rodar(argumentos) });

for (const { nome, codigo } of resultados) escrever(`${nome}: ${codigo === 0 ? "passou" : "falhou"}\n`);
escrever(`Duração: ${Math.round((Date.now() - inicio) / 1000)} s\nRegistro completo: ${path.relative(raiz, registro)}\n`);
process.exitCode = resultados.some(({ codigo }) => codigo !== 0) ? 1 : 0;
