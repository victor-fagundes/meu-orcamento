/**
 * Roda os testes e guarda o registro completo de cada rodada em registros-de-testes/ (fora do git).
 * Uso: node scripts/testes.mjs codigo|pg|navegador|partes [argumentos]. Cada parte roda mesmo se a anterior falhar.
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
const navegador = (config) => [
  programa("@playwright/test", "cli.js"), "test", "-c", config,
  ...(extras.length > 0 ? [...extras, "--pass-with-no-tests"] : []),
];
const PARTES = 4;
const TIPOS = {
  codigo: () => [["codigo", [programa("vitest", "vitest.mjs"), "run", ...extras]]],
  pg: () => [["pg", [programa("vitest", "vitest.mjs"), "run", "--config", "vitest.pg.config.ts", ...extras]]],
  navegador: () =>
    ["playwright.config.ts", "playwright.mes.config.ts", "playwright.sessao.config.ts"].map((config) => [config, navegador(config)]),
  // Rodada completa local: código antes, depois o navegador na mesma divisão do GitHub, uma parte por vez (cada uma com o seu servidor).
  partes: () => [
    ["tipos", [programa("typescript", "bin/tsc"), "--noEmit"]],
    ["lint", [programa("next", "dist/bin/next"), "lint"]],
    ["codigo", [programa("vitest", "vitest.mjs"), "run"]],
    ["design system", [programa("vitest", "vitest.mjs"), "run"], path.join(raiz, "packages/design-system")],
    ...Array.from({ length: PARTES }, (_, i) => [
      `navegador ${i + 1} de ${PARTES}`,
      [...navegador("playwright.config.ts"), `--shard=${i + 1}/${PARTES}`, "--retries=0"],
    ]),
    ["navegador data controlada", [...navegador("playwright.mes.config.ts"), "--retries=0"]],
    ["navegador sessão", [...navegador("playwright.sessao.config.ts"), "--retries=0"]],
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

function rodar(argumentos, cwd = raiz) {
  return new Promise((resolve) => {
    let saida = "";
    const filho = spawn(process.execPath, argumentos, { cwd, stdio: ["inherit", "pipe", "pipe"] });
    for (const [origem, destino] of [[filho.stdout, process.stdout], [filho.stderr, process.stderr]]) {
      origem.setEncoding("utf8");
      origem.on("data", (texto) => {
        saida += texto;
        escrever(texto, destino);
      });
    }
    filho.on("error", (erro) => {
      escrever(`${erro.message}\n`, process.stderr);
      resolve({ codigo: 1, saida });
    });
    filho.on("close", (codigo) => resolve({ codigo: codigo ?? 1, saida: stripVTControlCharacters(saida) }));
  });
}

/** Contagem do resumo do Playwright ("12 passed", "2 failed") e nomes dos testes que falharam. */
function resumoNavegador(saida) {
  const contagem = {};
  for (const [, n, situacao] of saida.matchAll(/^\s+(\d+) (passed|failed|flaky|skipped|did not run)\b/gm)) {
    contagem[situacao] = Number(n);
  }
  const bloco = saida.match(/^\s+\d+ failed\n((?:\s+\[.+\n)+)/m);
  const falhas = bloco ? bloco[1].split("\n").map((l) => l.trim()).filter(Boolean) : [];
  return { contagem, falhas };
}

escrever(`${tipo} · commit ${versao()} · ${extras.join(" ")}\n`);
const inicio = Date.now();
const resultados = [];
for (const [nome, argumentos, cwd] of TIPOS[tipo]()) {
  if (tipo === "partes") escrever(`\n=== ${nome} ===\n`);
  const { codigo, saida } = await rodar(argumentos, cwd);
  resultados.push({ nome, codigo, ...(nome.startsWith("navegador") ? resumoNavegador(saida) : {}) });
}

escrever("\nResultado\n");
const total = {};
for (const { nome, codigo, contagem } of resultados) {
  const detalhe = contagem ? ` (${Object.entries(contagem).map(([s, n]) => `${n} ${s}`).join(", ")})` : "";
  escrever(`${nome}: ${codigo === 0 ? "passou" : "falhou"}${detalhe}\n`);
  for (const [s, n] of Object.entries(contagem ?? {})) total[s] = (total[s] ?? 0) + n;
}
if (Object.keys(total).length > 0) {
  escrever(`navegador, todas as partes: ${Object.entries(total).map(([s, n]) => `${n} ${s}`).join(", ")}\n`);
}
const falhas = resultados.flatMap((r) => r.falhas ?? []);
if (falhas.length > 0) escrever(`Falharam:\n${falhas.map((f) => `  ${f}`).join("\n")}\n`);
escrever(`Duração: ${Math.round((Date.now() - inicio) / 1000)} s\nRegistro completo: ${path.relative(raiz, registro)}\n`);
process.exitCode = resultados.some(({ codigo }) => codigo !== 0) ? 1 : 0;
