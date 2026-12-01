import { formatarBRL, lerBRL } from "../../packages/design-system/src/core/formatters.ts";
import type { PdfPreviewRow } from "./import-pdf";

export const ERRO_VALOR_VAZIO = "Informe o valor.";
export const ERRO_VALOR_INVALIDO = "Valor inválido.";
export const ERRO_VALOR_ZERO = "O valor precisa ser diferente de zero.";

/** Estorno é negativo na tela; a linha guarda o valor sem sinal. */
export function valorComSinal(row: PdfPreviewRow): number {
  return row.estorno ? -row.valCents : row.valCents;
}

/** Texto do campo fora da edição. Valor inválido conserva o que a pessoa escreveu. */
export function textoDoValor(row: PdfPreviewRow): string {
  return row.textoValor ?? formatarBRL(valorComSinal(row));
}

/** Linha sem ano é válida até a escolha do mês (056, R8). */
export function comValidade(row: PdfPreviewRow): PdfPreviewRow {
  const base = { ...row };
  delete base.why;
  if (!row.dt && !row.semAno) return { ...base, ok: false, why: "Data inválida" };
  if (row.erroValor) return { ...base, ok: false, why: row.erroValor };
  if (row.valCents <= 0) return { ...base, ok: false, why: "Valor inválido" };
  return { ...base, ok: true };
}

/** Lê o texto ao sair do campo. A marca de ignorar é escolha da pessoa e não muda aqui. */
export function aplicarValor(row: PdfPreviewRow, texto: string): PdfPreviewRow {
  const centavos = lerBRL(texto);
  let erro: string | null = null;
  if (texto.trim() === "") erro = ERRO_VALOR_VAZIO;
  else if (centavos === null) erro = ERRO_VALOR_INVALIDO;
  else if (centavos === 0) erro = ERRO_VALOR_ZERO;

  if (erro !== null || centavos === null) {
    return comValidade({ ...row, textoValor: texto, erroValor: erro ?? ERRO_VALOR_INVALIDO });
  }

  const nova: PdfPreviewRow = {
    ...row,
    valCents: Math.abs(centavos),
    totalCents: Math.abs(centavos),
    estorno: centavos < 0,
  };
  delete nova.textoValor;
  delete nova.erroValor;
  return comValidade(nova);
}

/** Data e valor valem separados: trocar a data não reativa um valor inválido. A data da pessoa já tem ano (056, R5). */
export function aplicarData(row: PdfPreviewRow, dt: string | null): PdfPreviewRow {
  const nova = { ...row, dt };
  delete nova.semAno;
  return comValidade(nova);
}
