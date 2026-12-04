import { describe, expect, it } from "vitest";
import { apagarUltimoEmail, CHAVE_ULTIMO_EMAIL, gravarUltimoEmail, lerUltimoEmail } from "@/lib/ultimo-email";

function armazenamento(): Storage {
  const dados = new Map<string, string>();
  return {
    get length() {
      return dados.size;
    },
    clear: () => dados.clear(),
    getItem: (k) => dados.get(k) ?? null,
    key: (i) => Array.from(dados.keys())[i] ?? null,
    removeItem: (k) => void dados.delete(k),
    setItem: (k, v) => void dados.set(k, v),
  };
}

describe("cópia do último e-mail (069, R8)", () => {
  it("grava aparado, lê e apaga", () => {
    const s = armazenamento();
    expect(lerUltimoEmail(s)).toBe("");
    gravarUltimoEmail("  pessoa@test.local ", s);
    expect(s.getItem(CHAVE_ULTIMO_EMAIL)).toBe("pessoa@test.local");
    expect(lerUltimoEmail(s)).toBe("pessoa@test.local");
    apagarUltimoEmail(s);
    expect(lerUltimoEmail(s)).toBe("");
  });

  it("sem armazenamento disponível, não quebra", () => {
    expect(lerUltimoEmail(null)).toBe("");
    expect(() => gravarUltimoEmail("a@b.co", null)).not.toThrow();
    expect(() => apagarUltimoEmail(null)).not.toThrow();
  });
});
