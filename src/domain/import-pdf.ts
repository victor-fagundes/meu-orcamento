import { comprasDaLinha, descricaoNaoECompra, tituloDeFaturasSeguintes, type CompraLida } from "./pdf-compras";
import { iniciosDeColuna, linhasDaPagina, separarColunas, type TextoPdf } from "./pdf-linhas";

export type PdfIssuer = "inter" | "nubank" | "itau" | "bradesco" | "c6" | "generico";

export type PdfPreviewRow = {
  n: number;
  ok: boolean;
  why?: string;
  dt: string | null;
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

export const ERRO_SEM_COMPRAS = "Nenhuma compra encontrada neste PDF. Confira o arquivo ou lance manualmente.";

export const ERRO_PDF_IMAGEM =
  "Este PDF parece ser uma imagem. Baixe o PDF original no app do banco (com texto selecionável) ou lance manualmente.";

const PARC_RE =
  /(?:parc\.?\s*)?(\d{1,2})\s*(?:\/|de)\s*(\d{1,2})/i;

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

export function parseParcelaFromDesc(desc: string): { n: number; total: number } | null {
  const m = desc.match(PARC_RE);
  if (!m) return null;
  const n = Number(m[1]);
  const total = Number(m[2]);
  if (!n || !total || n < 1 || total < 1 || n > total || total > 60) return null;
  return { n, total };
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

type CompraNaPagina = CompraLida & { faturaSeguinte: boolean };

/** Compras da página, coluna a coluna, na ordem da fatura (R8). */
function comprasDaPagina(textos: readonly TextoPdf[], ano: number): CompraNaPagina[] {
  const linhas = linhasDaPagina(textos);
  const alinhamentos = linhas.flatMap((linha) =>
    comprasDaLinha(linha.texto, ano)
      .slice(1)
      .map((compra) => linha.xs[compra.inicio]!),
  );
  const colunas = separarColunas(linhas, iniciosDeColuna(alinhamentos));
  return colunas.flatMap((coluna) => {
    let faturaSeguinte = false;
    return coluna.flatMap((linha) => {
      const compras = comprasDaLinha(linha.texto, ano);
      if (compras.length === 0 && tituloDeFaturasSeguintes(linha.texto)) faturaSeguinte = true;
      return compras.map((compra) => ({ ...compra, faturaSeguinte }));
    });
  });
}

function linhaDaPrevia(compra: CompraNaPagina, n: number): PdfPreviewRow {
  const parcela = parseParcelaFromDesc(compra.desc);
  const desc =
    (parcela ? compra.desc.replace(PARC_RE, "").replace(/\s+/g, " ").trim() : compra.desc) || "Sem descrição";
  const valCents = compra.valores.length === 1 ? compra.valores[0]! : 0;
  const naoCompra = compra.textoAntes || descricaoNaoECompra(desc);
  const leitura = naoCompra ? "naoCompra" : compra.faturaSeguinte ? "faturaSeguinte" : "compra";
  const base: Omit<PdfPreviewRow, "ok"> = {
    n,
    dt: compra.dt,
    desc,
    valCents,
    totalCents: valCents,
    parcelaN: parcela?.n ?? null,
    parcelaTotal: parcela?.total ?? null,
    estorno: compra.estorno || /estorno|cancelamento|ajuste\s*cr[eé]dito/i.test(desc),
    ignore: compra.valores.length > 0 && leitura !== "compra",
    leitura,
    itemId: null,
    itemHint: suggestItemHint(desc),
  };
  if (!compra.dt) return { ...base, ok: false, why: "Data inválida" };
  if (valCents <= 0) return { ...base, ok: false, why: "Valor inválido" };
  return { ...base, ok: true };
}

/** Prévia da fatura, página a página. Valores em centavos. Não grava nada. */
export function buildPdfPreview(
  paginas: readonly (readonly TextoPdf[])[],
  hoje = new Date(),
): { issuer: PdfIssuer; rows: PdfPreviewRow[]; confidence: number } {
  const rows = paginas
    .flatMap((textos) => comprasDaPagina(textos, hoje.getFullYear()))
    .map((compra, i) => linhaDaPrevia(compra, i + 1));
  const contadas = rows.filter((r) => !r.ignore);
  const validas = contadas.filter((r) => r.ok).length;
  return {
    issuer: detectPdfIssuer(textoDasPaginas(paginas)),
    rows,
    confidence: contadas.length === 0 ? 0 : Math.round((validas / contadas.length) * 100),
  };
}

export function textoDasPaginas(paginas: readonly (readonly TextoPdf[])[]): string {
  return paginas.map((textos) => linhasDaPagina(textos).map((linha) => linha.texto).join("\n")).join("\n");
}
