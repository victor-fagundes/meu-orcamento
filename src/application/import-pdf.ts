import { and, eq } from "drizzle-orm";
import type { Db } from "@/db";
import { cartoes, itens, lancamentos } from "@/db/schema";
import { isCartaoAtivo } from "@/domain/cartoes";
import { competenciaCartao } from "@/domain/competencia";
import {
  buildPdfPreview,
  detectPdfScan,
  ERRO_PDF_IMAGEM,
  ERRO_SEM_COMPRAS,
  textoDasPaginas,
  type PdfIssuer,
  type PdfPreviewRow,
} from "@/domain/import-pdf";
import { extractPdfText } from "@/lib/parse-pdf";
import { isItemAtivoParaLancamento } from "@/domain/itens";
import { splitParcelas } from "@/domain/money";
import { competenciasParcelas } from "@/domain/competencia";

export type LeituraFatura =
  | { ok: true; issuer: PdfIssuer; confidence: number; pages: number; preview: PdfPreviewRow[] }
  | { ok: false; error: string };

/** Lê a fatura em memória, para o site e a API. Não grava nada. */
export async function lerFaturaPdf(buf: ArrayBuffer): Promise<LeituraFatura> {
  const extraido = await extractPdfText(buf);
  if (!extraido.ok) return { ok: false, error: extraido.error };
  const { issuer, rows, confidence } = buildPdfPreview(extraido.paginas);
  // Com compra lida, não é imagem: fatura com muitos números não pode ser recusada.
  if (rows.length === 0) {
    const imagem = detectPdfScan(textoDasPaginas(extraido.paginas));
    return { ok: false, error: imagem ? ERRO_PDF_IMAGEM : ERRO_SEM_COMPRAS };
  }
  return { ok: true, issuer, confidence, pages: extraido.pages, preview: rows };
}

export const ERRO_IMPORTACAO = "Não foi possível importar a fatura. Nada foi gravado.";
export const ERRO_CARTAO = "Cartão inválido ou inativo.";

export class ErroImportacaoPdf extends Error {
  constructor(
    mensagem: string,
    readonly status: 400 | 404 | 500,
  ) {
    super(mensagem);
  }
}

const LINHAS_POR_INSERCAO = 500;

type ItemAtivo = { id: string; tipo: string; grupo: string; nome: string };
type NovoLancamento = typeof lancamentos.$inferInsert;

function itemPadrao(ativos: readonly ItemAtivo[], tipo: "R" | "V"): string | null {
  return (
    ativos.find((i) => i.tipo === tipo && i.grupo === "Outros" && i.nome === "Outros")?.id ??
    ativos.find((i) => i.tipo === tipo)?.id ??
    ativos[0]?.id ??
    null
  );
}

/** Lançamentos de uma linha marcada. null quando a linha não pode ser gravada. */
function lancamentosDaLinha(
  row: PdfPreviewRow,
  destino: { orcamentoId: string; cartaoId: string; itemId: string; diaFechamento: number | null },
): NovoLancamento[] | null {
  if (!row.dt || !(row.valCents > 0)) return null;
  const base = {
    orcamentoId: destino.orcamentoId,
    itemId: destino.itemId,
    cartaoId: destino.cartaoId,
    descricao: row.desc,
    dataTransacao: row.dt,
    meio: "cartao" as const,
  };

  // 1/N na fatura: gera as N parcelas a partir do valor da linha × N (aproximação MVP)
  // k/N intermediária: só esta parcela, com os metadados
  const primeiraDeVarias = row.parcelaN === 1 && (row.parcelaTotal ?? 1) > 1;
  if (!primeiraDeVarias) {
    const competencia = competenciaCartao(row.dt, destino.diaFechamento);
    if (!competencia) return null;
    const intermediaria = (row.parcelaTotal ?? 1) > 1;
    return [
      {
        ...base,
        id: crypto.randomUUID(),
        valorCentavos: row.valCents,
        competencia,
        parcelaN: intermediaria ? row.parcelaN : null,
        parcelaTotal: intermediaria ? row.parcelaTotal : null,
        grupoParcelaId: null,
      },
    ];
  }

  const parcelas = row.parcelaTotal!;
  const total = row.totalCents > row.valCents ? row.totalCents : row.valCents * parcelas;
  const valores = splitParcelas(total, parcelas);
  const competencias = competenciasParcelas(row.dt, parcelas, destino.diaFechamento);
  if (!competencias || competencias.some((c) => !c)) return null;
  const grupoParcelaId = crypto.randomUUID();
  return valores.map((valorCentavos, i) => ({
    ...base,
    id: crypto.randomUUID(),
    valorCentavos,
    competencia: competencias[i]!,
    parcelaN: i + 1,
    parcelaTotal: parcelas,
    grupoParcelaId,
  }));
}

/** Grava tudo ou nada: erro em qualquer linha marcada desfaz a importação inteira. */
export async function commitImportPdf(
  db: Db,
  orcamentoId: string,
  input: {
    cartaoId: string;
    rows: PdfPreviewRow[];
    estornoMode: "R" | "ignore";
  },
): Promise<{ imported: number; skipped: number; rejected: number }> {
  const [card] = await db
    .select()
    .from(cartoes)
    .where(and(eq(cartoes.id, input.cartaoId), eq(cartoes.orcamentoId, orcamentoId)))
    .limit(1);
  if (!card) throw new ErroImportacaoPdf(ERRO_CARTAO, 404);
  if (!isCartaoAtivo(card.ativo)) throw new ErroImportacaoPdf(ERRO_CARTAO, 400);

  const todos = await db.select().from(itens).where(eq(itens.orcamentoId, orcamentoId));
  const ativos = todos.filter((i) => isItemAtivoParaLancamento(i.arquivado));
  const padrao = { R: itemPadrao(ativos, "R"), V: itemPadrao(ativos, "V") };

  let skipped = 0;
  const novos: NovoLancamento[] = [];
  for (const row of input.rows) {
    if (row.ignore || !row.ok || (row.estorno && input.estornoMode === "ignore")) {
      skipped += 1;
      continue;
    }
    const escolhido = ativos.find((i) => i.id === row.itemId)?.id;
    const itemId = escolhido ?? padrao[row.estorno ? "R" : "V"];
    const daLinha = itemId
      ? lancamentosDaLinha(row, {
          orcamentoId,
          cartaoId: input.cartaoId,
          itemId,
          diaFechamento: card.diaFechamento,
        })
      : null;
    if (!daLinha) throw new ErroImportacaoPdf(ERRO_IMPORTACAO, 400);
    novos.push(...daLinha);
  }

  try {
    await db.transaction(async (tx) => {
      for (let i = 0; i < novos.length; i += LINHAS_POR_INSERCAO) {
        await tx.insert(lancamentos).values(novos.slice(i, i + LINHAS_POR_INSERCAO));
      }
    });
  } catch {
    throw new ErroImportacaoPdf(ERRO_IMPORTACAO, 500);
  }
  return { imported: novos.length, skipped, rejected: 0 };
}
