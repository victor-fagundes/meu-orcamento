import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const DIA = 24 * 60 * 60 * 1000;
const CODIGO = `
  const iso = new Date().getTime();
  process.stdout.write(JSON.stringify({ now: Date.now(), iso, data: new Date(0) instanceof Date, zero: new Date(0).getTime() }));
`;

let pasta: string;
let arquivo: string;

beforeEach(() => {
  pasta = mkdtempSync(path.join(os.tmpdir(), "relogio-"));
  arquivo = path.join(pasta, "adianto.txt");
  writeFileSync(arquivo, String(DIA));
});

afterEach(() => {
  rmSync(pasta, { recursive: true, force: true });
});

function horaDoServidor(codigo: string, extra: Record<string, string>) {
  const env: Record<string, string | undefined> = { ...process.env, RELOGIO_DE_TESTE: arquivo, ...extra };
  const saida = execFileSync(process.execPath, ["--import", "./e2e/apoio/relogio.mjs", "-e", codigo], {
    cwd: process.cwd(),
    env: env as NodeJS.ProcessEnv,
    encoding: "utf8",
  });
  return JSON.parse(saida) as { now: number; iso: number; data: boolean; zero: number };
}

function adianto(valor: number): number {
  return Math.round((valor - Date.now()) / 60_000) + 0;
}

describe("relógio de teste (050 T5b)", () => {
  it("adianta só no servidor de teste", () => {
    const hora = horaDoServidor(CODIGO, { NODE_ENV: "development" });
    expect(adianto(hora.now)).toBe(24 * 60);
    expect(adianto(hora.iso)).toBe(24 * 60);
    expect(hora.data).toBe(true);
    expect(hora.zero).toBe(0);
  });

  it("com a variável definida e NODE_ENV=production, o relógio é o real", () => {
    const hora = horaDoServidor(CODIGO, { NODE_ENV: "production" });
    expect(adianto(hora.now)).toBe(0);
    expect(adianto(hora.iso)).toBe(0);
  });

  it("vira real também se NODE_ENV passar a production depois de iniciar", () => {
    const hora = horaDoServidor(`process.env.NODE_ENV = "production"; ${CODIGO}`, { NODE_ENV: "development" });
    expect(adianto(hora.now)).toBe(0);
  });

  it("sem a variável, o relógio é o real", () => {
    const hora = horaDoServidor(CODIGO, { NODE_ENV: "development", RELOGIO_DE_TESTE: "" });
    expect(adianto(hora.now)).toBe(0);
  });
});
