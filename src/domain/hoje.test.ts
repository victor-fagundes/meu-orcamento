import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { anoDeBrasilia, hojeDeBrasilia, mesDeBrasilia } from "./hoje";

const CASOS: [instante: string, hoje: string][] = [
  ["2026-12-01T01:00:00Z", "2026-11-30"],
  ["2027-01-01T02:00:00Z", "2026-12-31"],
  ["2026-12-01T03:00:00Z", "2026-12-01"],
  ["2027-01-01T03:00:00Z", "2027-01-01"],
  ["2028-03-01T01:00:00Z", "2028-02-29"],
  ["2026-11-30T23:59:00Z", "2026-11-30"],
  ["2026-12-01T00:00:00Z", "2026-11-30"],
];

describe("hoje de Brasília (061, CA15)", () => {
  it.each(CASOS)("%s é %s", (instante, hoje) => {
    const agora = new Date(instante);
    expect(hojeDeBrasilia(agora)).toBe(hoje);
    expect(mesDeBrasilia(agora)).toBe(hoje.slice(0, 7));
    expect(anoDeBrasilia(agora)).toBe(Number(hoje.slice(0, 4)));
  });

  it.each(["UTC", "America/Sao_Paulo", "Asia/Tokyo"])("não depende do fuso do processo: %s", (fuso) => {
    const saida = execFileSync(
      process.execPath,
      [
        "--experimental-strip-types",
        "--input-type=module",
        "-e",
        `import { hojeDeBrasilia } from "./src/domain/hoje.ts";
         process.stdout.write(JSON.stringify(${JSON.stringify(CASOS.map(([i]) => i))}.map((i) => hojeDeBrasilia(new Date(i)))));`,
      ],
      { cwd: process.cwd(), env: { ...process.env, TZ: fuso }, encoding: "utf8" },
    );
    expect(JSON.parse(saida)).toEqual(CASOS.map(([, hoje]) => hoje));
  });
});
