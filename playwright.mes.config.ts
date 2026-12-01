import os from "node:os";
import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

/** Servidor com relógio e falha de leitura de teste (053, 061). Feche o site local antes: usa a mesma porta e o mesmo banco. */
process.env.RELOGIO_DE_TESTE ??= path.join(os.tmpdir(), "meu-orcamento-relogio.txt");
process.env.FALHA_DE_TESTE ??= path.join(os.tmpdir(), "meu-orcamento-falha.txt");

export default defineConfig({
  testDir: "./e2e",
  testMatch: ["mes-controlado.spec.ts", "mes-de-brasilia.spec.ts"],
  workers: 1,
  use: { baseURL: "http://localhost:3000" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: false,
    env: {
      // Como em produção: com o servidor no horário do Brasil, o defeito da 061 não aparece.
      TZ: "UTC",
      NODE_OPTIONS: "--import ./e2e/apoio/falha.mjs",
      RELOGIO_DE_TESTE: process.env.RELOGIO_DE_TESTE,
      FALHA_DE_TESTE: process.env.FALHA_DE_TESTE,
    },
  },
});
