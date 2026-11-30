import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { formatarBRL } from "../../packages/design-system/src/core/formatters.ts";

const PROIBIDOS = [["from", "Cents"].join(""), ["format", "BRL"].join("")];

function arquivos(pasta: string): string[] {
  return readdirSync(pasta, { withFileTypes: true }).flatMap((entrada) => {
    const caminho = path.join(pasta, entrada.name);
    if (entrada.isDirectory()) return entrada.name === "node_modules" ? [] : arquivos(caminho);
    return /\.(ts|tsx|mts)$/.test(entrada.name) ? [caminho] : [];
  });
}

describe("formatação única (050 CA5)", () => {
  it("nenhum arquivo usa os formatadores antigos", () => {
    const regra = new RegExp(`\\b(${PROIBIDOS.join("|")})\\b`);
    const achados = ["src", "packages/design-system/src", "e2e"]
      .flatMap((pasta) => arquivos(path.join(process.cwd(), pasta)))
      .filter((arquivo) => regra.test(readFileSync(arquivo, "utf8")));
    expect(achados).toEqual([]);
  });

  it("formata centavos inteiros", () => {
    expect(formatarBRL(18640)).toBe("R$ 186,40");
    expect(formatarBRL(0)).toBe("R$ 0,00");
    expect(formatarBRL(-4000)).toBe("−R$ 40,00");
  });
});
