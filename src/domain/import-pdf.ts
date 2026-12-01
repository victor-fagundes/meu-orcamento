import { dataSemAno, limitesDoVencimento, vencimentoImpresso, type DataSemAno, type Limites } from "./ano-compra";
import { comprasDaLinha, descricaoNaoECompra, diaMesExiste, tituloDeFaturasSeguintes, type CompraLida } from "./pdf-compras";
import { inicioDoBoleto } from "./pdf-inter";
import { iniciosDeColuna, linhasDaPagina, separarColunas, type LinhaPdf, type TextoPdf } from "./pdf-linhas";

export type PdfIssuer = "inter" | "nubank" | "itau" | "bradesco" | "c6" | "generico";

export type PdfPreviewRow = {
  n: number;
  ok: boolean;
  why?: string;
  dt: string | null;
  /** a fatura não diz o ano desta data: `dt` sai do mês escolhido (056, R8) */
  semAno?: DataSemAno;
  desc: string;
  valCents: number;
  /** total da compra (todas as parcelas); se null = valor da linha */
  totalCents: number;
  parcelaN: number | null;
  parcelaTotal: number | null;
  estorno: boolean;
  /** a leitura marca o que não é compra (052, R6); depois, só a pessoa muda. Linha inválida fica fora por `ok` */
  ignore: boolean;
  /** o que a leitura viu; marcar ou desmarcar não muda (055, R1). Prévia antiga não traz */
  leitura?: "compra" | "naoCompra" | "faturaSeguinte";
  itemId: string | null;
  itemHint: string;
  /** já existe no cartão escolhido (054) */
  duplicata?: boolean;
  /** a pessoa pediu para importar a duplicata mesmo assim (054, R6) */
  importarDuplicata?: boolean;
  /** texto digitado enquanto o valor é inválido */
  textoValor?: string;
  erroValor?: string;
};

export const SEM_DESCRICAO = "Sem descrição";

export const ERRO_SEM_COMPRAS = "Nenhuma compra encontrada neste PDF. Confira o arquivo ou lance manualmente.";

export const ERRO_PDF_IMAGEM =
  "Este PDF parece ser uma imagem. Baixe o PDF original no app do banco (com texto selecionável) ou lance manualmente.";

/** A forma escrita ("Parcela 03 de 12") vale antes do primeiro k/N da descrição. */
const PARCELA_ESCRITA = /(?<![a-zà-ú])parc(?:ela)?\.?\s*(\d{1,2})\s*(?:\/|de)\s*(\d{1,2})(?!\d)/i;
const PARC_RE = /(?:parc\.?\s*)?(\d{1,2})\s*(?:\/|de)\s*(\d{1,2})/i;

export function detectPdfIssuer(text: string): PdfIssuer {
  const t = text.toLowerCase();
  if (
    t.includes("banco inter") ||
    t.includes("inter bank") ||
    (/\binter\b/.test(t) && t.includes("fatura"))
  )
    return "inter";
  if (t.includes("nubank") || t.includes("nu pagamentos")) return "nubank";
  if (t.includes("itaú") || t.includes("itau")) return "itau";
  if (t.includes("bradesco")) return "bradesco";
  if (t.includes("c6 bank") || /\bc6\b/.test(t)) return "c6";
  return "generico";
}

export function detectPdfScan(text: string): boolean {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length < 40) return true;
  const digitRatio = (cleaned.match(/\d/g) || []).length / cleaned.length;
  const letterRatio = (cleaned.match(/[a-zA-ZÀ-ÿ]/g) || []).length / cleaned.length;
  return letterRatio < 0.15 || (digitRatio > 0.5 && letterRatio < 0.25);
}

type ParcelaLida = { n: number; total: number; inicio: number; fim: number };

function lerParcela(desc: string): ParcelaLida | null {
  for (const forma of [PARCELA_ESCRITA, PARC_RE]) {
    const m = forma.exec(desc);
    if (!m) continue;
    const n = Number(m[1]);
    const total = Number(m[2]);
    if (n >= 1 && n <= total && total <= 60) return { n, total, inicio: m.index, fim: m.index + m[0].length };
  }
  return null;
}

export function parseParcelaFromDesc(desc: string): { n: number; total: number } | null {
  const parcela = lerParcela(desc);
  return parcela && { n: parcela.n, total: parcela.total };
}

/** A marca sai inteira, com o par de parênteses em volta dela (058, R3). */
function semMarcaDaParcela(desc: string, parcela: ParcelaLida): string {
  let antes = desc.slice(0, parcela.inicio);
  let depois = desc.slice(parcela.fim);
  if (/\(\s*$/.test(antes) && /^\s*\)/.test(depois)) {
    antes = antes.replace(/\(\s*$/, "");
    depois = depois.replace(/^\s*\)/, "");
  }
  return `${antes}${depois}`.replace(/\s+/g, " ").trim();
}

