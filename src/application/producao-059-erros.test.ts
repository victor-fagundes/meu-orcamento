import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, expect, it } from "vitest";
import { ErroConhecido, motivo } from "../../scripts/plano-059.mjs";

/** Roteiro da 059: o erro sai com o código, e o endereço do banco nunca aparece. Só endereços falsos. */

let pasta: string;

beforeAll(() => {
  pasta = mkdtempSync(path.join(tmpdir(), "copia-vazia-"));
  const copia = JSON.stringify({ criadaEm: "2026-12-01T00:00:00Z", tabelas: [] });
  writeFileSync(path.join(pasta, "copia.json"), copia);
  writeFileSync(path.join(pasta, "copia.sha256"), createHash("sha256").update(copia).digest("hex"));
});

afterAll(() => rmSync(pasta, { recursive: true, force: true }));

const SEGREDOS = ["usuariofalso", "senhafalsa", "bancofalso", "host-falso"];

function rodar(script: string, endereco: string | undefined, ...argumentos: string[]) {
  const env = { ...process.env };
  delete env.DATABASE_URL_UNPOOLED;
  if (endereco !== undefined) env.DATABASE_URL_UNPOOLED = endereco;
  const r = spawnSync(process.execPath, [`scripts/${script}`, ...argumentos], { env, encoding: "utf8", timeout: 60_000 });
  return { saida: `${r.stdout}${r.stderr}`, status: r.status };
}

const CASOS: [string, string, RegExp][] = [
  ["vários endereços, todos recusam", "postgresql://usuariofalso:senhafalsa@localhost:1/bancofalso", /ECONNREFUSED/],
  ["um endereço recusa", "postgresql://usuariofalso:senhafalsa@127.0.0.1:1/bancofalso", /ECONNREFUSED/],
  ["host não existe", "postgresql://usuariofalso:senhafalsa@host-falso.invalid/bancofalso", /ENOTFOUND|EAI_AGAIN/],
  ["endereço sem formato", "usuariofalso senhafalsa host-falso", /ERR_INVALID_URL/],
];

for (const script of ["copia-seguranca.mjs", "conferir-plano.mjs"]) {
  for (const [nome, endereco, codigo] of CASOS) {
    it(`${script}: ${nome}`, () => {
      const { saida, status } = rodar(script, endereco, pasta);
      expect(status).toBe(1);
      expect(saida).toContain("PARE.");
      expect(saida).toMatch(codigo);
      for (const segredo of SEGREDOS) expect(saida).not.toContain(segredo);
      expect(saida).not.toMatch(/127\.0\.0\.1|localhost|postgres(ql)?:\/\//);
    }, 60_000);
  }

  it(`${script}: sem endereço, diz que falta`, () => {
    const { saida, status } = rodar(script, undefined, pasta);
    expect(status).toBe(1);
    expect(saida).toContain("PARE. Falta DATABASE_URL_UNPOOLED neste terminal.");
  });
}

it("motivo: mostra os códigos e nunca o texto de um erro desconhecido", () => {
  const recusa = Object.assign(new Error("connect ECONNREFUSED 10.0.0.1:5432"), { code: "ECONNREFUSED" });
  const tempo = Object.assign(new Error("connect ETIMEDOUT 10.0.0.2:5432"), { code: "ETIMEDOUT" });
  expect(motivo(new AggregateError([recusa, tempo, recusa]))).toBe("Código: ECONNREFUSED, ETIMEDOUT.");
  const senha = Object.assign(new Error('password authentication failed for user "usuariofalso"'), { code: "28P01" });
  expect(motivo(senha)).toBe("Código: 28P01.");
  expect(motivo(new TypeError("host-falso"))).toBe("Código: TypeError.");
  expect(motivo("host-falso")).toBe("Código: desconhecido.");
  expect(motivo(new ErroConhecido("A cópia foi alterada ou está incompleta."))).toBe("A cópia foi alterada ou está incompleta.");
});
