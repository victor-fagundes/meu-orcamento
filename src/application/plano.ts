import { and, asc, eq, inArray } from "drizzle-orm";
import type { Db } from "@/db";
import { itens, planos } from "@/db/schema";
import { isItemAtivoParaLancamento } from "@/domain/itens";
import {
  ensurePlano12,
  itensParaCopiar,
  parsePlanoFromBRLInputs,
  parsePlanoFromJson,
  planoToJson,
  situacaoDaCopia,
} from "@/domain/plano";

/** Plano do item por ano civil (059). Ano sem linha vale 12 zeros. */

export const ERRO_ITEM = "Item não encontrado.";

type Leitor = Pick<Db, "select">;
type Gravador = Pick<Db, "insert">;

type Falha<Codigo extends string> = { ok: false; code: Codigo; error: string };

const NAO_ENCONTRADO: Falha<"nao_encontrado"> = { ok: false, code: "nao_encontrado", error: ERRO_ITEM };

/** Plano de cada item do orçamento no ano. Item sem plano no ano não aparece. */
export async function lerPlanos(db: Leitor, orcamentoId: string, ano: number): Promise<Map<string, number[]>> {
  const linhas = await db
    .select({ itemId: planos.itemId, valoresJson: planos.valoresJson })
    .from(planos)
    .innerJoin(itens, eq(planos.itemId, itens.id))
    .where(and(eq(itens.orcamentoId, orcamentoId), eq(planos.ano, ano)));
  return new Map(linhas.map((linha) => [linha.itemId, parsePlanoFromJson(linha.valoresJson)]));
}

/** Todos os anos de cada item do orçamento, em ordem. */
export async function lerPlanosDeTodosOsAnos(
  db: Leitor,
  orcamentoId: string,
): Promise<Map<string, Map<number, number[]>>> {
  const linhas = await db
    .select({ itemId: planos.itemId, ano: planos.ano, valoresJson: planos.valoresJson })
    .from(planos)
    .innerJoin(itens, eq(planos.itemId, itens.id))
    .where(eq(itens.orcamentoId, orcamentoId))
    .orderBy(asc(planos.ano));
  const porItem = new Map<string, Map<number, number[]>>();
  for (const linha of linhas) {
    const anos = porItem.get(linha.itemId) ?? new Map<number, number[]>();
    anos.set(linha.ano, parsePlanoFromJson(linha.valoresJson));
    porItem.set(linha.itemId, anos);
  }
  return porItem;
}

/** Grava os 12 valores do ano. Quem chama já conferiu que o item é do orçamento da sessão. */
export async function gravarPlanoDoItem(
  db: Gravador,
  itemId: string,
  ano: number,
  plano: readonly number[],
): Promise<void> {
  const valoresJson = planoToJson([...plano]);
  await db
    .insert(planos)
    .values({ itemId, ano, valoresJson })
    .onConflictDoUpdate({ target: [planos.itemId, planos.ano], set: { valoresJson, updatedAt: new Date() } });
}

export async function updateItemPlano(
  db: Db,
  orcamentoId: string,
  itemId: string,
  ano: number,
  inputsBRL: string[],
): Promise<{ ok: true } | Falha<"validacao" | "nao_encontrado">> {
  const parsed = parsePlanoFromBRLInputs(inputsBRL);
  if (!parsed.ok) return { ok: false, code: "validacao", error: parsed.error };

  return db.transaction(async (tx) => {
    const [row] = await tx
      .select({ id: itens.id })
      .from(itens)
      .where(and(eq(itens.id, itemId), eq(itens.orcamentoId, orcamentoId)))
      .limit(1)
      .for("no key update");
    if (!row) return NAO_ENCONTRADO;
    await gravarPlanoDoItem(tx, itemId, ano, parsed.plano);
    return { ok: true as const };
  });
}

export type CopiaDoItem = { ok: true; plano: number[] } | Falha<"nao_encontrado" | "nada" | "confirmar">;

/** Copia o ano anterior para o ano, só neste item (R4 a R6). O item fica travado: duas gravações não se misturam. */
export async function copiarAnoDoItem(
  db: Db,
  orcamentoId: string,
  itemId: string,
  ano: number,
  confirmado = false,
): Promise<CopiaDoItem> {
  return db.transaction(async (tx): Promise<CopiaDoItem> => {
    const [item] = await tx
      .select({ arquivado: itens.arquivado })
      .from(itens)
      .where(and(eq(itens.id, itemId), eq(itens.orcamentoId, orcamentoId)))
      .limit(1)
      .for("no key update");
    if (!item || !isItemAtivoParaLancamento(item.arquivado)) return NAO_ENCONTRADO;

    const linhas = await tx
      .select({ ano: planos.ano, valoresJson: planos.valoresJson })
      .from(planos)
      .where(and(eq(planos.itemId, itemId), inArray(planos.ano, [ano - 1, ano])));
    const doAno = (qual: number) => parsePlanoFromJson(linhas.find((linha) => linha.ano === qual)?.valoresJson ?? "");
    const anterior = doAno(ano - 1);

    const situacao = situacaoDaCopia(anterior, doAno(ano));
    if (situacao === "nada") return { ok: false, code: "nada", error: `Não há plano de ${ano - 1} para copiar.` };
    if (situacao === "confirmar" && !confirmado) {
      return { ok: false, code: "confirmar", error: `Os 12 valores de ${ano} deste item serão trocados.` };
    }
    if (situacao !== "igual") await gravarPlanoDoItem(tx, itemId, ano, anterior);
    return { ok: true, plano: anterior };
  });
}

/** Copia o ano anterior de todos os itens ativos sem plano no ano, tudo ou nada (R7). */
export async function copiarAnoDeTodos(db: Db, orcamentoId: string, ano: number): Promise<{ itens: number }> {
  return db.transaction(async (tx) => {
    const doOrcamento = await tx
      .select({ id: itens.id, arquivado: itens.arquivado })
      .from(itens)
      .where(eq(itens.orcamentoId, orcamentoId))
      .orderBy(asc(itens.id))
      .for("no key update");
    const anteriores = await lerPlanos(tx, orcamentoId, ano - 1);
    const atuais = await lerPlanos(tx, orcamentoId, ano);
    const copiar = itensParaCopiar(
      doOrcamento.map((item) => ({
        id: item.id,
        arquivado: !isItemAtivoParaLancamento(item.arquivado),
        anterior: ensurePlano12(anteriores.get(item.id)),
        atual: ensurePlano12(atuais.get(item.id)),
      })),
    );
    for (const id of copiar) await gravarPlanoDoItem(tx, id, ano, anteriores.get(id)!);
    return { itens: copiar.length };
  });
}
