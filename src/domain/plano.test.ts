import { describe, expect, it } from "vitest";
import {
  aplicarATodos,
  aplicarValorAoMes,
  aplicarValorAoMesESeguintes,
  copiarMesAnterior,
  itensParaCopiar,
  lerAnoDoPlano,
  lerValorDoPlano,
  parsePlanoFromBRLInputs,
  podeCopiarTudo,
  situacaoDaCopia,
} from "./plano";

describe("plano", () => {
  it("aplicar a todos", () => {
    expect(aplicarATodos(650000)).toEqual(Array(12).fill(650000));
  });

  it("copiar mês anterior só no mês corrente", () => {
    const base = [100, 200, 300, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    expect(copiarMesAnterior(base, 2)).toEqual([100, 200, 200, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    expect(copiarMesAnterior(base, 0)).toEqual(base);
  });

  it("lê o valor do plano sem float", () => {
    expect(lerValorDoPlano("")).toEqual({ ok: false, error: "Informe o valor do plano." });
    expect(lerValorDoPlano("-1")).toEqual({ ok: false, error: "Informe um valor maior ou igual a zero." });
    expect(lerValorDoPlano("1,234")).toEqual({ ok: false, error: "Use no máximo duas casas decimais." });
    expect(lerValorDoPlano("0")).toEqual({ ok: true, centavos: 0 });
    expect(lerValorDoPlano("0,00")).toEqual({ ok: true, centavos: 0 });
  });

  it("grava o mês aberto e, com o interruptor, os seguintes", () => {
    const zeros = Array(12).fill(0);
    const novembro = aplicarValorAoMes(zeros, 10, 40000);
    expect(novembro[10]).toBe(40000);
    expect(novembro.filter((valor) => valor === 40000)).toHaveLength(1);
    const seguintes = aplicarValorAoMesESeguintes(zeros, 10, 40000);
    expect(seguintes.slice(0, 10)).toEqual(Array(10).fill(0));
    expect(seguintes[10]).toBe(40000);
    expect(seguintes[11]).toBe(40000);
    expect(aplicarValorAoMesESeguintes(zeros, 11, 40000)[11]).toBe(40000);
    expect(aplicarValorAoMesESeguintes(zeros, 11, 40000).slice(0, 11)).toEqual(Array(11).fill(0));
  });

  it("janeiro não copia", () => {
    const base = [100, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    expect(copiarMesAnterior(base, 0)).toEqual(base);
  });

  it("parse inputs BRL", () => {
    const r = parsePlanoFromBRLInputs(Array(12).fill("65,00"));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.plano[0]).toBe(6500);
  });
});

describe("copiar ano anterior (059)", () => {
  const zeros = Array<number>(12).fill(0);
  const aluguel = [...Array<number>(11).fill(180000), 190000];
  const janeiro = [200000, ...Array<number>(11).fill(0)];

  it("CA5: ano vazio recebe os 12 valores sem perguntar", () => {
    expect(situacaoDaCopia(aluguel, zeros)).toBe("copiar");
    expect(aluguel.reduce((s, v) => s + v, 0)).toBe(2170000);
  });

  it("CA6: ano anterior zerado não tem o que copiar, mesmo com valor no ano aberto", () => {
    expect(situacaoDaCopia(zeros, zeros)).toBe("nada");
    expect(situacaoDaCopia(zeros, aluguel)).toBe("nada");
  });

  it("CA7: pergunta se a cópia muda um valor diferente de zero; anos iguais não mudam nada", () => {
    expect(situacaoDaCopia(aluguel, janeiro)).toBe("confirmar");
    expect(situacaoDaCopia(aluguel, [180000, ...Array<number>(11).fill(0)])).toBe("copiar");
    expect(situacaoDaCopia(aluguel, aluguel)).toBe("igual");
  });

  it("CA10: copia os ativos com plano no ano anterior e sem plano no ano", () => {
    const itens = [
      { id: "aluguel", arquivado: false, anterior: aluguel, atual: zeros },
      { id: "mercado", arquivado: false, anterior: zeros, atual: zeros },
      { id: "antigo", arquivado: true, anterior: aluguel, atual: zeros },
    ];
    expect(podeCopiarTudo(itens)).toBe(true);
    expect(itensParaCopiar(itens)).toEqual(["aluguel"]);
  });

  it("CA11: sem botão com plano no ano ou com o ano anterior zerado; item com plano não é tocado", () => {
    const comPlano = [
      { id: "aluguel", arquivado: false, anterior: aluguel, atual: janeiro },
      { id: "salario", arquivado: false, anterior: aluguel, atual: zeros },
    ];
    expect(podeCopiarTudo(comPlano)).toBe(false);
    expect(itensParaCopiar(comPlano)).toEqual(["salario"]);
    expect(podeCopiarTudo([{ id: "a", arquivado: false, anterior: zeros, atual: zeros }])).toBe(false);
    expect(podeCopiarTudo([{ id: "a", arquivado: true, anterior: aluguel, atual: zeros }])).toBe(false);
    expect(
      podeCopiarTudo([
        { id: "a", arquivado: false, anterior: aluguel, atual: zeros },
        { id: "velho", arquivado: true, anterior: zeros, atual: janeiro },
      ]),
    ).toBe(true);
  });

  it("CA16: ano de 2000 a 2099", () => {
    expect(lerAnoDoPlano(2027)).toBe(2027);
    expect(lerAnoDoPlano("2027")).toBe(2027);
    for (const ruim of [1999, 2100, 2027.5, "27", "abc", "", null, undefined, {}]) expect(lerAnoDoPlano(ruim)).toBeNull();
  });
});
