/** Fatura fictícia J da spec 056: formato do Inter, sem ano nas compras. Nomes, datas e valores inventados. */
export const CABECALHO_J = "Banco Inter Fatura Vencimento 28/01/2027 R$ 249,28";

export const MERCADO_J = "28 de dez. MERCADO ALFA - R$ 150,90";
export const MANUAL_J = "30 de dez. MANUAL - + R$ 179,00";
export const ZETA_J = "12 de out. LOJA ZETA (Parcela 04 de 12) - R$ 33,33";
export const ETA_J = "29 de dez. LOJA ETA (Parcela 01 de 03) - R$ 20,00";
export const PADARIA_J = "10 de jan. PADARIA BETA - R$ 45,05";
export const PAGAMENTO_J = "05 de jan. PAGAMENTO ON LINE - + R$ 500,00";

const PAGINA_1_J = [MERCADO_J, MANUAL_J, ZETA_J];
const PAGINA_2_J = [ETA_J, PADARIA_J, PAGAMENTO_J];
export const FATURA_J: string[][] = [
  [CABECALHO_J, ...PAGINA_1_J],
  [CABECALHO_J, ...PAGINA_2_J],
];
export const FATURA_J_SEM_CABECALHO: string[][] = [PAGINA_1_J, PAGINA_2_J];

type LinhaJ = [data: string, descricao: string, centavos: number, estorno: boolean, ignorada: boolean];

/** Na ordem da prévia. */
export const LINHAS_J: LinhaJ[] = [
  ["2027-01-28", "Sem descrição", 24928, false, true],
  ["2026-12-28", "MERCADO ALFA", 15090, false, false],
  ["2026-12-30", "MANUAL", 17900, true, false],
  ["2026-10-12", "LOJA ZETA", 3333, false, false],
  ["2027-01-28", "Sem descrição", 24928, false, true],
  ["2026-12-29", "LOJA ETA", 2000, false, false],
  ["2027-01-10", "PADARIA BETA", 4505, false, false],
  ["2027-01-05", "PAGAMENTO ON LINE", 50000, true, true],
];
export const LINHAS_J_SEM_CABECALHO = LINHAS_J.filter(([, descricao]) => descricao !== "Sem descrição");
