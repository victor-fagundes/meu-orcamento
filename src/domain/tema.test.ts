import { describe, expect, it } from "vitest";
import { MODO_TEMA_PADRAO, OPCOES_TEMA, atributoTema, ehModoTema } from "./tema";

describe("tema (068)", () => {
  it("aceita só os três valores (R3, CA8)", () => {
    expect(ehModoTema("light")).toBe(true);
    expect(ehModoTema("dark")).toBe(true);
    expect(ehModoTema("system")).toBe(true);
    for (const v of ["", "escuro", "DARK", null, undefined, 1, {}]) expect(ehModoTema(v)).toBe(false);
  });

  it("padrão é Claro (R2)", () => {
    expect(MODO_TEMA_PADRAO).toBe("light");
  });

  it("opções na ordem Claro, Escuro, Automático, com nome acessível na terceira (R1)", () => {
    expect(OPCOES_TEMA.map((o) => o.rotulo)).toEqual(["Claro", "Escuro", "Automático"]);
    expect(OPCOES_TEMA.map((o) => o.valor)).toEqual(["light", "dark", "system"]);
    expect(OPCOES_TEMA[2]?.rotuloAcessivel).toBe("Automático, igual ao aparelho");
  });

  it("Automático não fixa o tema na página: o aparelho decide (R4)", () => {
    expect(atributoTema("light")).toBe("light");
    expect(atributoTema("dark")).toBe("dark");
    expect(atributoTema("system")).toBeNull();
  });
});
