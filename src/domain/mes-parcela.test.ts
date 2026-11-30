import { describe, expect, it } from "vitest";
import type { PdfPreviewRow } from "./import-pdf";
import { avancarMes, faltaMes, lerMesFatura, mesesDasLinhas, opcoesDeMes } from "./mes-parcela";

type Fechamento = number | null;

function linha(dt: string, patch: Partial<PdfPreviewRow> = {}): PdfPreviewRow {
  const valCents = patch.valCents ?? 3333;
  return {
    n: 1,
    ok: true,
    dt,
    desc: "LOJA ZETA",
    valCents,
    totalCents: valCents,
    parcelaN: null,
    parcelaTotal: null,
    estorno: false,
    ignore: false,
    itemId: null,
    itemHint: "",
    leitura: "compra",
    ...patch,
  };
}

const parcela = (dt: string, k: number, n: number, patch: Partial<PdfPreviewRow> = {}) =>
  linha(dt, { parcelaN: k, parcelaTotal: n, ...patch });
const mercado = (dt: string, patch: Partial<PdfPreviewRow> = {}) =>
  linha(dt, { desc: "MERCADO ALFA", valCents: 15090, ...patch });

/** Mês da última linha. */
function mes(rows: PdfPreviewRow[], diaFechamento: Fechamento, mesFatura: string | null = null) {
  return mesesDasLinhas(rows, { diaFechamento, mesFatura }).at(-1);
}

const porCartao = (rows: PdfPreviewRow[]) => [20, 5, null].map((dia) => mes(rows, dia));

describe("os dois formatos de data", () => {
  it.each([
    ["CA1 original", "2026-05-10", 2, "2026-06-10", ["2026-06", "2026-07", "2026-06"]],
    ["CA2 do mês", "2026-06-10", 2, "2026-06-10", ["2026-06", "2026-07", "2026-06"]],
    ["CA3 original", "2026-05-10", 3, "2026-07-10", ["2026-07", "2026-08", "2026-07"]],
    ["CA4 do mês", "2026-07-10", 3, "2026-07-10", ["2026-07", "2026-08", "2026-07"]],
  ])("%s", (_, data, k, referencia, esperado) => {
    expect(porCartao([mercado(referencia), parcela(data, k, 3)])).toEqual(esperado);
  });

  it("CA5: 1/N fica no mês da data, com ou sem referência", () => {
    expect(porCartao([parcela("2026-05-10", 1, 3)])).toEqual(["2026-05", "2026-06", "2026-05"]);
    expect(porCartao([mercado("2026-06-10"), parcela("2026-05-10", 1, 3)])).toEqual(["2026-05", "2026-06", "2026-05"]);
  });

  it("CA6: véspera do fechamento avança; dia do fechamento já está no período", () => {
    expect(mes([mercado("2026-06-10"), parcela("2026-05-19", 2, 3)], 20)).toBe("2026-06");
    expect(mes([mercado("2026-06-10"), parcela("2026-05-20", 2, 3)], 20)).toBe("2026-06");
  });

  it("CA7: sem fechamento, o período vai da primeira à última data", () => {
    const refs = [mercado("2026-05-20"), mercado("2026-04-22")];
    expect(mes([...refs, parcela("2026-04-18", 2, 3)], null)).toBe("2026-05");
    expect(mes([...refs, parcela("2026-04-25", 2, 3)], null)).toBe("2026-04");
  });

  it("CA8: virada de ano e dia 31", () => {
    expect(porCartao([mercado("2027-02-10"), parcela("2026-11-10", 4, 12)])).toEqual(["2027-02", "2027-03", "2027-02"]);
    expect(mes([mercado("2027-02-28"), parcela("2027-01-31", 2, 3)], null)).toBe("2027-02");
  });

  it("CA9: vale o mês mais frequente; no empate, o mais recente", () => {
    const refs = ["2026-06-10", "2026-06-11", "2026-06-21"].map((d) => mercado(d));
    expect(mes([...refs, parcela("2026-06-10", 2, 3)], 20)).toBe("2026-06");
    expect(mes([refs[0]!, refs[2]!, parcela("2026-06-10", 2, 3)], 20)).toBe("2026-07");
    expect(mes([refs[2]!, refs[0]!, parcela("2026-06-10", 2, 3)], 20)).toBe("2026-07");
  });

  it("CA10: não passa do mês da fatura, com e sem fechamento", () => {
    expect(mes([mercado("2026-06-10"), parcela("2026-05-18", 5, 6)], 20)).toBe("2026-06");
    expect(mes([mercado("2026-06-10"), parcela("2026-05-18", 5, 6)], null)).toBe("2026-06");
  });

  it("CA13: antecipadas ficam no período", () => {
    const rows = [1, 2, 3].map((k) => parcela("2026-05-10", k, 3));
    expect(mesesDasLinhas(rows, { diaFechamento: 20 })).toEqual(["2026-05", "2026-05", "2026-05"]);
  });

  it("CA15: estorno segue a mesma regra e não é referência", () => {
    expect(mes([mercado("2026-06-10"), parcela("2026-05-10", 2, 3, { estorno: true })], 20)).toBe("2026-06");
    expect(mes([mercado("2026-06-10", { estorno: true }), parcela("2026-05-10", 2, 3)], 20)).toBeNull();
  });

  it("CA16: vale a data editada", () => {
    expect(mes([mercado("2026-06-10"), { ...parcela("2026-05-10", 2, 3), dt: "2026-06-10" }], 20)).toBe("2026-06");
  });
});

