import { describe, expect, it } from "vitest";
import { formatarBRL } from "../../packages/design-system/src/core/formatters.ts";
import {
  alertasDoMes,
  bannerFromAlertas,
  ERRO_LIMITE_PCT,
  fraseDoBannerDoOrcamento,
  validarLimitePct,
  validateGlobalPct,
  type CatAgg,
} from "./alertas";

const cat = (grupo: string, plano: number, realizado: number, tipo: CatAgg["tipo"] = "V"): CatAgg => ({
  tipo,
  grupo,
  plano,
  realizado,
});
const deCategoria = (c: CatAgg[], globalPct = 80) => alertasDoMes(0, 0, c, { globalPct });
const frases = (c: CatAgg[], globalPct = 80) => deCategoria(c, globalPct).map((a) => a.msg);
const total = (plano: number, realizado: number, globalPct = 80) => alertasDoMes(plano, realizado, [], { globalPct });

describe("alertas", () => {
  it("aceita 1 e 100 e recusa o resto sem apertar", () => {
    expect(validarLimitePct(1)).toEqual({ ok: true, valor: 1 });
    expect(validarLimitePct(100)).toEqual({ ok: true, valor: 100 });
    expect(validarLimitePct(0)).toEqual({ ok: false, error: ERRO_LIMITE_PCT });
    expect(validarLimitePct(101)).toEqual({ ok: false, error: ERRO_LIMITE_PCT });
    expect(validarLimitePct(80.5).ok).toBe(false);
    expect(validarLimitePct("80").ok).toBe(false);
    expect(validateGlobalPct(80)).toBe(80);
    expect(() => validateGlobalPct(0)).toThrow(ERRO_LIMITE_PCT);
  });

  it("050 CA6: só o limite global decide o preventivo da categoria", () => {
    const comLimiteAntigo = { globalPct: 80, cats: { Habitação: 50 } };
    const categoria = (realizado: number) => [cat("Habitação", 10000, realizado)];
    expect(alertasDoMes(10000, 6000, categoria(6000), comLimiteAntigo)).toEqual([]);
    expect(alertasDoMes(10000, 8000, categoria(8000), comLimiteAntigo)).toContainEqual({
      nivel: "wa",
      estado: "atencao",
      escopo: "cat",
      cat: "Habitação",
      msg: "Habitação chegou a 80% do planejado.",
    });
  });
});

describe("062 CA5 e CA7: estado em centavos e frases da categoria", () => {
  it.each([
    [7999, []],
    [8000, ["Lazer chegou a 80% do planejado."]],
    [8001, ["Lazer passou de 80% do planejado."]],
    [9999, ["Lazer passou de 80% do planejado."]],
    [10000, ["Lazer está no limite do planejado."]],
    [10001, [`Lazer estourou em ${formatarBRL(1)}.`]],
  ])("gasto %i de 10000", (realizado, esperado) => {
    expect(frases([cat("Lazer", 10000, realizado)])).toEqual(esperado);
  });

  it("níveis e estados", () => {
    const nivel = (plano: number, realizado: number) => deCategoria([cat("Lazer", plano, realizado)])[0];
    expect(nivel(10000, 10001)).toMatchObject({ nivel: "er", estado: "estouro" });
    expect(nivel(0, 100)).toMatchObject({ nivel: "er", estado: "sem-plano" });
    expect(nivel(10000, 8000)).toMatchObject({ nivel: "wa", estado: "atencao" });
    expect(nivel(225000, 225000)).toMatchObject({ nivel: "in", estado: "no-limite" });
    expect(nivel(225000, 225001)?.msg).toBe(`Lazer estourou em ${formatarBRL(1)}.`);
  });

  it("limite 100: 9999 não avisa e 10000 está no limite", () => {
    expect(frases([cat("Lazer", 10000, 9999)], 100)).toEqual([]);
    expect(frases([cat("Lazer", 10000, 10000)], 100)).toEqual(["Lazer está no limite do planejado."]);
  });

  it("limite que não divide exato não usa ponto flutuante", () => {
    // 29% de 100 = 29: em ponto flutuante, 0,29 × 100 dá 28,999…
    expect(frases([cat("Lazer", 100, 29)], 29)).toEqual(["Lazer chegou a 29% do planejado."]);
    expect(frases([cat("Lazer", 100, 28)], 29)).toEqual([]);
    expect(frases([cat("Lazer", 333, 267)])).toEqual(["Lazer passou de 80% do planejado."]);
  });

  it("plano zero: sem gasto nada; com gasto, erro", () => {
    expect(frases([cat("Lazer", 0, 0)])).toEqual([]);
    expect(frases([cat("Lazer", 0, 1)])).toEqual(["Lazer tem gasto sem valor planejado."]);
  });

  it("plano zero com estorno não avisa", () => {
    expect(frases([cat("Lazer", 0, -100)])).toEqual([]);
  });
});

