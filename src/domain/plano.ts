import { toCents } from "./money";

export const MESES_LABEL = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
] as const;

export function ensurePlano12(raw: unknown): number[] {
  if (!Array.isArray(raw) || raw.length !== 12) return Array(12).fill(0);
  return raw.map((n) => (typeof n === "number" && Number.isFinite(n) ? Math.max(0, Math.trunc(n)) : 0));
}

export function parsePlanoFromJson(json: string): number[] {
  try {
    return ensurePlano12(JSON.parse(json));
  } catch {
    return Array(12).fill(0);
  }
}

export function planoToJson(plano: number[]): string {
  return JSON.stringify(ensurePlano12(plano));
}

/** UI: 12 strings em reais → centavos. */
export function parsePlanoFromBRLInputs(inputs: string[]): { ok: true; plano: number[] } | { ok: false; error: string } {
  if (inputs.length !== 12) return { ok: false, error: "Informe os 12 meses." };
  const plano = inputs.map((s) => toCents(s));
  if (plano.some((c) => c < 0)) return { ok: false, error: "Valores devem ser ≥ 0." };
  return { ok: true, plano };
}

/**
 * Lê o valor do plano em texto pt-BR e devolve centavos inteiros.
 * Vazio, negativo e terceira casa decimal não passam por ponto flutuante.
 */
export function lerValorDoPlano(
  texto: string,
): { ok: true; centavos: number } | { ok: false; error: string } {
  const bruto = texto.trim();
  if (bruto === "") return { ok: false, error: "Informe o valor do plano." };
  const limpo = bruto.replace(/R\$/gi, "").replace(/\s/g, "");
  if (limpo.startsWith("-") || limpo.startsWith("−")) {
    return { ok: false, error: "Informe um valor maior ou igual a zero." };
  }
  const partes = limpo.split(",");
  if (partes.length > 2) return { ok: false, error: "Use no máximo duas casas decimais." };
  const reaisTexto = partes[0] ?? "";
  const decimal = partes[1];
  if (decimal !== undefined && decimal.length > 2) {
    return { ok: false, error: "Use no máximo duas casas decimais." };
  }
  const reaisOk = /^\d{1,3}(\.\d{3})*$/.test(reaisTexto) || /^\d+$/.test(reaisTexto);
  const decimalOk = decimal === undefined || /^\d{1,2}$/.test(decimal);
  if (!reaisOk || !decimalOk) return { ok: false, error: "Informe o valor do plano." };
  const reais = Number(reaisTexto.replace(/\./g, ""));
  const centavosParte = Number((decimal ?? "").padEnd(2, "0") || "0");
  if (!Number.isSafeInteger(reais) || !Number.isInteger(centavosParte)) {
    return { ok: false, error: "Informe o valor do plano." };
  }
  return { ok: true, centavos: reais * 100 + centavosParte };
}

/** Grava o valor só no índice do mês aberto (0 = janeiro). */
export function aplicarValorAoMes(plano: number[], indice: number, centavos: number): number[] {
  const atual = ensurePlano12(plano);
  const mes = Math.trunc(indice);
  if (mes < 0 || mes > 11) return atual;
  const proximo = [...atual];
  proximo[mes] = Math.max(0, Math.trunc(centavos));
  return proximo;
}

/** Grava o valor no mês aberto e em cada mês posterior do mesmo ano. */
export function aplicarValorAoMesESeguintes(plano: number[], indice: number, centavos: number): number[] {
  const atual = ensurePlano12(plano);
  const mes = Math.trunc(indice);
  if (mes < 0 || mes > 11) return atual;
  const valor = Math.max(0, Math.trunc(centavos));
  return atual.map((item, i) => (i >= mes ? valor : item));
}

export function aplicarATodos(valorCents: number): number[] {
  const v = Math.max(0, Math.trunc(valorCents));
  return Array(12).fill(v);
}

/**
 * Copia o mês anterior para o mês corrente (índice 0–11).
 * Em janeiro (0) não há mês anterior no mesmo ano → sem alteração.
 */
export function copiarMesAnterior(plano: number[], mesCorrente: number): number[] {
  const p = ensurePlano12(plano);
  const m = Math.trunc(mesCorrente);
  if (m < 1 || m > 11) return p;
  const next = [...p];
  next[m] = p[m - 1] ?? 0;
  return next;
}

export function planoZerado(plano: readonly number[]): boolean {
  return plano.every((centavos) => centavos === 0);
}

/** Ano aceito no plano: inteiro de 2000 a 2099 (059, R10). */
export function lerAnoDoPlano(valor: unknown): number | null {
  if (typeof valor !== "number" && !(typeof valor === "string" && /^\d{4}$/.test(valor))) return null;
  const ano = Number(valor);
  return Number.isInteger(ano) && ano >= 2000 && ano <= 2099 ? ano : null;
}

/** Ano civil no horário de Brasília: o servidor roda em UTC e viraria o ano três horas antes. */
export function anoCivilDeBrasilia(agora = new Date()): number {
  return Number(new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", year: "numeric" }).format(agora));
}

export type SituacaoDaCopia = "nada" | "igual" | "copiar" | "confirmar";

/** O que fazer ao copiar o ano anterior para um item (059, R4 a R6). */
export function situacaoDaCopia(anterior: readonly number[], atual: readonly number[]): SituacaoDaCopia {
  if (planoZerado(anterior)) return "nada";
  if (anterior.every((centavos, mes) => centavos === atual[mes])) return "igual";
  return atual.some((centavos, mes) => centavos !== 0 && centavos !== anterior[mes]) ? "confirmar" : "copiar";
}

export type ItemEntreAnos = {
  id: string;
  arquivado: boolean;
  anterior: readonly number[];
  atual: readonly number[];
};

/** Itens que "copiar tudo" grava: ativos, com plano no ano anterior e sem plano no ano (059, R7). */
export function itensParaCopiar(itens: readonly ItemEntreAnos[]): string[] {
  return itens
    .filter((item) => !item.arquivado && !planoZerado(item.anterior) && planoZerado(item.atual))
    .map((item) => item.id);
}

/** O botão do Ano aparece quando nenhum item ativo tem plano no ano e algum tem no anterior (059, R7). */
export function podeCopiarTudo(itens: readonly ItemEntreAnos[]): boolean {
  const ativos = itens.filter((item) => !item.arquivado);
  return ativos.every((item) => planoZerado(item.atual)) && ativos.some((item) => !planoZerado(item.anterior));
}
