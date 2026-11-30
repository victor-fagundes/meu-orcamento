import { describe, expect, it } from "vitest";
import { buildLancamentoDraft } from "./lancamentos";

describe("buildLancamentoDraft", () => {
  it("descrição vazia usa nome do item", () => {
    const r = buildLancamentoDraft({
      itemId: "i1",
      itemNome: "Supermercado",
      itemTipo: "V",
      valorBRL: "50",
      dataISO: "2026-05-10",
      pagamento: "pix",
    });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.descricao).toBe("Supermercado");
  });

  it("R$ 100 / 3× no cartão fecha 25 em 26/05", () => {
    const r = buildLancamentoDraft({
      itemId: "i1",
      itemNome: "Loja",
      itemTipo: "V",
      valorBRL: "100",
      dataISO: "2026-05-26",
      pagamento: "card-1",
      parcelas: 3,
      diaFechamentoCartao: 25,
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.parcelas.map((p) => p.valorCentavos)).toEqual([3334, 3333, 3333]);
    expect(r.parcelas.map((p) => p.competencia)).toEqual(["2026-06", "2026-07", "2026-08"]);
  });

  it("débito força 1 parcela", () => {
    const r = buildLancamentoDraft({
      itemId: "i1",
      itemNome: "X",
      itemTipo: "F",
      valorBRL: "10",
      dataISO: "2026-05-10",
      pagamento: "deb",
      parcelas: 5,
    });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.parcelas).toHaveLength(1);
  });
});

/** 060: compra parcelada em andamento. Z4 começa na 4 de 10. */
describe("buildLancamentoDraft, começando na parcela k (060)", () => {
  const rascunho = (extra: Partial<Parameters<typeof buildLancamentoDraft>[0]> = {}) =>
    buildLancamentoDraft({
      itemId: "i1",
      itemNome: "Outros",
      itemTipo: "V",
      descricao: "ZETA",
      valorBRL: "1000.00",
      dataISO: "2026-05-10",
      pagamento: "c20",
      parcelas: 10,
      parcelaInicial: 4,
      diaFechamentoCartao: 20,
      ...extra,
    });
  const parcelas = (extra: Partial<Parameters<typeof buildLancamentoDraft>[0]> = {}) => {
    const r = rascunho(extra);
    if (!r.ok) throw new Error(r.error);
    return r.parcelas;
  };
  const meses = (extra: Partial<Parameters<typeof buildLancamentoDraft>[0]> = {}) =>
    parcelas(extra).map((p) => p.competencia);

  it("CA1: grava da 4/10 à 10/10, cada uma no seu mês", () => {
    const r = parcelas();
    expect(r.map((p) => [p.n, p.total, p.valorCentavos, p.competencia])).toEqual([
      [4, 10, 10000, "2026-08"],
      [5, 10, 10000, "2026-09"],
      [6, 10, 10000, "2026-10"],
      [7, 10, 10000, "2026-11"],
      [8, 10, 10000, "2026-12"],
      [9, 10, 10000, "2027-01"],
      [10, 10, 10000, "2027-02"],
    ]);
    expect(r.reduce((soma, p) => soma + p.valorCentavos, 0)).toBe(70000);
  });

  it("CA2: cartão 5 e cartão sem fechamento", () => {
    const c5 = meses({ diaFechamentoCartao: 5 });
    expect([c5[0], c5.at(-1), c5.length]).toEqual(["2026-09", "2027-03", 7]);
    const cs = meses({ diaFechamentoCartao: null });
    expect([cs[0], cs.at(-1), cs.length]).toEqual(["2026-08", "2027-02", 7]);
  });

  it("CA3: antes e no dia do fechamento, e na virada do ano", () => {
    expect(meses({ dataISO: "2026-05-19" })[0]).toBe("2026-08");
    expect(meses({ dataISO: "2026-05-20" })[0]).toBe("2026-09");
    const dezembro = meses({ dataISO: "2026-12-25" });
    expect([dezembro[0], dezembro.at(-1)]).toEqual(["2027-04", "2027-10"]);
  });

  it("CA4: o resto fica nas primeiras da compra, não nas primeiras gravadas", () => {
    const seis = parcelas({ valorBRL: "100.00", parcelas: 6 });
    expect(seis.map((p) => p.valorCentavos)).toEqual([1667, 1666, 1666]);
    expect(seis.map((p) => p.competencia)).toEqual(["2026-08", "2026-09", "2026-10"]);
    expect(parcelas({ valorBRL: "100.00", parcelas: 3, parcelaInicial: 2 }).map((p) => p.valorCentavos)).toEqual([3333, 3333]);
  });

  it("CA5: começar na última grava uma só, 10/10", () => {
    expect(parcelas({ parcelaInicial: 10 })).toEqual([{ n: 10, total: 10, valorCentavos: 10000, competencia: "2027-02" }]);
  });

  it.each([undefined, 1])("CA6: parcelaInicial %s é o registro de hoje", (parcelaInicial) => {
    const tres = parcelas({ valorBRL: "100.00", parcelas: 3, parcelaInicial });
    expect(tres.map((p) => [p.n, p.valorCentavos, p.competencia])).toEqual([
      [1, 3334, "2026-05"],
      [2, 3333, "2026-06"],
      [3, 3333, "2026-07"],
    ]);
    expect(parcelas({ valorBRL: "100.00", parcelas: 1, parcelaInicial })).toHaveLength(1);
  });

  it.each([0, 11, -1, 2.5, Number.NaN])("CA8: k = %s em 10x é recusado no campo", (parcelaInicial) => {
    expect(rascunho({ parcelaInicial })).toEqual({
      ok: false,
      campo: "parcelaInicial",
      error: "Comece entre a parcela 1 e a 10.",
    });
  });

  it("CA8: N inválido vem antes de k, e N menor que k acusa k", () => {
    expect(rascunho({ parcelas: 61, parcelaInicial: 70 })).toMatchObject({ ok: false, campo: "parcelas" });
    expect(rascunho({ parcelas: 3 })).toMatchObject({ error: "Comece entre a parcela 1 e a 3." });
    expect(rascunho({ parcelas: 1, parcelaInicial: 2 })).toMatchObject({ error: "Em 1 parcela, comece na 1." });
  });

  it.each([4, 99])("CA9: no Pix, k = %s é ignorado", (parcelaInicial) => {
    expect(parcelas({ pagamento: "pix", parcelaInicial })).toEqual([
      { n: 1, total: 1, valorCentavos: 100000, competencia: "2026-05" },
    ]);
  });

  it("CA20: 1.509,00 em 10x começando na 4 dá 7 de 150,90", () => {
    const r = parcelas({ valorBRL: "1509.00" });
    expect(r.map((p) => p.valorCentavos)).toEqual(Array(7).fill(15090));
    expect(r.reduce((soma, p) => soma + p.valorCentavos, 0)).toBe(105630);
  });

  it.each([1, 4, 10])("CA21: 9 centavos em 10x, começando na %s, é recusado no valor", (parcelaInicial) => {
    expect(rascunho({ valorBRL: "0.09", parcelaInicial })).toEqual({
      ok: false,
      campo: "valor",
      error: "O valor precisa ser de pelo menos R$ 0,01 por parcela.",
    });
  });

  it("CA21: 10 centavos em 10x e 1 centavo à vista são aceitos", () => {
    expect(parcelas({ valorBRL: "0.10" }).map((p) => p.valorCentavos)).toEqual(Array(7).fill(1));
    expect(parcelas({ valorBRL: "0.01", parcelas: 1, parcelaInicial: 1 }).map((p) => p.valorCentavos)).toEqual([1]);
  });
});
