import type { LinhaTabelaMeses } from '../base/contratos.ts';

function agrupar(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/**
 * Reais cortados, sem "R$". A máscara não troca o traço.
 * Sem `comRegistro`, zero é traço (046). Com ele, traço só sem registro; zero com registro mostra "0" (063, R13).
 */
export function textoCelulaAno(centavos: number, ocultado = false, comRegistro?: boolean): string {
  const valor = Math.trunc(centavos);
  if (comRegistro === undefined ? valor === 0 : !comRegistro) return '—';
  if (ocultado) return '•••••';
  const sinal = valor < 0 ? '−' : '';
  return `${sinal}${agrupar(Math.trunc(Math.abs(valor) / 100))}`;
}

/** Soma dos doze meses, em centavos. */
export function totalDaLinha(valores: ReadonlyArray<number>): number {
  return valores.reduce((soma, valor) => soma + Math.trunc(valor), 0);
}

/** Valida que a linha tem exatamente 12 meses. */
export function linhaValida(linha: LinhaTabelaMeses): boolean {
  return linha.valoresPorMes.length === 12;
}
