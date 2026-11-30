import { describe, expect, it } from "vitest";
import { inicioDoBoleto } from "./pdf-inter";

describe("início do boleto (058 R6)", () => {
  it.each([
    "Recibo do Pagador",
    "RECIBO DO PAGADOR",
    "Autenticação mecânica - Ficha de Compensação",
    "ficha de compensacao",
    "00000.00000 00000.000000 00000.000000 0 00000000000000",
    "00000000000000000000000000000000000000000000000",
    "077-9 00000.00000 00000.000000 00000.000000 0 00000000000000",
  ])("%s", (texto) => {
    expect(inicioDoBoleto(texto)).toBe(true);
  });

  it.each([
    "00000.00000 00000.000000 00000.000000 0 0000000000000",
    "0000000000000000000000000000000000000000000000",
    "Beneficiário",
    "10/05/2026 LOJA 20,00",
    "RECIBO 20,00",
  ])("não é: %s", (texto) => {
    expect(inicioDoBoleto(texto)).toBe(false);
  });
});
