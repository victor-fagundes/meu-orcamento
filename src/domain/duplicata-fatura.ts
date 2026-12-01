import { normalizarDescricaoDuplicata } from "./import-planilha";
import type { Competencia } from "./competencia";
import { SEM_DESCRICAO, type PdfPreviewRow } from "./import-pdf";
import { avancarMes, linhaValida } from "./mes-parcela";
import { splitParcelas } from "./money";

/** Duplicata na importação de fatura (054 e 055; D-05, D-16 e D-17). Sem I/O. Valores em centavos. */

export const ERRO_COMPARACAO = "Não foi possível comparar com os lançamentos já gravados. Tente de novo.";

export type LancamentoExistente = {
  id: string;
  data: string;
  competencia: Competencia;
  valorCentavos: number;
  descricao: string;
  cartaoId: string | null;
  /** lançamento em item de receita: só se compara com estorno (R2) */
  receita: boolean;
  parcelaN: number | null;
  parcelaTotal: number | null;
};

export type ModoEstorno = "R" | "ignore";

type Compra = {
  data: string | null;
  descricao: string;
  receita: boolean;
  parcelaN: number | null;
  parcelaTotal: number | null;
};

/** Em parcela, a sobra que o leitor antigo deixava no fim da descrição não conta (058, R4). */
function descricaoComparada(compra: Compra): string {
  const descricao = normalizarDescricaoDuplicata(compra.descricao);
  if ((compra.parcelaTotal ?? 1) <= 1) return descricao;
  const semSobra = descricao.replace(/(?:^|\s+)(?:\(parcela \)|parcela|\(\))$/, "");
  return semSobra || normalizarDescricaoDuplicata(SEM_DESCRICAO);
}

function chave(compra: Compra): string {
  const parcela = (compra.parcelaTotal ?? 1) > 1 ? `${compra.parcelaN}/${compra.parcelaTotal}` : "";
  return JSON.stringify([compra.data, descricaoComparada(compra), compra.receita, parcela]);
}

/** Mesma parcela no mesmo mês, com qualquer data (055, R6). null: não é parcela k/N ou não há mês. */
function chaveDoMes(compra: Compra, mes: Competencia | null | undefined): string | null {
  if (!mes || (compra.parcelaTotal ?? 1) <= 1 || (compra.parcelaN ?? 1) < 2) return null;
  return JSON.stringify([
    mes,
    descricaoComparada(compra),
    compra.receita,
    `${compra.parcelaN}/${compra.parcelaTotal}`,
  ]);
}

type Meses = readonly (Competencia | null)[];

function compraDaLinha(row: PdfPreviewRow, parcelaN = row.parcelaN): Compra {
  return { data: row.dt, descricao: row.desc, receita: row.estorno, parcelaN, parcelaTotal: row.parcelaTotal };
}

/** O banco arredonda as parcelas: até N−1 centavos de diferença (R4). */
function tolerancia(row: PdfPreviewRow): number {
  return Math.max((row.parcelaTotal ?? 1) - 1, 0);
}

type ComValor = { id: string; valorCentavos: number };

function maisProximo<T extends ComValor>(
  candidatos: readonly T[],
  usados: ReadonlySet<string>,
  valor: number,
  limite: number,
): T | null {
  let melhor: T | null = null;
  let menor = limite + 1;
  for (const candidato of candidatos) {
    const diferenca = Math.abs(candidato.valorCentavos - valor);
    if (usados.has(candidato.id) || diferenca >= menor) continue;
    melhor = candidato;
    menor = diferenca;
  }
  return melhor;
}

function agrupar<T>(itens: readonly T[], chaveDe: (item: T) => string | null): Map<string, T[]> {
  const grupos = new Map<string, T[]>();
  for (const item of itens) {
    const k = chaveDe(item);
    if (k === null) continue;
    const grupo = grupos.get(k);
    if (grupo) grupo.push(item);
    else grupos.set(k, [item]);
  }
  return grupos;
}

/**
 * Lançamento com que cada linha casa, ou null. Cada lançamento casa com uma linha só: primeiro pela
 * data, depois pelo mês; em cada um, o valor exato e depois o mais próximo (R1 a R4; 055, R6).
 * Sem `meses`, compara só pela data.
 */
