import os from "node:os";
import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

/** Servidor com o relógio de teste. Feche o site local antes: usa a mesma porta e o mesmo banco. */
process.env.RELOGIO_DE_TESTE ??= path.join(os.tmpdir(), "meu-orcamento-relogio.txt");

export default defineConfig({
  testDir: "./e2e",
  testMatch: "sessao.spec.ts",
  workers: 1,
  use: { baseURL: "http://localhost:3000" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: false,
    env: {
      NODE_OPTIONS: "--import ./e2e/apoio/relogio.mjs",
      RELOGIO_DE_TESTE: process.env.RELOGIO_DE_TESTE,
    },
  },
});
