import { competenciaCartao, parseISODate, toCompetencia, type Competencia } from "./competencia";
import type { ModoEstorno } from "./duplicata-fatura";
import type { PdfPreviewRow } from "./import-pdf";

/** Mês da parcela k/N importada da fatura (055, D-17). Sem I/O. */

export const ERRO_MES_FATURA = "Escolha o mês desta fatura.";

export type ContextoFatura = {
  diaFechamento: number | null;
  /** mês confirmado pela pessoa; só vale sem compra de referência (R4) ou em linha sem ano (056, R8) */
  mesFatura?: Competencia | null;
};

/** Onde a data cai: antes (−1), dentro (0) ou depois (1) do período; `limite` é o mês da fatura. */
type Periodo = {
  limite: Competencia;
  escolhido: boolean;
  posicao: (data: string, mes: Competencia) => -1 | 0 | 1;
};

type LinhaValida = PdfPreviewRow & { dt: string };

export function linhaValida(row: PdfPreviewRow): row is LinhaValida {
  return row.ok && row.dt !== null && row.valCents > 0;
}

/** Parcela k/N com k ≥ 2: a única que muda de mês. */
export function linhaKN(row: PdfPreviewRow): boolean {
  return (row.parcelaTotal ?? 1) > 1 && (row.parcelaN ?? 1) >= 2;
}

export function avancarMes(mes: Competencia, meses: number): Competencia {
  const [ano, numero] = mes.split("-").map(Number);
  return toCompetencia(ano!, numero! - 1 + meses);
}

export function lerMesFatura(valor: unknown): Competencia | null {
  return typeof valor === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(valor) ? valor : null;
}

function comparar(a: string, b: string): -1 | 0 | 1 {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

/** Prévia antiga não traz `leitura`: vale a marca de ignorada que ela enviar (R8). */
function referencia(row: PdfPreviewRow): row is LinhaValida {
  const leitura = row.leitura ?? (row.ignore ? "naoCompra" : "compra");
  return linhaValida(row) && leitura === "compra" && !row.estorno && !linhaKN(row);
}

function mesMaisFrequente(meses: readonly Competencia[]): Competencia {
  const contagem = new Map<Competencia, number>();
  for (const mes of meses) contagem.set(mes, (contagem.get(mes) ?? 0) + 1);
  return [...contagem].reduce((a, b) => (b[1] > a[1] || (b[1] === a[1] && b[0] > a[0]) ? b : a))[0];
}

function periodoDoMes(mes: Competencia, escolhido: boolean): Periodo {
  return { limite: mes, escolhido, posicao: (_, mesDaData) => comparar(mesDaData, mes) };
}

/** null quando a fatura não tem compra de referência e a pessoa não escolheu o mês. */
function periodoDaFatura(rows: readonly PdfPreviewRow[], contexto: ContextoFatura): Periodo | null {
  const datas = rows
    .filter(referencia)
    .map((row) => row.dt)
    .filter((data) => parseISODate(data) !== null)
    .sort();
  if (datas.length === 0) return contexto.mesFatura ? periodoDoMes(contexto.mesFatura, true) : null;

  if (contexto.diaFechamento !== null) {
    const meses = datas.flatMap((data) => competenciaCartao(data, contexto.diaFechamento) ?? []);
    return meses.length === 0 ? null : periodoDoMes(mesMaisFrequente(meses), false);
  }
  const primeira = datas[0]!;
  const ultima = datas.at(-1)!;
  return {
    limite: ultima.slice(0, 7),
    escolhido: false,
    posicao: (data) => {
      if (data < primeira) return -1;
      return data > ultima ? 1 : 0;
    },
  };
}

function mesDaLinha(row: PdfPreviewRow, periodo: Periodo | null, diaFechamento: number | null): Competencia | null {
  if (!row.dt) return null;
  const mes = competenciaCartao(row.dt, diaFechamento);
  if (mes === null || !linhaKN(row)) return mes;
  if (periodo === null) return null;

  const avancado = avancarMes(mes, row.parcelaN! - 1);
  const posicao = periodo.posicao(row.dt, mes);
  if (row.leitura === "faturaSeguinte") return posicao > 0 ? mes : avancado;
  if (periodo.escolhido) return periodo.limite;
  if (posicao >= 0) return mes;
  return avancado < periodo.limite ? avancado : periodo.limite;
}

/** Mês em que cada linha é gravada; na 1/N, o da primeira parcela. null: falta o mês da fatura ou a data. */
export function mesesDasLinhas(rows: readonly PdfPreviewRow[], contexto: ContextoFatura): (Competencia | null)[] {
  const periodo = periodoDaFatura(rows, contexto);
  return rows.map((row) => mesDaLinha(row, periodo, contexto.diaFechamento));
}

/** Meses que a pessoa pode escolher. Vazio quando a fatura não precisa do mês (R4). */
export function opcoesDeMes(
  rows: readonly PdfPreviewRow[],
  diaFechamento: number | null,
  modoEstorno: ModoEstorno,
): Competencia[] {
  if (rows.some(referencia)) return [];
  const limites = rows.flatMap((row) => {
    if (!linhaValida(row) || !linhaKN(row) || row.ignore || (row.estorno && modoEstorno === "ignore")) return [];
    const mes = competenciaCartao(row.dt, diaFechamento);
    return mes === null ? [] : [{ primeiro: mes, ultimo: avancarMes(mes, row.parcelaN!) }];
  });
  if (limites.length === 0) return [];
  const primeiro = limites.map((l) => l.primeiro).sort()[0]!;
  const ultimo = limites.map((l) => l.ultimo).sort().at(-1)!;
  const opcoes: Competencia[] = [];
  for (let mes = primeiro; mes <= ultimo; mes = avancarMes(mes, 1)) opcoes.push(mes);
  return opcoes;
}

/** Há k/N ou linha sem ano a gravar, e ela depende de a pessoa escolher o mês da fatura (R4; 056, R8). */
export function faltaMes(
  rows: readonly PdfPreviewRow[],
  gravar: readonly boolean[],
  contexto: ContextoFatura,
): boolean {
  if (rows.some((row, i) => gravar[i] && row.semAno && row.dt === null)) return true;
  return periodoDaFatura(rows, contexto) === null && rows.some((row, i) => gravar[i] && linhaKN(row));
}
