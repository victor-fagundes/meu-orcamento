import { and, asc, desc, eq, inArray, isNotNull } from "drizzle-orm";
import type { Db } from "@/db";
import { cartoes, itens, lancamentos } from "@/db/schema";
import { isCartaoAtivo } from "@/domain/cartoes";
import {
  planEditLancamento,
  type EditScope,
  type LancamentoRow,
} from "@/domain/edit-lancamento";
import { isItemAtivoParaLancamento } from "@/domain/itens";
import { buildLancamentoDraft, type NovoLancamentoInput } from "@/domain/lancamentos";
import {
  planDeleteLancamento,
  type DeleteScope,
} from "@/domain/delete-lancamento";

export async function createLancamentos(
  db: Db,
  orcamentoId: string,
  input: Omit<NovoLancamentoInput, "itemNome" | "itemTipo" | "diaFechamentoCartao"> & {
    descricao?: string;
    parcelas?: number;
  },
): Promise<{ ok: true; count: number } | FalhaLancamento> {
  const [item] = await db
    .select()
    .from(itens)
    .where(and(eq(itens.id, input.itemId), eq(itens.orcamentoId, orcamentoId)))
    .limit(1);
  if (!item) return naoEncontrado("Item não encontrado.");

  let diaFechamento: number | null = null;
  let cartaoInativo = false;
  const pagamento = input.pagamento;
  if (pagamento !== "deb" && pagamento !== "pix" && pagamento !== "din") {
    const [card] = await db
      .select()
      .from(cartoes)
      .where(and(eq(cartoes.id, pagamento), eq(cartoes.orcamentoId, orcamentoId)))
      .limit(1);
    if (!card) return naoEncontrado("Cartão não encontrado.");
    cartaoInativo = !isCartaoAtivo(card.ativo);
    diaFechamento = card.diaFechamento;
  }

  if (!isItemAtivoParaLancamento(item.arquivado)) {
    return { ok: false, error: "Item inválido ou arquivado." };
  }
  if (cartaoInativo) return { ok: false, error: "Cartão inválido ou inativo." };

  const draft = buildLancamentoDraft({
    ...input,
    itemNome: item.nome,
    itemTipo: item.tipo,
    diaFechamentoCartao: diaFechamento,
  });
  if (!draft.ok) return { ok: false, error: draft.error };

  // Pelo total da compra: começando na 10 de 10 há uma linha só, e ela continua sendo parcela (060, R6).
  const parcelada = (draft.parcelas[0]?.total ?? 1) > 1;
  const grupoId = parcelada ? crypto.randomUUID() : null;
  const rows = draft.parcelas.map((p) => ({
    id: crypto.randomUUID(),
    orcamentoId,
    itemId: item.id,
    cartaoId: draft.cartaoId,
    descricao: draft.descricao,
    valorCentavos: p.valorCentavos,
    dataTransacao: draft.dataTransacao,
    competencia: p.competencia,
    meio: draft.meio === "cartao" ? "cartao" : draft.meio,
    parcelaN: parcelada ? p.n : null,
    parcelaTotal: parcelada ? p.total : null,
    grupoParcelaId: grupoId,
  }));

  await db.insert(lancamentos).values(rows);
  return { ok: true, count: rows.length };
}

export async function listLancamentosCompetencia(
  db: Db,
  orcamentoId: string,
  competencia: string,
) {
  return db
    .select({
      id: lancamentos.id,
      itemId: lancamentos.itemId,
      cartaoId: lancamentos.cartaoId,
      descricao: lancamentos.descricao,
      valorCentavos: lancamentos.valorCentavos,
      dataTransacao: lancamentos.dataTransacao,
      competencia: lancamentos.competencia,
      meio: lancamentos.meio,
      parcelaN: lancamentos.parcelaN,
      parcelaTotal: lancamentos.parcelaTotal,
      grupoParcelaId: lancamentos.grupoParcelaId,
      itemNome: itens.nome,
      itemGrupo: itens.grupo,
      itemTipo: itens.tipo,
      itemArquivado: itens.arquivado,
      cartaoApelido: cartoes.apelido,
      cartaoFechamento: cartoes.diaFechamento,
      cartaoAtivo: cartoes.ativo,
    })
    .from(lancamentos)
    .innerJoin(itens, eq(lancamentos.itemId, itens.id))
    .leftJoin(cartoes, eq(lancamentos.cartaoId, cartoes.id))
    .where(and(eq(lancamentos.orcamentoId, orcamentoId), eq(lancamentos.competencia, competencia)))
    .orderBy(desc(lancamentos.dataTransacao), desc(lancamentos.createdAt));
}