/** Sugestão simples de item por palavra-chave na descrição. */
export function suggestItemHint(desc: string): string {
  const d = desc.toLowerCase();
  if (/uber|99\b|taxi|posto|shell|ipiranga|combust/.test(d)) return "Transporte";
  if (/ifood|rappi|restaurante|padaria|mercado|super|feira|carrefour|assai/.test(d))
    return "Alimentação";
  if (/netflix|spotify|disney|prime|cinema|bar\b/.test(d)) return "Lazer";
  if (/farmac|droga|raia|pacheco|medico|hospital/.test(d)) return "Saúde";
  if (/amazon|magazine|shopee|mercado livre|ml\b/.test(d)) return "Outros";
  return "Importado";
}

type CompraNaPagina = CompraLida & { faturaSeguinte: boolean; boleto: boolean };

/**
 * Compras da página, coluna a coluna, na ordem da fatura (R8). Na fatura do Inter, o que está na altura
 * do boleto ou abaixo é boleto, em todas as colunas, e não serve para achar as colunas (058, R6).
 */
function comprasDaPagina(textos: readonly TextoPdf[], inter: boolean): CompraNaPagina[] {
  const linhas = linhasDaPagina(textos);
  const inicio = inter ? linhas.find((linha) => inicioDoBoleto(linha.texto)) : undefined;
  const noBoleto = (linha: LinhaPdf) => inicio !== undefined && linha.y >= inicio.y;
  const alinhamentos = linhas.filter((linha) => !noBoleto(linha)).flatMap((linha) =>
    comprasDaLinha(linha.texto)
      .slice(1)
      .map((compra) => linha.xs[compra.inicio]!),
  );
  const colunas = separarColunas(linhas, iniciosDeColuna(alinhamentos));
  return colunas.flatMap((coluna) => {
    let faturaSeguinte = false;
    return coluna.flatMap((linha) => {
      const compras = comprasDaLinha(linha.texto);
      if (compras.length === 0 && tituloDeFaturasSeguintes(linha.texto)) faturaSeguinte = true;
      return compras.map((compra) => ({ ...compra, faturaSeguinte, boleto: noBoleto(linha) }));
    });
  });
}

/** Sem ano: com vencimento impresso a data já sai completa; sem ele, espera o mês escolhido (056). */
function dataDaCompra(
  compra: CompraNaPagina,
  k: number,
  limites: Limites | null,
): Pick<PdfPreviewRow, "dt" | "semAno"> {
  if (!compra.diaMes) return { dt: compra.dt };
  const semAno = { ...compra.diaMes, seguinte: compra.faturaSeguinte };
  if (limites) return { dt: dataSemAno(semAno, k, limites) };
  return diaMesExiste(semAno) ? { dt: null, semAno } : { dt: null };
}

function linhaDaPrevia(compra: CompraNaPagina, n: number, limites: Limites | null): PdfPreviewRow {
  const parcela = lerParcela(compra.desc);
  const desc = (parcela ? semMarcaDaParcela(compra.desc, parcela) : compra.desc) || SEM_DESCRICAO;
  const valCents = compra.valores.length === 1 ? compra.valores[0]! : 0;
  const naoCompra = compra.boleto || compra.textoAntes || descricaoNaoECompra(desc);
  const leitura = naoCompra ? "naoCompra" : compra.faturaSeguinte ? "faturaSeguinte" : "compra";
  const base: Omit<PdfPreviewRow, "ok"> = {
    n,
    ...dataDaCompra(compra, parcela?.n ?? 1, limites),
    desc,
    valCents,
    totalCents: valCents,
    parcelaN: parcela?.n ?? null,
    parcelaTotal: parcela?.total ?? null,
    estorno: compra.estorno || /estorno|cancelamento|ajuste\s*cr[eé]dito/i.test(desc),
    ignore: (compra.boleto || compra.valores.length > 0) && leitura !== "compra",
    leitura,
    itemId: null,
    itemHint: suggestItemHint(desc),
  };
  if (!base.dt && !base.semAno) return { ...base, ok: false, why: "Data inválida" };
  if (valCents <= 0) return { ...base, ok: false, why: "Valor inválido" };
  return { ...base, ok: true };
}

/** Prévia da fatura, página a página. Valores em centavos. Não grava nada. */
export function buildPdfPreview(
  paginas: readonly (readonly TextoPdf[])[],
): { issuer: PdfIssuer; rows: PdfPreviewRow[]; confidence: number } {
  const issuer = detectPdfIssuer(textoDasPaginas(paginas));
  const inter = issuer === "inter";
  const vencimento = vencimentoImpresso(paginas, inter);
  const limites = vencimento ? limitesDoVencimento(vencimento) : null;
  const rows = paginas
    .flatMap((textos) => comprasDaPagina(textos, inter))
    .map((compra, i) => linhaDaPrevia(compra, i + 1, limites));
  return { issuer, rows, confidence: confiancaDaLeitura(rows) };
}

/** Válidas ÷ (válidas + inválidas), das linhas como a leitura trouxe (052, R9). */
export function confiancaDaLeitura(rows: readonly PdfPreviewRow[]): number {
  const contadas = rows.filter((r) => !r.ignore);
  const validas = contadas.filter((r) => r.ok).length;
  return contadas.length === 0 ? 0 : Math.round((validas / contadas.length) * 100);
}

export function textoDasPaginas(paginas: readonly (readonly TextoPdf[])[]): string {
  return paginas.map((textos) => linhasDaPagina(textos).map((linha) => linha.texto).join("\n")).join("\n");
}
