import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.spec.ts",
  // Precisam do servidor de teste: playwright.sessao.config.ts e playwright.mes.config.ts
  testIgnore: ["**/sessao.spec.ts", "**/mes-controlado.spec.ts", "**/mes-de-brasilia.spec.ts"],
  // Um por vez: o servidor de desenvolvimento não aguenta testes simultâneos (GAP-029)
  fullyParallel: true,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
  },
});
