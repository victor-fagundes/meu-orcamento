import { describe, expect, it } from "vitest";
import {
  buildPdfPreview,
  detectPdfIssuer,
  detectPdfScan,
  parseParcelaFromDesc,
} from "./import-pdf";
import { paginaDeTexto } from "@/test/pdf";

describe("import pdf", () => {
  it("detecta emissor e scan", () => {
    expect(detectPdfIssuer("Fatura Banco Inter cartão")).toBe("inter");
    expect(detectPdfIssuer("Nu Pagamentos S.A.")).toBe("nubank");
    expect(detectPdfScan("")).toBe(true);
    expect(detectPdfScan("a".repeat(50))).toBe(false);
  });

  it("parcela e linhas genéricas", () => {
    expect(parseParcelaFromDesc("LOJA XYZ 3/12")).toEqual({ n: 3, total: 12 });
    expect(parseParcelaFromDesc("Parc. 02 de 06")).toEqual({ n: 2, total: 6 });

    const text = `
Fatura Inter
10/05/2026 SUPERMERCADO ABC 150,90
11/05/2026 UBER TRIP 03/12 45,00
12/05/2026 ESTORNO LOJA 20,00-
TOTAL FATURA 1000,00
`;
    const { issuer, rows, confidence } = buildPdfPreview([paginaDeTexto(text)]);
    expect(issuer).toBe("inter");
    expect(rows.filter((r) => r.ok)).toHaveLength(3);
    const uber = rows.find((r) => /UBER/i.test(r.desc));
    expect(uber?.parcelaTotal).toBe(12);
    expect(uber?.valCents).toBe(4500);
    expect(rows.some((r) => /total/i.test(r.desc))).toBe(false);
    expect(confidence).toBeGreaterThan(50);
  });
});

describe("descrição da parcela (058 CA4)", () => {
  const linhaDe = (desc: string) => buildPdfPreview([paginaDeTexto(`12/06/2026 ${desc} 33,33`)]).rows[0];

  it.each(["(Parcela 03 de 12)", "(03/12)", "Parcela 03/12", "parc. 03/12", "(parc. 3/12)", "03/12"])("%s", (marca) => {
    expect(linhaDe(`LOJA ZETA ${marca}`)).toMatchObject({ desc: "LOJA ZETA", parcelaN: 3, parcelaTotal: 12 });
  });

  it.each(["LOJA (Parcela )", "CURSO PARCELA UNICA", "LOJA (Parcela 13 de 12)"])("%s não muda", (desc) => {
    expect(linhaDe(desc)).toMatchObject({ desc, parcelaN: null, parcelaTotal: null });
  });

  it("ponto 3: a forma escrita tem preferência", () => {
    expect(linhaDe("LOJA 24/48 (Parcela 03 de 12)")).toMatchObject({ desc: "LOJA 24/48", parcelaN: 3, parcelaTotal: 12 });
    expect(linhaDe("LOJA 02/03 04/05")).toMatchObject({ desc: "LOJA 04/05", parcelaN: 2, parcelaTotal: 3 });
  });

  it("parêntese que não é da marca fica", () => {
    expect(linhaDe("LOJA (SP 03/12)")).toMatchObject({ desc: "LOJA (SP )", parcelaN: 3 });
  });
});
