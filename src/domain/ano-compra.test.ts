import { describe, expect, it } from "vitest";
import { paginaDeTexto } from "@/test/pdf";
import {
  dataSemAno,
  datarLinhas,
  faltaAno,
  limitesDoMes,
  limitesDoVencimento,
  opcoesDoCampo,
  vencimentoImpresso,
} from "./ano-compra";
import { outroCartaoComTudo } from "./duplicata-fatura";
import { buildPdfPreview, type PdfPreviewRow } from "./import-pdf";
import { aplicarData, aplicarValor } from "./import-pdf-valor";
import { faltaMes } from "./mes-parcela";

const ler = (texto: string) => buildPdfPreview([paginaDeTexto(texto)]);
const linhas = (texto: string) => ler(texto).rows;

describe("vencimento impresso (R1)", () => {
  const venc = (texto: string, inter = false) => vencimentoImpresso([paginaDeTexto(texto)], inter);

  it.each([
    "Vencimento 28/01/2027 R$ 249,28",
    "VENCIMENTO: 28/01/2027",
    "Data de vencimento 28-01-2027",
    "vencimento 28/01/27",
    "Vencimento em 28 de jan. 2027",
    "Emissão 10/01/2027 Vencimento 28/01/2027",
    "Vencimento 28/01 e 28/01/2027",
    "Vencimento 31/02/2027 28/01/2027",
  ])("%s", (texto) => {
    expect(venc(texto)).toBe("2027-01-28");
  });

  it.each([
    "Vencimento 28/01",
    "28/01/2027 Vencimento",
    "Vencimento\n28/01/2027",
    "Fechamento 28/01/2027",
    "Vencimentos 28/01/2027",
  ])("não vale: %s", (texto) => {
    expect(venc(texto)).toBeNull();
  });

  it("vale o primeiro, e na fatura do Inter o boleto não conta", () => {
    expect(venc("Vencimento 28/01/2027\nVencimento 28/02/2027")).toBe("2027-01-28");
    const boleto = "Recibo do Pagador\nVencimento 28/01/2028";
    expect(venc(boleto, true)).toBeNull();
    expect(venc(boleto, false)).toBe("2028-01-28");
  });
});

describe("ano da data (R2 a R4, R6)", () => {
  const data = (dia: number, mes: number, k = 1, seguinte = false, vencimento = "2027-01-28") =>
    dataSemAno({ dia, mes, seguinte }, k, limitesDoVencimento(vencimento));

  it("R2: a mais recente que não passa do limite", () => {
    expect(data(28, 12)).toBe("2026-12-28");
    expect(data(10, 1)).toBe("2027-01-10");
    expect(data(28, 1)).toBe("2027-01-28");
    expect(data(29, 1)).toBe("2026-01-29");
  });

  it("R3: parcelas de 13 em diante e múltiplas de 12", () => {
    expect(data(10, 1, 13)).toBe("2026-01-10");
    expect(data(10, 12, 14)).toBe("2025-12-10");
    expect(data(22, 1, 11)).toBe("2027-01-22");
    expect(data(22, 1, 12)).toBe("2026-01-22");
    expect(data(13, 1, 12)).toBe("2027-01-13");
    expect(data(22, 1, 24)).toBe("2025-01-22");
    expect(data(22, 1, 25)).toBe("2025-01-22");
  });

  it("R4: próximas faturas", () => {
    expect(data(10, 2, 3, true)).toBe("2027-02-10");
    expect(data(10, 12, 3, true)).toBe("2026-12-10");
    expect(data(10, 2, 1, true)).toBe("2027-02-10");
    expect(data(10, 2, 13, true)).toBe("2026-02-10");
    expect(data(10, 10, 3, true)).toBe("2026-10-10");
    expect(data(10, 9, 3, true)).toBe("2027-09-10");
  });

  it("R6: o ano vem antes da conferência do dia", () => {
    expect(data(31, 2)).toBeNull();
    expect(data(29, 2)).toBeNull();
    expect(data(29, 2, 1, false, "2028-03-28")).toBe("2028-02-29");
  });

  it("R8: limites do mês escolhido", () => {
    expect(limitesDoMes("2027-01", 20)).toEqual({ geral: "2027-01-31", multiploDe12: "2027-01-19" });
    expect(limitesDoMes("2027-01", 1)).toEqual({ geral: "2027-01-31", multiploDe12: "2026-12-31" });
    expect(limitesDoMes("2028-02", null)).toEqual({ geral: "2028-02-29", multiploDe12: "2028-02-29" });
    expect(limitesDoVencimento("2027-01-10")).toEqual({ geral: "2027-01-10", multiploDe12: "2026-12-26" });
  });
});

