import { describe, expect, it } from "vitest";
import { scriptTema } from "./script-tema";

/** Roda o script com uma página e um navegador de mentira. */
function rodar(opcoes: { conta?: string; copia?: string; aparelhoEscuro?: boolean }) {
  const atributos = new Map<string, string>();
  if (opcoes.conta) atributos.set("data-tema-conta", opcoes.conta);
  const guardado = new Map<string, string>();
  if (opcoes.copia) guardado.set("mo-tema", opcoes.copia);
  const documento = {
    documentElement: {
      getAttribute: (n: string) => atributos.get(n) ?? null,
      setAttribute: (n: string, v: string) => void atributos.set(n, v),
    },
  };
  const janela = { matchMedia: () => ({ matches: opcoes.aparelhoEscuro ?? false }) };
  const armazenamento = {
    getItem: (c: string) => guardado.get(c) ?? null,
    setItem: (c: string, v: string) => void guardado.set(c, v),
  };
  new Function("document", "window", "localStorage", scriptTema)(documento, janela, armazenamento);
  return { tema: atributos.get("data-theme") ?? null, copia: guardado.get("mo-tema") ?? null };
}

describe("script de tema (068)", () => {
  it("antes de entrar, sem cópia, fica Claro (R6)", () => {
    expect(rodar({ aparelhoEscuro: true }).tema).toBe("light");
  });

  it("antes de entrar, usa a cópia do navegador (R6)", () => {
    expect(rodar({ copia: "dark" }).tema).toBe("dark");
    expect(rodar({ copia: "system", aparelhoEscuro: true }).tema).toBe("dark");
    expect(rodar({ copia: "system" }).tema).toBe("light");
  });

  it("na área logada não muda o que o servidor marcou e guarda a cópia (R4, R5)", () => {
    const resultado = rodar({ conta: "light", copia: "dark" });
    expect(resultado.tema).toBeNull();
    expect(resultado.copia).toBe("light");
  });
});