describe("referências", () => {
  it("CA12: o que a leitura ignorou não conta, mesmo marcado; compra desmarcada conta", () => {
    const vencimento = mercado("2026-07-28", { leitura: "naoCompra" });
    for (const ignore of [true, false]) {
      const rows = [{ ...vencimento, ignore }, mercado("2026-06-10"), parcela("2026-05-10", 2, 3)];
      expect(mes(rows, 20)).toBe("2026-06");
    }
    expect(mes([mercado("2026-06-10", { ignore: true }), parcela("2026-05-10", 2, 3)], 20)).toBe("2026-06");
  });

  it("compra de próximas faturas e linha inválida não contam", () => {
    const k = parcela("2026-05-10", 2, 3);
    expect(mes([mercado("2026-07-28", { leitura: "faturaSeguinte" }), k], 20)).toBeNull();
    expect(mes([mercado("2026-06-10", { ok: false }), k], 20)).toBeNull();
  });

  it("duplicata conta", () => {
    expect(mes([mercado("2026-06-10", { duplicata: true }), parcela("2026-05-10", 2, 3)], 20)).toBe("2026-06");
  });

  it("R8: prévia antiga, sem a marca da leitura, usa as ignoradas que enviar", () => {
    const antiga = (dt: string, ignore: boolean) => mercado(dt, { ignore, leitura: undefined });
    const k = parcela("2026-05-10", 2, 3, { leitura: undefined });
    expect(mes([antiga("2026-07-28", true), antiga("2026-06-10", false), k], 20)).toBe("2026-06");
    expect(mes([antiga("2026-06-10", true), k], 20)).toBeNull();
  });
});

describe("próximas faturas (R5)", () => {
  const seguinte = (dt: string) => parcela(dt, 2, 3, { leitura: "faturaSeguinte" });

  it("CA14: no período avança; depois fica no mês da data", () => {
    expect(mes([mercado("2026-05-10"), seguinte("2026-05-10")], 20)).toBe("2026-06");
    expect(mes([mercado("2026-05-10"), seguinte("2026-06-10")], 20)).toBe("2026-06");
    expect(mes([mercado("2026-05-10"), seguinte("2026-06-10")], null)).toBe("2026-06");
  });

  it("anterior avança sem limite", () => {
    const k = parcela("2026-04-10", 4, 6, { leitura: "faturaSeguinte" });
    expect(mes([mercado("2026-05-10"), k], 20)).toBe("2026-07");
  });

  it("sem referência, o período é o mês escolhido", () => {
    expect(mes([seguinte("2026-05-10")], 20)).toBeNull();
    expect(mes([seguinte("2026-05-10")], 20, "2026-05")).toBe("2026-06");
    expect(mes([seguinte("2026-06-10")], 20, "2026-05")).toBe("2026-06");
  });
});

