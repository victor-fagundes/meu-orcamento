/** Rodada completa de navegador: testes comuns, de data controlada e de sessão. Cada parte roda mesmo se a anterior falhar. */
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";

const pasta = path.dirname(createRequire(import.meta.url).resolve("@playwright/test/package.json"));
const rodar = (config) =>
  spawnSync(process.execPath, [path.join(pasta, "cli.js"), "test", "-c", config], { stdio: "inherit" }).status ?? 1;

const resultados = ["playwright.config.ts", "playwright.mes.config.ts", "playwright.sessao.config.ts"].map((config) => ({ config, status: rodar(config) }));
for (const { config, status } of resultados) process.stdout.write(`${config}: ${status === 0 ? "passou" : "falhou"}\n`);
process.exitCode = resultados.some(({ status }) => status !== 0) ? 1 : 0;
