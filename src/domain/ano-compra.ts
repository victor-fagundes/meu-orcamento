import { diferencaMeses, parseISODate, type Competencia } from "./competencia";
import type { ModoEstorno } from "./duplicata-fatura";
import type { PdfPreviewRow } from "./import-pdf";
import { comValidade } from "./import-pdf-valor";
import { avancarMes, opcoesDeMes, type ContextoFatura } from "./mes-parcela";
import { montarData, primeiraDataComAno, semAcento, type DiaMes } from "./pdf-compras";
import { inicioDoBoleto } from "./pdf-inter";
import { linhasDaPagina, type TextoPdf } from "./pdf-linhas";

/** Ano da compra que a fatura imprime só com dia e mês (056, D-20). Sem I/O. */

export type DataSemAno = DiaMes & {
  /** sob o título de próximas faturas (R4) */
  seguinte: boolean;
};

/** Última data possível da compra; a parcela k múltipla de 12 tem o seu (R1, R3, R8). */
export type Limites = { geral: string; multiploDe12: string };

const ERRO_DATA = "Data inválida";
const DIAS_ANTES_DO_VENCIMENTO = 15;
const MESES_ANTES = 12;
const MESES_DEPOIS = 1;

function doisDigitos(n: number): string {
  return String(n).padStart(2, "0");
}

function somarDias(data: string, dias: number): string {
  const partes = parseISODate(data);
  if (!partes) return data;
  return new Date(Date.UTC(partes.y, partes.m, partes.d + dias)).toISOString().slice(0, 10);
}

/** Primeira data com ano depois da palavra "vencimento", na mesma linha visual e fora do boleto (R1). */
export function vencimentoImpresso(paginas: readonly (readonly TextoPdf[])[], inter: boolean): string | null {
  for (const textos of paginas) {
    for (const linha of linhasDaPagina(textos)) {
      if (inter && inicioDoBoleto(linha.texto)) break;
      const texto = semAcento(linha.texto);
      const palavra = /\bvencimento\b/.exec(texto);
      const data = palavra && primeiraDataComAno(texto, palavra.index + palavra[0].length);
      if (data) return data;
    }
  }
  return null;
}

export function limitesDoVencimento(vencimento: string): Limites {
  return { geral: vencimento, multiploDe12: somarDias(vencimento, -DIAS_ANTES_DO_VENCIMENTO) };
}

export function limitesDoMes(mes: Competencia, diaFechamento: number | null): Limites {
  const geral = somarDias(`${avancarMes(mes, 1)}-01`, -1);
  const vespera = diaFechamento === null ? geral : somarDias(`${mes}-${doisDigitos(diaFechamento)}`, -1);
  return { geral, multiploDe12: vespera };
}

/** A data com ano, ou null se o dia não existe naquele ano (R2 a R4, R6). À vista, k = 1. */
export function dataSemAno({ dia, mes, seguinte }: DataSemAno, k: number, limites: Limites): string | null {
  const limite = k % 12 === 0 ? limites.multiploDe12 : limites.geral;
  const passaDoLimite = `${doisDigitos(mes)}-${doisDigitos(dia)}` > limite.slice(5);
  let ano = Number(limite.slice(0, 4)) - (passaDoLimite ? 1 : 0) - Math.floor((k - 1) / 12);
  if (seguinte && diferencaMeses(`${ano}-${doisDigitos(mes)}`, limites.geral.slice(0, 7)) > k) ano += 1;
  return montarData(dia, mes, ano);
}

/** Dá o ano do mês escolhido às linhas sem ano; sem mês, elas voltam a esperar (R8). A data enviada não conta. */
export function datarLinhas(rows: readonly PdfPreviewRow[], contexto: ContextoFatura): PdfPreviewRow[] {
  const limites = contexto.mesFatura ? limitesDoMes(contexto.mesFatura, contexto.diaFechamento) : null;
  return rows.map((row) => {
    if (!row.semAno) return row;
    if (!limites) return comValidade({ ...row, dt: null });
    const dt = dataSemAno(row.semAno, row.parcelaN ?? 1, limites);
    return dt ? comValidade({ ...row, dt }) : { ...row, dt, ok: false, why: ERRO_DATA };
  });
}

/** Espera o mês da fatura para ter ano. */
export function faltaAno(row: PdfPreviewRow): boolean {
  return row.semAno !== undefined && row.dt === null && row.why !== ERRO_DATA;
}

/** Há linha sem ano que pode ser gravada: a prévia pede o mês, e continua pedindo depois da escolha (R8). */
export function pedeAno(rows: readonly PdfPreviewRow[], modoEstorno: ModoEstorno): boolean {
  return rows.some(
    (row) => row.semAno && row.valCents > 0 && !row.erroValor && !row.ignore && (!row.estorno || modoEstorno === "R"),
  );
}

/** Opções do "Mês desta fatura". Vazio: a fatura não precisa do mês. */
export function opcoesDoCampo(
  rows: readonly PdfPreviewRow[],
  diaFechamento: number | null,
  modoEstorno: ModoEstorno,
  mesDaImportacao: Competencia,
): Competencia[] {
  if (pedeAno(rows, modoEstorno)) {
    return Array.from({ length: MESES_ANTES + 1 + MESES_DEPOIS }, (_, i) =>
      avancarMes(mesDaImportacao, i - MESES_ANTES),
    );
  }
  // Sem a data das linhas sem ano: a escolha não pode esconder o próprio campo.
  const semEscolha = rows.map((row) => (row.semAno ? { ...row, dt: null } : row));
  return opcoesDeMes(semEscolha, diaFechamento, modoEstorno);
}

/** "28/12". */
export function textoDiaMes({ dia, mes }: DiaMes): string {
  return `${doisDigitos(dia)}/${doisDigitos(mes)}`;
}