/** Parcelas dos grupos que aparecem neste mês, inclusive as de outros meses da mesma conta. */
export async function listParcelasIrmas(
  db: Db,
  orcamentoId: string,
  competencia: string,
): Promise<LancamentoRow[]> {
  const grupos = await db
    .selectDistinct({ grupo: lancamentos.grupoParcelaId })
    .from(lancamentos)
    .where(
      and(
        eq(lancamentos.orcamentoId, orcamentoId),
        eq(lancamentos.competencia, competencia),
        isNotNull(lancamentos.grupoParcelaId),
      ),
    );
  const ids = grupos.flatMap((grupo) => (grupo.grupo ? [grupo.grupo] : []));
  if (ids.length === 0) return [];
  return db
    .select({
      id: lancamentos.id,
      itemId: lancamentos.itemId,
      cartaoId: lancamentos.cartaoId,
      descricao: lancamentos.descricao,
      valorCentavos: lancamentos.valorCentavos,
      dataTransacao: lancamentos.dataTransacao,
      competencia: lancamentos.competencia,
      meio: lancamentos.meio,
      parcelaN: lancamentos.parcelaN,
      parcelaTotal: lancamentos.parcelaTotal,
      grupoParcelaId: lancamentos.grupoParcelaId,
    })
    .from(lancamentos)
    .where(and(eq(lancamentos.orcamentoId, orcamentoId), inArray(lancamentos.grupoParcelaId, ids)));
}

type Transacao = Parameters<Parameters<Db["transaction"]>[0]>[0];

/** `nao_encontrado`: não existe ou é de outra conta. A API responde 404. */
export type FalhaLancamento = { ok: false; code?: "nao_encontrado"; error: string };

const ERRO_LANCAMENTO_NAO_ENCONTRADO = "Lançamento não encontrado.";

function naoEncontrado(error: string): FalhaLancamento {
  return { ok: false, code: "nao_encontrado", error };
}

async function loadGroup(
  db: Db,
  orcamentoId: string,
  target: typeof lancamentos.$inferSelect,
): Promise<LancamentoRow[]> {
  if (!target.grupoParcelaId) {
    return [
      {
        id: target.id,
        itemId: target.itemId,
        cartaoId: target.cartaoId,
        descricao: target.descricao,
        valorCentavos: target.valorCentavos,
        dataTransacao: target.dataTransacao,
        competencia: target.competencia,
        meio: target.meio,
        parcelaN: target.parcelaN,
        parcelaTotal: target.parcelaTotal,
        grupoParcelaId: target.grupoParcelaId,
      },
    ];
  }
  const rows = await db
    .select()
    .from(lancamentos)
    .where(
      and(
        eq(lancamentos.orcamentoId, orcamentoId),
        eq(lancamentos.grupoParcelaId, target.grupoParcelaId),
      ),
    )
    .orderBy(asc(lancamentos.parcelaN));
  return rows.map((r) => ({
    id: r.id,
    itemId: r.itemId,
    cartaoId: r.cartaoId,
    descricao: r.descricao,
    valorCentavos: r.valorCentavos,
    dataTransacao: r.dataTransacao,
    competencia: r.competencia,
    meio: r.meio,
    parcelaN: r.parcelaN,
    parcelaTotal: r.parcelaTotal,
    grupoParcelaId: r.grupoParcelaId,
  }));
}

/** Linhas do grupo, ou só a linha à vista, travadas até o fim da transação e sempre na mesma ordem. */
async function travarGrupo(
  tx: Transacao,
  orcamentoId: string,
  id: string,
): Promise<LancamentoRow[]> {
  const [alvo] = await tx
    .select({ grupo: lancamentos.grupoParcelaId })
    .from(lancamentos)
    .where(and(eq(lancamentos.id, id), eq(lancamentos.orcamentoId, orcamentoId)))
    .limit(1);
  if (!alvo) return [];
  return tx
    .select({
      id: lancamentos.id,
      itemId: lancamentos.itemId,
      cartaoId: lancamentos.cartaoId,
      descricao: lancamentos.descricao,
      valorCentavos: lancamentos.valorCentavos,
      dataTransacao: lancamentos.dataTransacao,
      competencia: lancamentos.competencia,
      meio: lancamentos.meio,
      parcelaN: lancamentos.parcelaN,
      parcelaTotal: lancamentos.parcelaTotal,
      grupoParcelaId: lancamentos.grupoParcelaId,
    })
    .from(lancamentos)
    .where(
      and(
        eq(lancamentos.orcamentoId, orcamentoId),
        alvo.grupo ? eq(lancamentos.grupoParcelaId, alvo.grupo) : eq(lancamentos.id, id),
      ),
    )
    .orderBy(asc(lancamentos.parcelaN), asc(lancamentos.id))
    .for("update");
}