describe("linha sem ano até a escolha (R8)", () => {
  const contexto = { diaFechamento: 20, mesFatura: "2027-01" };
  const semMes = { diaFechamento: 20, mesFatura: null };

  it("fica válida, com dia e mês, e falta o mês para gravar", () => {
    const { rows, confidence } = ler("28/12 MERCADO ALFA 150,90");
    expect(rows).toMatchObject([{ ok: true, dt: null, semAno: { dia: 28, mes: 12, seguinte: false } }]);
    expect(confidence).toBe(100);
    expect(faltaAno(rows[0]!)).toBe(true);
    expect(faltaMes(rows, [true], semMes)).toBe(true);
    expect(faltaMes(rows, [false], semMes)).toBe(false);
  });

  it("escolher dá o ano; trocar o mês recalcula; tirar o mês volta", () => {
    const rows = linhas("28/12 MERCADO ALFA 150,90");
    const janeiro = datarLinhas(rows, contexto);
    expect(janeiro[0]!.dt).toBe("2026-12-28");
    expect(datarLinhas(janeiro, { ...contexto, mesFatura: "2028-01" })[0]!.dt).toBe("2027-12-28");
    expect(datarLinhas(janeiro, semMes)).toEqual(rows);
  });

  it("29/02 conta como válida até o ano que não a tem, e volta em outro mês", () => {
    const rows = linhas("29/02 LOJA 20,00");
    expect(rows[0]!.ok).toBe(true);
    const ruim = datarLinhas(rows, contexto);
    expect(ruim[0]).toMatchObject({ ok: false, why: "Data inválida", dt: null });
    expect(faltaAno(ruim[0]!)).toBe(false);
    expect(opcoesDoCampo(ruim, 20, "ignore", "2027-01")).toHaveLength(14);
    expect(datarLinhas(ruim, { ...contexto, mesFatura: "2028-03" })[0]).toMatchObject({ ok: true, dt: "2028-02-29" });
  });

  it("31/02 é inválida e não pede o mês", () => {
    const rows = linhas("31/02 LOJA 20,00");
    expect(rows[0]).toMatchObject({ ok: false, why: "Data inválida" });
    expect(opcoesDoCampo(rows, 20, "ignore", "2027-01")).toEqual([]);
  });

  it("valor inválido continua inválido com o ano; corrigido, volta a faltar o mês", () => {
    const rows = linhas("28/12 LOJA 12345");
    expect(datarLinhas(rows, contexto)[0]).toMatchObject({ ok: false, why: "Valor inválido", dt: "2026-12-28" });
    const corrigida = aplicarValor(rows[0]!, "55,30");
    expect(corrigida).toMatchObject({ ok: true, valCents: 5530 });
    expect(faltaAno(corrigida)).toBe(true);
  });

  it("R5: data editada não muda mais com o mês", () => {
    const editada = aplicarData(datarLinhas(linhas("28/12 LOJA 20,00"), contexto)[0]!, "2026-01-10");
    expect(editada.semAno).toBeUndefined();
    expect(datarLinhas([editada], { ...contexto, mesFatura: "2028-01" })[0]!.dt).toBe("2026-01-10");
  });

  it("semAno malformado vindo da API é data inválida", () => {
    const row = linhas("28/12 LOJA 20,00")[0]!;
    const ruim = { ...row, semAno: { dia: "28", mes: 99 } } as unknown as PdfPreviewRow;
    expect(datarLinhas([ruim], contexto)[0]).toMatchObject({ ok: false, dt: null });
  });

  it("opções: 12 meses antes do mês da importação até o seguinte", () => {
    const opcoes = opcoesDoCampo(linhas("28/12 LOJA 20,00"), 20, "ignore", "2027-01");
    expect([opcoes[0], opcoes.at(-1), opcoes.length]).toEqual(["2026-01", "2027-02", 14]);
  });

  it("linha ignorada não pede; estorno só com Importar como receita", () => {
    expect(opcoesDoCampo(linhas("05/01 PAGAMENTO 500,00"), 20, "R", "2027-01")).toEqual([]);
    const estorno = linhas("30/12 LOJA -20,00");
    expect(opcoesDoCampo(estorno, 20, "ignore", "2027-01")).toEqual([]);
    expect(opcoesDoCampo(estorno, 20, "R", "2027-01")).toHaveLength(14);
  });

  it("com ano em tudo que se grava, valem as opções da 055, e o mês escolhido não as esconde", () => {
    const rows = linhas("28/12 PAGAMENTO 1,00\n12/10/2026 LOJA ZETA 04/12 33,33");
    const esperado = ["2026-10", "2026-11", "2026-12", "2027-01", "2027-02"];
    expect(opcoesDoCampo(rows, 20, "ignore", "2027-01")).toEqual(esperado);
    expect(opcoesDoCampo(datarLinhas(rows, contexto), 20, "ignore", "2027-01")).toEqual(esperado);
  });

  it("linha sem ano impede o aviso de outro cartão", () => {
    const rows = linhas("10/12/2026 LOJA 20,00\n28/12 LOJA B 10,00");
    const existente = {
      id: "1",
      data: "2026-12-10",
      competencia: "2026-12",
      valorCentavos: 2000,
      descricao: "LOJA",
      cartaoId: "y",
      receita: false,
      parcelaN: null,
      parcelaTotal: null,
    };
    expect(outroCartaoComTudo(rows, [existente], "x", ["x", "y"])).toBeNull();
    expect(outroCartaoComTudo(rows.slice(0, 1), [existente], "x", ["x", "y"])).toBe("y");
  });
});
