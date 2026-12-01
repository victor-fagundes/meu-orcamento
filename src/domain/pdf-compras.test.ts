import { describe, expect, it } from "vitest";
import { comprasDaLinha } from "./pdf-compras";

/** Sem ano, o leitor dá só o dia e o mês; o ano sai depois (056). */
const datas = (texto: string) => comprasDaLinha(texto).map((c) => c.dt ?? c.diaMes);

describe("datas da fatura (052 CA8)", () => {
  it.each([
    ["10/05/2026 LOJA 1,00", "2026-05-10"],
    ["10/05/26 LOJA 1,00", "2026-05-10"],
    ["10-05-2026 LOJA 1,00", "2026-05-10"],
    ["10/05 LOJA 1,00", { dia: 10, mes: 5 }],
    ["10 MAI LOJA 1,00", { dia: 10, mes: 5 }],
    ["10 de mai. 2026 LOJA 1,00", "2026-05-10"],
    ["1 de março de 2026 LOJA 1,00", "2026-03-01"],
  ])("%s", (texto, dt) => {
    expect(datas(texto)).toEqual([dt]);
  });

  it("data impossível é inválida", () => {
    expect(comprasDaLinha("31/02/2026 LOJA 1,00")).toMatchObject([{ dt: null, valores: [100], desc: "LOJA" }]);
  });

  it("número depois do mês não vira ano", () => {
    expect(comprasDaLinha("10 MAI 99 TAXI 12,00")).toMatchObject([{ dt: null, diaMes: { dia: 10, mes: 5 }, desc: "99 TAXI" }]);
  });

  it("palavra que só começa como mês não é data", () => {
    expect(comprasDaLinha("10 MAIS BARATO 12,00")).toEqual([]);
  });
});

describe("valores da fatura (052 R3)", () => {
  it.each([
    ["1.234,56", 123456, false],
    ["R$ 1.234,56", 123456, false],
    ["-20,00", 2000, true],
    ["20,00-", 2000, true],
    ["R$ -20,00", 2000, true],
    ["-R$ 20,00", 2000, true],
    ["− R$ 20,00", 2000, true],
    ["- 20,00", 2000, false],
    ["- R$ 20,00", 2000, false],
    ["+ R$ 20,00", 2000, true],
    ["+R$ 20,00", 2000, true],
    ["- + R$ 20,00", 2000, true],
    ["+ 20,00", 2000, false],
    ["+20,00", 2000, false],
    ["R$ +20,00", 2000, false],
    ["R$ + 20,00", 2000, false],
  ])("%s", (valor, centavos, estorno) => {
    expect(comprasDaLinha(`10/05/2026 LOJA ${valor}`)).toMatchObject([
      { desc: "LOJA", valores: [centavos], estorno },
    ]);
  });

  it.each(["DISNEY+ R$ 43,90", "DISNEY+R$ 43,90", "DISNEY+43,90", "DISNEY + 43,90"])("058 ajuste 1: %s é compra", (texto) => {
    expect(comprasDaLinha(`10/05/2026 ${texto}`)).toMatchObject([{ desc: "DISNEY", valores: [4390], estorno: false }]);
  });

  it("058: dois valores com + continuam inválidos", () => {
    expect(comprasDaLinha("10/05/2026 LOJA + R$ 10,00 + R$ 5,00")).toMatchObject([{ valores: [1000, 500] }]);
  });

  it.each(["12345", "12,3", "12.34,56", "10.00", "5,00%"])("%s não é valor", (valor) => {
    expect(comprasDaLinha(`10/05/2026 LOJA ${valor}`)).toMatchObject([{ valores: [] }]);
  });
});

describe("compras na linha (052 R2)", () => {
  it("nova data depois do valor começa outra compra, com ou sem ano", () => {
    expect(comprasDaLinha("10/05 LOJA A 1,00 11/05 LOJA B 2,00")).toMatchObject([
      { dt: null, diaMes: { dia: 10, mes: 5 }, desc: "LOJA A", valores: [100], textoAntes: false },
      { dt: null, diaMes: { dia: 11, mes: 5 }, desc: "LOJA B", valores: [200], textoAntes: false },
    ]);
  });

  it("03/12 na descrição é parcela, não data", () => {
    expect(comprasDaLinha("10/05/2026 LOJA 03/12 45,00")).toMatchObject([{ desc: "LOJA 03/12", valores: [4500] }]);
  });

  it("linha sem data não tem compra, nem com parcela", () => {
    expect(comprasDaLinha("Total da fatura 1.524,71")).toEqual([]);
    expect(comprasDaLinha("LOJA 03/12 45,00")).toEqual([]);
  });

  it("texto antes da data: com valor é marcado, sem valor não aparece", () => {
    expect(comprasDaLinha("Vencimento 10/06/2026 Valor 558,30")).toMatchObject([
      { textoAntes: true, valores: [55830] },
    ]);
    expect(comprasDaLinha("Emitida em 10/06/2026 pelo banco")).toEqual([]);
  });

  it("texto depois do valor não conta", () => {
    expect(comprasDaLinha("10/05/2026 LOJA 1,00 BRL")).toMatchObject([{ desc: "LOJA", valores: [100] }]);
  });
});
