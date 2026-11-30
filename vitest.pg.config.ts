import path from "node:path";
import { defineConfig } from "vitest/config";

/** Testes que precisam de PostgreSQL real (054): `npm run test:pg`. */
export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.pg.test.ts"],
    testTimeout: 30000,
    hookTimeout: 120000,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