describe("062 CA5: total no plural", () => {
  it.each([
    [7999, []],
    [8000, ["As despesas do mês chegaram a 80% do planejado."]],
    [8001, ["As despesas do mês passaram de 80% do planejado."]],
    [10000, ["As despesas do mês estão no limite do planejado."]],
    [10001, [`As despesas do mês estouraram em ${formatarBRL(1)}.`]],
  ])("gasto %i de 10000", (realizado, esperado) => {
    expect(total(10000, realizado).map((a) => a.msg)).toEqual(esperado);
  });

  it("plano zero não gera alerta do total", () => {
    expect(total(0, 5000)).toEqual([]);
  });
});

describe("062 CA6: ordem do banner", () => {
  it("estouro vence atenção, e atenção vence no limite, em qualquer ordem da lista", () => {
    const limite = cat("Moradia", 10000, 10000, "F");
    const atencao = cat("Alimentação", 10000, 8500);
    const estouro = cat("Lazer", 10000, 10500);
    const banner = bannerFromAlertas(deCategoria([limite, atencao, estouro]));
    expect(banner).toMatchObject({ nivel: "er", estado: "estouro", more: 2, msg: `Lazer estourou em ${formatarBRL(500)}.` });
    expect(bannerFromAlertas(deCategoria([limite, atencao]))).toMatchObject({ nivel: "wa", more: 1 });
    expect(bannerFromAlertas(deCategoria([limite]))).toMatchObject({ nivel: "in", more: 0 });
    expect(bannerFromAlertas([])).toBeNull();
  });

  it("no empate, total antes das categorias; os dois erros empatam", () => {
    const als = alertasDoMes(10000, 10001, [cat("Lazer", 0, 100), cat("Saúde", 100, 101)], { globalPct: 80 });
    expect(bannerFromAlertas(als)).toMatchObject({ msg: `As despesas do mês estouraram em ${formatarBRL(1)}.`, more: 2 });
    expect(bannerFromAlertas(deCategoria([cat("Lazer", 0, 100), cat("Saúde", 100, 101)]))?.estado).toBe("sem-plano");
  });

  it("CA7: só o estouro ganha a segunda frase no Orçamento", () => {
    const frase = (c: CatAgg) => {
      const banner = bannerFromAlertas(deCategoria([c]));
      return banner ? fraseDoBannerDoOrcamento(banner) : null;
    };
    expect(frase(cat("Lazer", 100, 101))).toBe(`Lazer estourou em ${formatarBRL(1)}. Revise o plano ou os lançamentos do mês.`);
    expect(frase(cat("Lazer", 0, 101))).toBe("Lazer tem gasto sem valor planejado.");
    expect(frase(cat("Lazer", 100, 90))).toBe("Lazer passou de 80% do planejado.");
    expect(frase(cat("Lazer", 100, 100))).toBe("Lazer está no limite do planejado.");
  });
});

describe("062 CA9: mesmo nome em dois tipos (D-25)", () => {
  it("só uma Saúde em alerta: sem o tipo, mesmo com outra Saúde no catálogo", () => {
    expect(frases([cat("Saúde", 10000, 10100, "F"), cat("Saúde", 50000, 100, "E")])).toEqual([
      `Saúde estourou em ${formatarBRL(100)}.`,
    ]);
    expect(frases([cat("Saúde", 10000, 10000, "F"), cat("Saúde", 0, 0, "E")])).toEqual(["Saúde está no limite do planejado."]);
  });

  it("duas Saúde em alerta: cada uma com o seu tipo", () => {
    expect(frases([cat("Saúde", 10000, 10100, "F"), cat("Saúde", 10000, 10000, "E")])).toEqual([
      `Saúde (Fixas) estourou em ${formatarBRL(100)}.`,
      "Saúde (Anuais) está no limite do planejado.",
    ]);
  });

  it("as duas em atenção: duas frases, cada uma com o seu tipo; Anuais também", () => {
    expect(frases([cat("Lazer", 10000, 8500, "F"), cat("Lazer", 20000, 17000, "V")])).toEqual([
      "Lazer (Fixas) passou de 80% do planejado.",
      "Lazer (Variáveis) passou de 80% do planejado.",
    ]);
    expect(frases([cat("Saúde", 0, 100, "E"), cat("Saúde", 10000, 0, "F")])).toEqual(["Saúde tem gasto sem valor planejado."]);
  });

  it("maiúscula e acento não escondem a repetição; nome que não se repete fica sem o tipo", () => {
    expect(frases([cat("saude", 100, 90, "F"), cat("Saúde", 100, 100, "V"), cat("Mercado", 100, 90)])).toEqual([
      "saude (Fixas) passou de 80% do planejado.",
      "Saúde (Variáveis) está no limite do planejado.",
      "Mercado passou de 80% do planejado.",
    ]);
  });
});