export function casarLinhas(
  rows: readonly PdfPreviewRow[],
  existentes: readonly LancamentoExistente[],
  meses: Meses = [],
): (string | null)[] {
  const formas = [
    { grupos: agrupar(existentes, chave), chaveDe: (row: PdfPreviewRow) => chave(compraDaLinha(row)) },
    {
      grupos: agrupar(existentes, (l) => chaveDoMes(l, l.competencia)),
      chaveDe: (row: PdfPreviewRow, i: number) => chaveDoMes(compraDaLinha(row), meses[i]),
    },
  ];
  const usados = new Set<string>();
  const casadas: (string | null)[] = rows.map(() => null);
  for (const { grupos, chaveDe } of formas) {
    for (const exato of [true, false]) {
      rows.forEach((row, i) => {
        if (casadas[i] !== null || !linhaValida(row)) return;
        const candidatos = grupos.get(chaveDe(row, i) ?? "") ?? [];
        const achado = maisProximo(candidatos, usados, row.valCents, exato ? 0 : tolerancia(row));
        if (!achado) return;
        usados.add(achado.id);
        casadas[i] = achado.id;
      });
    }
  }
  return casadas;
}

/** Linhas que a confirmação grava: marcadas, e duplicata só com o pedido da pessoa (R6, R7). */
export function linhasParaGravar(
  rows: readonly PdfPreviewRow[],
  casadas: readonly (string | null)[],
  modoEstorno: ModoEstorno,
): boolean[] {
  return rows.map((row, i) => {
    if (row.ignore || !row.ok || (row.estorno && modoEstorno === "ignore")) return false;
    return casadas[i] === null || row.importarDuplicata === true;
  });
}

/** Linha 1/N de uma compra parcelada: gera as N parcelas (016). */
export function geraParcelas(row: PdfPreviewRow): boolean {
  return row.parcelaN === 1 && (row.parcelaTotal ?? 1) > 1;
}

/** Valores das N parcelas de uma linha 1/N, a partir do valor da linha × N. */
export function valoresDasParcelas(row: PdfPreviewRow): number[] {
  const parcelas = row.parcelaTotal ?? 1;
  const total = row.totalCents > row.valCents ? row.totalCents : row.valCents * parcelas;
  return splitParcelas(total, parcelas);
}

/**
 * Para cada linha, as parcelas k (de 2 a N) que a 1/N não deve gerar, porque já existem ou
 * estão em outra linha marcada. Cada lançamento ou linha cobre uma 1/N só (R5; 055, R6).
 */
