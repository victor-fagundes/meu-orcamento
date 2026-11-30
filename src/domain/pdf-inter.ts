import { semAcento } from "./pdf-compras";

/** Leitura da fatura do Inter (058, D-19). Sem I/O. */

/** 47 dígitos nos blocos 5-5, 5-6, 5-6, 1 e 14, com ou sem pontos e espaços. */
const LINHA_DIGITAVEL = /(?<!\d)\d{5}[.\s]*\d{5}[.\s]*\d{5}[.\s]*\d{6}[.\s]*\d{5}[.\s]*\d{6}[.\s]*\d[.\s]*\d{14}(?!\d)/;

/** R6: a partir desta linha, o resto da página é boleto. */
export function inicioDoBoleto(texto: string): boolean {
  return /recibo do pagador|ficha de compensacao/.test(semAcento(texto)) || LINHA_DIGITAVEL.test(texto);
}
