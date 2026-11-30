import { and, asc, eq, inArray } from "drizzle-orm";
import type { Db } from "@/db";
import { cartoes, itens, lancamentos } from "@/db/schema";
import { isCartaoAtivo } from "@/domain/cartoes";
import { competenciaCartao, competenciasParcelas } from "@/domain/competencia";
import {
  casarLinhas,
  geraParcelas,
  linhasParaGravar,
  outroCartaoComTudo,
  parcelasJaCobertas,
  valoresDasParcelas,
  type LancamentoExistente,
  type ModoEstorno,
} from "@/domain/duplicata-fatura";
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

type Destino = { orcamentoId: string; cartaoId: string; itemId: string; diaFechamento: number | null };

/** Lançamentos de uma linha marcada, sem as parcelas já cobertas. null quando a linha não pode ser gravada. */
function lancamentosDaLinha(
  row: PdfPreviewRow,
  destino: Destino,
  cobertas: ReadonlySet<number>,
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
  if (!geraParcelas(row)) {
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

  const valores = valoresDasParcelas(row);
  const competencias = competenciasParcelas(row.dt, valores.length, destino.diaFechamento);
  if (!competencias || competencias.some((c) => !c)) return null;
  const grupoParcelaId = crypto.randomUUID();
  return valores
    .map((valorCentavos, i) => ({
      ...base,
      id: crypto.randomUUID(),
      valorCentavos,
      competencia: competencias[i]!,
      parcelaN: i + 1,
      parcelaTotal: row.parcelaTotal,
      grupoParcelaId,
    }))
    .filter((parcela) => !cobertas.has(parcela.parcelaN));
}

type Leitor = Pick<Db, "select">;

/** Lançamentos no cartão, nas datas da fatura, só do orçamento da sessão (R10). */
async function existentesNasDatas(
  leitor: Leitor,
  orcamentoId: string,
  rows: readonly PdfPreviewRow[],
  cartaoId?: string,
): Promise<LancamentoExistente[]> {
  const datas = [...new Set(rows.flatMap((row) => (row.dt ? [row.dt] : [])))];
  if (datas.length === 0) return [];
  const achados = await leitor
    .select({
      id: lancamentos.id,
      data: lancamentos.dataTransacao,
      valorCentavos: lancamentos.valorCentavos,
      descricao: lancamentos.descricao,
      cartaoId: lancamentos.cartaoId,
      tipo: itens.tipo,
      parcelaN: lancamentos.parcelaN,
      parcelaTotal: lancamentos.parcelaTotal,
    })
    .from(lancamentos)
    .innerJoin(itens, eq(lancamentos.itemId, itens.id))
    .where(
      and(
        eq(lancamentos.orcamentoId, orcamentoId),
        eq(lancamentos.meio, "cartao"),
        inArray(lancamentos.dataTransacao, datas),
        cartaoId ? eq(lancamentos.cartaoId, cartaoId) : undefined,
      ),
    )
    .orderBy(asc(lancamentos.createdAt), asc(lancamentos.id));
  return achados.map(({ tipo, ...lancamento }) => ({ ...lancamento, receita: tipo === "R" }));
}

function exigirCartaoAtivo(card: { ativo: number } | undefined): void {
  if (!card) throw new ErroImportacaoPdf(ERRO_CARTAO, 404);
  if (!isCartaoAtivo(card.ativo)) throw new ErroImportacaoPdf(ERRO_CARTAO, 400);
}

export type ComparacaoFatura = {
  /** número das linhas que já existem no cartão */
  duplicatas: number[];
  /** apelido de outro cartão que já tem todas as compras (R9) */
  outroCartao: string | null;
};

/** Compara a prévia com o que já está gravado. Não grava nada. */
export async function compararFatura(
  db: Db,
  orcamentoId: string,
  input: { cartaoId: string; rows: readonly PdfPreviewRow[] },
): Promise<ComparacaoFatura> {
  const cards = await db
    .select({ id: cartoes.id, apelido: cartoes.apelido, ativo: cartoes.ativo })
    .from(cartoes)
    .where(eq(cartoes.orcamentoId, orcamentoId))
    .orderBy(asc(cartoes.apelido), asc(cartoes.id));
  exigirCartaoAtivo(cards.find((c) => c.id === input.cartaoId));

  const existentes = await existentesNasDatas(db, orcamentoId, input.rows);
  const casadas = casarLinhas(
    input.rows,
    existentes.filter((l) => l.cartaoId === input.cartaoId),
  );
  const outro = outroCartaoComTudo(
    input.rows,
    existentes,
    input.cartaoId,
    cards.map((c) => c.id),
  );
  return {
    duplicatas: input.rows.filter((_, i) => casadas[i] !== null).map((row) => row.n),
    outroCartao: cards.find((c) => c.id === outro)?.apelido ?? null,
  };
}

export type RelatorioImportacao = { imported: number; skipped: number; rejected: number; duplicates: number };

/**
 * Grava tudo ou nada: erro em qualquer linha marcada desfaz a importação inteira (052).
 * A comparação é refeita aqui, com o cartão travado: a segunda confirmação espera a primeira (054, R7).
 */
export async function commitImportPdf(
  db: Db,
  orcamentoId: string,
  input: {
    cartaoId: string;
    rows: PdfPreviewRow[];
    estornoMode: ModoEstorno;
  },
): Promise<RelatorioImportacao> {
  try {
    return await db.transaction(async (tx) => {
      const [card] = await tx
        .select({ ativo: cartoes.ativo, diaFechamento: cartoes.diaFechamento })
        .from(cartoes)
        .where(and(eq(cartoes.id, input.cartaoId), eq(cartoes.orcamentoId, orcamentoId)))
        .limit(1)
        .for("no key update");
      exigirCartaoAtivo(card);
      const diaFechamento = card?.diaFechamento ?? null;

      const todos = await tx.select().from(itens).where(eq(itens.orcamentoId, orcamentoId));
      const ativos = todos.filter((i) => isItemAtivoParaLancamento(i.arquivado));
      const padrao = { R: itemPadrao(ativos, "R"), V: itemPadrao(ativos, "V") };

      const existentes = await existentesNasDatas(tx, orcamentoId, input.rows, input.cartaoId);
      const casadas = casarLinhas(input.rows, existentes);
      const gravar = linhasParaGravar(input.rows, casadas, input.estornoMode);
      const cobertas = parcelasJaCobertas(input.rows, casadas, gravar, existentes);

      let skipped = 0;
      let duplicates = 0;
      const novos: NovoLancamento[] = [];
      for (const [i, row] of input.rows.entries()) {
        if (!gravar[i]) {
          const ignorada = row.ignore || (row.estorno && input.estornoMode === "ignore");
          if (!ignorada && casadas[i] !== null) duplicates += 1;
          else skipped += 1;
          continue;
        }
        const escolhido = ativos.find((item) => item.id === row.itemId)?.id;
        const itemId = escolhido ?? padrao[row.estorno ? "R" : "V"];
        const daLinha = itemId
          ? lancamentosDaLinha(row, { orcamentoId, cartaoId: input.cartaoId, itemId, diaFechamento }, cobertas[i]!)
          : null;
        if (!daLinha) throw new ErroImportacaoPdf(ERRO_IMPORTACAO, 400);
        novos.push(...daLinha);
      }

      for (let i = 0; i < novos.length; i += LINHAS_POR_INSERCAO) {
        await tx.insert(lancamentos).values(novos.slice(i, i + LINHAS_POR_INSERCAO));
      }
      return { imported: novos.length, skipped, rejected: 0, duplicates };
    });
  } catch (e) {
    if (e instanceof ErroImportacaoPdf) throw e;
    throw new ErroImportacaoPdf(ERRO_IMPORTACAO, 500);
  }
}
