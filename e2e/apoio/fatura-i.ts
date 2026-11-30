/** Fatura fictícia I da spec 058, no formato do Inter. Nomes, datas e valores inventados. */
export const CABECALHO_I = "Banco Inter Fatura Vencimento 28/06/2026 R$ 249,28";
export const TITULO_BOLETO = "Recibo do Pagador";
export const LINHAS_BOLETO = ["21/06/2026 0001234 DM N 21/06/2026", "28/06/2026 BOLETO 249,28 249,28"] as const;

export const MERCADO = "10 de jun. 2026 MERCADO ALFA - R$ 150,90";
export const MANUAL = "11 de jun. 2026 MANUAL - + R$ 179,00";
export const ZETA = "12 de abr. 2026 LOJA ZETA (Parcela 03 de 12) - R$ 33,33";
export const ETA = "13 de jun. 2026 LOJA ETA (Parcela 01 de 03) - R$ 20,00";
export const PADARIA = "14 de jun. 2026 PADARIA BETA - R$ 45,05";
export const PAGAMENTO = "15 de jun. 2026 PAGAMENTO ON LINE - + R$ 500,00";

export const PAGINA_BOLETO = [CABECALHO_I, TITULO_BOLETO, ...LINHAS_BOLETO];
export const PAGINA_2_I = [CABECALHO_I, MERCADO, MANUAL, ZETA, ETA];
export const PAGINA_3_I = [CABECALHO_I, PADARIA, PAGAMENTO];
export const FATURA_I: string[][] = [PAGINA_BOLETO, PAGINA_2_I, PAGINA_3_I];

/** [data, descrição, centavos, estorno, ignorada] na ordem da prévia. */
export const LINHAS_I: [string, string, number, boolean, boolean][] = [
  ["2026-06-28", "Sem descrição", 24928, false, true],
  ["2026-06-21", "0001234 DM N 21/06/2026", 0, false, true],
  ["2026-06-28", "BOLETO", 0, false, true],
  ["2026-06-28", "Sem descrição", 24928, false, true],
  ["2026-06-10", "MERCADO ALFA", 15090, false, false],
  ["2026-06-11", "MANUAL", 17900, true, false],
  ["2026-04-12", "LOJA ZETA", 3333, false, false],
  ["2026-06-13", "LOJA ETA", 2000, false, false],
  ["2026-06-28", "Sem descrição", 24928, false, true],
  ["2026-06-14", "PADARIA BETA", 4505, false, false],
  ["2026-06-15", "PAGAMENTO ON LINE", 50000, true, true],
];