export function parcelasJaCobertas(
  rows: readonly PdfPreviewRow[],
  casadas: readonly (string | null)[],
  gravar: readonly boolean[],
  existentes: readonly LancamentoExistente[],
  meses: Meses = [],
): Set<number>[] {
  const marcadas = rows.flatMap((row, i) =>
    gravar[i]
      ? [
          {
            id: `linha-${i}`,
            valorCentavos: row.valCents,
            chave: chave(compraDaLinha(row)),
            chaveDoMes: chaveDoMes(compraDaLinha(row), meses[i]),
          },
        ]
      : [],
  );
  const mesDaParcela = (i: number, k: number) => {
    const primeira = meses[i];
    return primeira ? avancarMes(primeira, k - 1) : null;
  };
  const formas = [
    {
      gravados: agrupar(existentes, chave),
      linhas: agrupar(marcadas, (linha) => linha.chave),
      chaveDe: (i: number, k: number) => chave(compraDaLinha(rows[i]!, k)),
    },
    {
      gravados: agrupar(existentes, (l) => chaveDoMes(l, l.competencia)),
      linhas: agrupar(marcadas, (linha) => linha.chaveDoMes),
      chaveDe: (i: number, k: number) => chaveDoMes(compraDaLinha(rows[i]!, k), mesDaParcela(i, k)),
    },
  ];
  const gravadosUsados = new Set<string>();
  const marcadasUsadas = new Set<string>();
  const reservadas = rows.map(() => new Set<number>());
  const cobertas = rows.map(() => new Set<number>());

  const duplicata = (i: number) => casadas[i] !== null;
  const ordem = rows
    .map((_, i) => i)
    .filter((i) => linhaValida(rows[i]!) && geraParcelas(rows[i]!) && (gravar[i] || duplicata(i)))
    .sort((x, y) => Number(duplicata(y)) - Number(duplicata(x)) || x - y);

  for (const { gravados, linhas, chaveDe } of formas) {
    for (const i of ordem) {
      const row = rows[i]!;
      const valores = valoresDasParcelas(row);
      const limite = tolerancia(row);
      // "Importar mesmo assim" reserva o que é da compra antiga, mas grava como se nada existisse.
      const forcada = duplicata(i) && gravar[i];
      for (let k = 2; k <= valores.length; k += 1) {
        if (cobertas[i]!.has(k)) continue;
        const c = chaveDe(i, k) ?? "";
        if (!reservadas[i]!.has(k)) {
          const gravado = maisProximo(gravados.get(c) ?? [], gravadosUsados, valores[k - 1]!, limite);
          if (gravado) {
            gravadosUsados.add(gravado.id);
            reservadas[i]!.add(k);
          }
          if (gravado && !forcada) {
            cobertas[i]!.add(k);
            continue;
          }
        }
        const linha = maisProximo(linhas.get(c) ?? [], marcadasUsadas, valores[k - 1]!, limite);
        if (!linha) continue;
        marcadasUsadas.add(linha.id);
        cobertas[i]!.add(k);
      }
    }
  }
  return cobertas;
}

/** Outro cartão que já tem todas as compras da prévia, se há compra nova no cartão escolhido (R9). */
export function outroCartaoComTudo(
  rows: readonly PdfPreviewRow[],
  existentes: readonly LancamentoExistente[],
  cartaoId: string,
  cartoesEmOrdem: readonly string[],
): string | null {
  // Linha sem ano ainda não se compara: não dá para dizer que o outro cartão tem tudo (056, R8).
  if (rows.some((row) => row.semAno && row.ok && row.dt === null && !row.ignore && !row.estorno)) return null;
  const compras = rows.filter((row) => linhaValida(row) && !row.ignore && !row.estorno);
  if (compras.length === 0) return null;
  const temTudo = (id: string) =>
    casarLinhas(
      compras,
      existentes.filter((l) => l.cartaoId === id),
    ).every((casada) => casada !== null);
  if (temTudo(cartaoId)) return null;
  return cartoesEmOrdem.find((id) => id !== cartaoId && temTudo(id)) ?? null;
}

/** Aplica o resultado da comparação. Quem deixa de ser duplicata perde também o pedido de importar. */
export function marcarDuplicatas(rows: readonly PdfPreviewRow[], numeros: readonly number[]): PdfPreviewRow[] {
  const duplicadas = new Set(numeros);
  return rows.map((row) => (duplicadas.has(row.n) ? { ...row, duplicata: true } : semMarca(row)));
}

/** Linha editada ou cartão trocado: a marca e o pedido deixam de valer até a nova comparação (R6). */
export function semMarca(row: PdfPreviewRow): PdfPreviewRow {
  const limpa = { ...row };
  delete limpa.duplicata;
  delete limpa.importarDuplicata;
  return limpa;
}

export function linhaMarcada(row: PdfPreviewRow): boolean {
  return row.ok && !row.ignore && (!row.duplicata || row.importarDuplicata === true);
}

/** Marcar uma duplicata é "importar mesmo assim"; desmarcar volta a "Duplicata" (R6). */
export function alternarLinha(row: PdfPreviewRow, marcada: boolean): PdfPreviewRow {
  if (!row.duplicata) return { ...row, ignore: !marcada };
  return { ...row, ignore: marcada ? false : row.ignore, importarDuplicata: marcada };
}

export function resumoDuplicatas(total: number): string {
  return total === 1
    ? "1 compra desta fatura já está neste cartão e veio desmarcada."
    : `${total} compras desta fatura já estão neste cartão e vieram desmarcadas.`;
}
