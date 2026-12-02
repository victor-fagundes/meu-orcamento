import { defineConfig, devices } from "@playwright/test";

/** Capturas de todas as telas (telas.spec.ts). Feche o site local antes. */
export default defineConfig({
  testDir: ".",
  testMatch: "telas.spec.ts",
  workers: 1,
  use: { baseURL: "http://localhost:3000" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: { command: "npm run dev", url: "http://localhost:3000", reuseExistingServer: false, cwd: "../.." },
});
