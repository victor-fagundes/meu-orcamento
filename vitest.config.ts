import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    // PostgreSQL real: npm run test:pg.
    exclude: ["src/**/*.pg.test.ts", "node_modules/**"],
    // Testes de aplicação abrem um PGlite cada; no conjunto completo passam de 5 s.
    testTimeout: 15000,
    hookTimeout: 30000,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
