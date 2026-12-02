import { defineConfig, devices } from "@playwright/test";

/** Capturas de todas as telas (telas.spec.ts). Feche o site local antes. */
export default defineConfig({
  testDir: ".",
  testMatch: "telas.spec.ts",
  workers: 1,
  // Navegador em português: o campo de data mostra dd/mm/aaaa, como para quem usa o site no Brasil.
  // O formato do campo de data segue o idioma do navegador (--lang), não só o locale da página.
  use: { baseURL: "http://localhost:3000", locale: "pt-BR", launchOptions: { args: ["--lang=pt-BR"] } },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: { command: "npm run dev", url: "http://localhost:3000", reuseExistingServer: false, cwd: "../.." },
});