describe("sem referência (R4)", () => {
  const k2 = parcela("2026-05-10", 2, 3);

  it("CA11: pede o mês; opções até um mês além do maior", () => {
    expect(mes([k2], 20)).toBeNull();
    expect(opcoesDeMes([k2], 20, "ignore")).toEqual(["2026-05", "2026-06", "2026-07"]);
    expect(opcoesDeMes([k2], null, "ignore")).toEqual(["2026-05", "2026-06", "2026-07"]);
    expect(opcoesDeMes([k2], 5, "ignore")).toEqual(["2026-06", "2026-07", "2026-08"]);
    expect(mes([k2], 20, "2026-06")).toBe("2026-06");
    expect(mes([k2], 5, "2026-07")).toBe("2026-07");
  });

  it("CA26: data do mês", () => {
    const k = parcela("2026-06-10", 2, 3);
    expect(opcoesDeMes([k], 20, "ignore")).toEqual(["2026-06", "2026-07", "2026-08"]);
    expect(mes([k], 20, "2026-06")).toBe("2026-06");
  });

  it("CA27: os dois formatos na mesma fatura", () => {
    const rows = [k2, parcela("2026-06-10", 3, 4, { valCents: 2000 })];
    expect(mesesDasLinhas(rows, { diaFechamento: 20, mesFatura: "2026-06" })).toEqual(["2026-06", "2026-06"]);
    expect(opcoesDeMes(rows, 20, "ignore")).toEqual(["2026-05", "2026-06", "2026-07", "2026-08", "2026-09"]);
  });

  it("com referência não há opções e o mês enviado não conta", () => {
    expect(opcoesDeMes([mercado("2026-06-10"), k2], 20, "ignore")).toEqual([]);
    expect(mes([mercado("2026-06-10"), k2], 20, "2026-12")).toBe("2026-06");
  });

  it("linha ignorada, inválida ou estorno ignorado não pede o mês", () => {
    expect(opcoesDeMes([{ ...k2, ignore: true }], 20, "ignore")).toEqual([]);
    expect(opcoesDeMes([{ ...k2, ok: false }], 20, "ignore")).toEqual([]);
    expect(opcoesDeMes([{ ...k2, estorno: true }], 20, "ignore")).toEqual([]);
    expect(opcoesDeMes([{ ...k2, estorno: true }], 20, "R")).toHaveLength(3);
    expect(opcoesDeMes([{ ...k2, duplicata: true }], 20, "ignore")).toHaveLength(3);
  });

  it("falta o mês só se sobrar k/N a gravar", () => {
    const contexto = { diaFechamento: 20 };
    expect(faltaMes([k2], [true], contexto)).toBe(true);
    expect(faltaMes([k2], [false], contexto)).toBe(false);
    expect(faltaMes([k2], [true], { ...contexto, mesFatura: "2026-06" })).toBe(false);
    expect(faltaMes([mercado("2026-06-10"), k2], [true, true], contexto)).toBe(false);
  });

  it("lê só mês que existe", () => {
    expect(lerMesFatura("2026-06")).toBe("2026-06");
    for (const ruim of ["2026-13", "2026-00", "2026-6", "junho", "", null, undefined, 202606]) {
      expect(lerMesFatura(ruim)).toBeNull();
    }
  });
});

it("avança e atravessa o ano", () => {
  expect(avancarMes("2026-11", 3)).toBe("2027-02");
  expect(avancarMes("2026-05", 0)).toBe("2026-05");
});