/** Grava todas as linhas do alcance ou nenhuma (057, R6). */
export async function updateLancamento(
  db: Db,
  orcamentoId: string,
  input: {
    id: string;
    itemId: string;
    descricao?: string;
    valorBRL: string;
    dataISO: string;
    pagamento: string;
    scope: EditScope;
  },
): Promise<{ ok: true; affected: number; competencia: string } | FalhaLancamento> {
  return db.transaction(async (tx) => {
    const group = await travarGrupo(tx, orcamentoId, input.id);
    const target = group.find((g) => g.id === input.id);
    if (!target) return naoEncontrado(ERRO_LANCAMENTO_NAO_ENCONTRADO);

    const [item] = await tx
      .select()
      .from(itens)
      .where(and(eq(itens.id, input.itemId), eq(itens.orcamentoId, orcamentoId)))
      .limit(1);
    if (!item) return naoEncontrado("Item não encontrado.");

    const doOrcamento = await tx.select().from(cartoes).where(eq(cartoes.orcamentoId, orcamentoId));
    const pagamento = input.pagamento;
    const emCartao = pagamento !== "deb" && pagamento !== "pix" && pagamento !== "din";
    const card = emCartao ? doOrcamento.find((cartao) => cartao.id === pagamento) : undefined;
    if (emCartao && !card) return naoEncontrado("Cartão não encontrado.");

    // O item arquivado e o cartão inativo que já são da linha podem ficar (045, FR-024).
    if (item.id !== target.itemId && !isItemAtivoParaLancamento(item.arquivado)) {
      return { ok: false, error: "Item inválido ou arquivado." };
    }
    if (card && card.id !== target.cartaoId && !isCartaoAtivo(card.ativo)) {
      return { ok: false, error: "Cartão inválido ou inativo." };
    }

    const planned = planEditLancamento(
      target,
      group,
      {
        itemId: item.id,
        itemNome: item.nome,
        descricao: input.descricao,
        valorBRL: input.valorBRL,
        dataISO: input.dataISO,
        pagamento,
        diaFechamentoCartao: card?.diaFechamento ?? null,
        fechamentosAtuais: new Map(doOrcamento.map((cartao) => [cartao.id, cartao.diaFechamento])),
      },
      input.scope,
    );
    if (!planned.ok) return planned;

    for (const u of planned.updates) {
      await tx
        .update(lancamentos)
        .set({
          itemId: u.itemId,
          cartaoId: u.cartaoId,
          descricao: u.descricao,
          valorCentavos: u.valorCentavos,
          dataTransacao: u.dataTransacao,
          competencia: u.competencia,
          meio: u.meio,
          updatedAt: new Date(),
        })
        .where(and(eq(lancamentos.id, u.id), eq(lancamentos.orcamentoId, orcamentoId)));
    }

    const aberta = planned.updates.find((u) => u.id === target.id);
    return {
      ok: true as const,
      affected: planned.affected,
      competencia: aberta?.competencia ?? target.competencia,
    };
  });
}

export async function deleteLancamentos(
  db: Db,
  orcamentoId: string,
  input: { id: string; scope: DeleteScope },
): Promise<
  | { ok: true; removed: (typeof lancamentos.$inferSelect)[]; count: number }
  | FalhaLancamento
> {
  const [target] = await db
    .select()
    .from(lancamentos)
    .where(and(eq(lancamentos.id, input.id), eq(lancamentos.orcamentoId, orcamentoId)))
    .limit(1);
  if (!target) return naoEncontrado(ERRO_LANCAMENTO_NAO_ENCONTRADO);

  const group = await loadGroup(db, orcamentoId, target);
  const planned = planDeleteLancamento(
    group.find((g) => g.id === target.id)!,
    group,
    input.scope,
  );
  if (!planned.ok) return planned;

  const ids = planned.ids;
  const removed = await db
    .select()
    .from(lancamentos)
    .where(and(eq(lancamentos.orcamentoId, orcamentoId), inArray(lancamentos.id, ids)));

  await db
    .delete(lancamentos)
    .where(and(eq(lancamentos.orcamentoId, orcamentoId), inArray(lancamentos.id, ids)));

  return { ok: true, removed, count: removed.length };
}

export async function restoreLancamentos(
  db: Db,
  orcamentoId: string,
  rows: (typeof lancamentos.$inferSelect)[],
): Promise<{ ok: true; count: number } | { ok: false; error: string }> {
  if (rows.length === 0) return { ok: true, count: 0 };
  const owned = rows.every((r) => r.orcamentoId === orcamentoId);
  if (!owned) return { ok: false, error: "Restauração inválida." };

  const ids = rows.map((r) => r.id);
  const existing = await db
    .select({ id: lancamentos.id })
    .from(lancamentos)
    .where(and(eq(lancamentos.orcamentoId, orcamentoId), inArray(lancamentos.id, ids)));
  if (existing.length > 0) {
    return { ok: false, error: "Já restaurado ou IDs em uso." };
  }

  await db.insert(lancamentos).values(
    rows.map((r) => ({
      id: r.id,
      orcamentoId: r.orcamentoId,
      itemId: r.itemId,
      cartaoId: r.cartaoId,
      descricao: r.descricao,
      valorCentavos: r.valorCentavos,
      dataTransacao: r.dataTransacao,
      competencia: r.competencia,
      meio: r.meio,
      parcelaN: r.parcelaN,
      parcelaTotal: r.parcelaTotal,
      grupoParcelaId: r.grupoParcelaId,
      createdAt: r.createdAt,
      updatedAt: new Date(),
    })),
  );
  return { ok: true, count: rows.length };
}

export function competenciaAtual(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}
