import { describe, expect, it } from "vitest";
import { buildPdfPreview, type PdfPreviewRow } from "./import-pdf";
import { paginaDeTexto } from "@/test/pdf";
import { aplicarData, aplicarValor, textoDoValor, valorComSinal } from "./import-pdf-valor";

function linha(patch: Partial<PdfPreviewRow> = {}): PdfPreviewRow {
  return {
    n: 1,
    ok: true,
    dt: "2026-11-12",
    desc: "Mercado",
    valCents: 18640,
    totalCents: 18640,
    parcelaN: null,
    parcelaTotal: null,
    estorno: false,
    ignore: false,
    itemId: null,
    itemHint: "Alimentação",
    ...patch,
  };
}

describe("valor da linha da fatura", () => {
  it("CA1: mostra e lê em reais, com centavos inteiros", () => {
    expect(textoDoValor(linha())).toBe("R$ 186,40");
    const nova = aplicarValor(linha(), "1.234,56");
    expect(nova.valCents).toBe(123456);
    expect(nova.totalCents).toBe(123456);
    expect(nova.ok).toBe(true);
    expect(textoDoValor(nova)).toBe("R$ 1.234,56");
  });

  it.each([
    ["", "Informe o valor."],
    ["   ", "Informe o valor."],
    ["abc", "Valor inválido."],
    ["186,", "Valor inválido."],
    ["186.40", "Valor inválido."],
    ["0", "O valor precisa ser diferente de zero."],
    ["-0", "O valor precisa ser diferente de zero."],
  ])("CA2: %j mostra o erro e tira a linha da importação", (texto, erro) => {
    const nova = aplicarValor(linha(), texto);
    expect(nova.erroValor).toBe(erro);
    expect(nova.ok).toBe(false);
    expect(textoDoValor(nova)).toBe(texto);
  });

  it("CA2: ponto de milhar é milhar", () => {
    expect(aplicarValor(linha(), "1.234").valCents).toBe(123400);
  });

  it("CA3: estorno aparece com sinal; o sinal digitado marca e desmarca", () => {
    const estorno = linha({ estorno: true, valCents: 2000, totalCents: 2000 });
    expect(textoDoValor(estorno)).toBe("−R$ 20,00");
    expect(valorComSinal(estorno)).toBe(-2000);
    const positivo = aplicarValor(estorno, "40,00");
    expect(positivo.estorno).toBe(false);
    expect(positivo.valCents).toBe(4000);
    const negativo = aplicarValor(linha(), "-40,00");
    expect(negativo.estorno).toBe(true);
    expect(negativo.valCents).toBe(4000);
    expect(aplicarValor(estorno, textoDoValor(estorno))).toEqual(estorno);
  });

  it("CA4: corrigir traz a linha de volta", () => {
    const corrigida = aplicarValor(aplicarValor(linha(), "abc"), "10,00");
    expect(corrigida.ok).toBe(true);
    expect(corrigida.erroValor).toBeUndefined();
    expect(corrigida.why).toBeUndefined();
    expect(corrigida.valCents).toBe(1000);
  });

  it("plano 4: trocar a data não reativa valor inválido", () => {
    const invalida = aplicarValor(linha(), "abc");
    const comData = aplicarData(invalida, "2026-11-20");
    expect(comData.dt).toBe("2026-11-20");
    expect(comData.ok).toBe(false);
    expect(comData.erroValor).toBe("Valor inválido.");
    const semData = aplicarData(linha(), null);
    expect(semData.ok).toBe(false);
    expect(semData.why).toBe("Data inválida");
    expect(aplicarValor(semData, "10,00").ok).toBe(false);
    expect(aplicarData(semData, "2026-11-20").ok).toBe(true);
  });

  it("plano 5: desmarcada continua desmarcada; a que veio inválida entra ao corrigir", () => {
    const desmarcada = linha({ ignore: true });
    expect(aplicarValor(aplicarValor(desmarcada, "abc"), "10,00").ignore).toBe(true);
    const { rows } = buildPdfPreview([paginaDeTexto("12/11/2026 LOJA 0,00")]);
    expect(rows[0]).toMatchObject({ ok: false, ignore: false });
    expect(aplicarValor(rows[0]!, "10,00")).toMatchObject({ ok: true, ignore: false });
  });

  it("plano 6: parcelada usa o valor da linha", () => {
    const nova = aplicarValor(linha({ parcelaN: 1, parcelaTotal: 12 }), "10,00");
    expect(nova).toMatchObject({ valCents: 1000, totalCents: 1000, parcelaTotal: 12 });
  });
});
