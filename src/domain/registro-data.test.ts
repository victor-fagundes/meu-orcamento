import { describe, expect, it } from "vitest";
import { dataInicialRegistro } from "./registro-data";

describe("dataInicialRegistro (067, R4)", () => {
  it("no mês atual, é hoje", () => {
    expect(dataInicialRegistro("2026-12", "2026-12-02")).toBe("2026-12-02");
  });

  it("em outro mês, é o dia 1 daquele mês", () => {
    expect(dataInicialRegistro("2026-10", "2026-12-02")).toBe("2026-10-01");
    expect(dataInicialRegistro("2027-01", "2026-12-31")).toBe("2027-01-01");
    expect(dataInicialRegistro("2026-02", "2026-12-31")).toBe("2026-02-01");
  });

  it("sem mês na tela (Ano, Ajustes), é hoje", () => {
    expect(dataInicialRegistro(null, "2026-12-02")).toBe("2026-12-02");
  });

  it("mês inválido é tratado como sem mês", () => {
    expect(dataInicialRegistro("2026-13", "2026-12-02")).toBe("2026-12-02");
    expect(dataInicialRegistro("abc", "2026-12-02")).toBe("2026-12-02");
  });
});
