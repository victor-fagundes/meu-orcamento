/** Fatura fictícia F da spec 052. */
export const PAGINA_1 = [
  "10/05/2026 MERCADO ALFA 150,90",
  "11/05/2026 PADARIA BETA 45,05",
  "11/05/2026 UBER 22,10",
  "11/05/2026 UBER 22,10",
] as const;

export const COMPRAS_PAGINA_2 = [
  "12/05/2026 LIVRARIA GAMA 30,01",
  "13/05/2026 FARMACIA DELTA 1.234,56",
  "14/05/2026 CINEMA EPSILON 19,99",
] as const;

export const PAGINA_2 = [
  ...COMPRAS_PAGINA_2,
  "14/05/2026 PAGAMENTO RECEBIDO 500,00",
  "Total da fatura 1.524,71",
] as const;

export const CABECALHO = "Fatura do cartão de crédito do banco de teste";
export const RODAPE = "Central de atendimento do banco de teste";

export const FATURA_F: string[][] = [
  [CABECALHO, ...PAGINA_1, RODAPE],
  [CABECALHO, ...PAGINA_2, RODAPE],
];

export const LINHAS_F: [string, string, number][] = [
  ["2026-05-10", "MERCADO ALFA", 15090],
  ["2026-05-11", "PADARIA BETA", 4505],
  ["2026-05-11", "UBER", 2210],
  ["2026-05-11", "UBER", 2210],
  ["2026-05-12", "LIVRARIA GAMA", 3001],
  ["2026-05-13", "FARMACIA DELTA", 123456],
  ["2026-05-14", "CINEMA EPSILON", 1999],
];
