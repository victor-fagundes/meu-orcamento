import { and, eq } from "drizzle-orm";
import type { Db } from "@/db";
import { itens } from "@/db/schema";
import { normalizeHeader } from "@/domain/import-planilha";
import { isItemAtivoParaLancamento } from "@/domain/itens";
import { isGrupoExtraImportado, mergePlanFromExtras } from "@/domain/item-unico";
import { ensurePlano12 } from "@/domain/plano";
import { gravarPlanoDoItem, lerPlanosDeTodosOsAnos } from "./plano";

/**
 * Copia o plano de extras cujo grupo tem nome de aba para o único item de
 * catálogo com o mesmo nome e arquiva os extras. Sem par ativo, não grava.
 * A segunda passagem não encontra extra ativo, então não soma de novo.
 */
export async function reconcileTabNameDuplicates(db: Db, orcamentoId: string): Promise<void> {
  const all = await db.select().from(itens).where(eq(itens.orcamentoId, orcamentoId));
  const active = all.filter((row) => isItemAtivoParaLancamento(row.arquivado));
  const byName = new Map<string, typeof active>();
  for (const row of active) {
    const key = normalizeHeader(row.nome);
    const list = byName.get(key) ?? [];
    list.push(row);
    byName.set(key, list);
  }

  let planosPorItem: Awaited<ReturnType<typeof lerPlanosDeTodosOsAnos>> | null = null;
  for (const group of byName.values()) {
    const catalog = group.filter((row) => !isGrupoExtraImportado(row.grupo));
    const extras = group.filter((row) => isGrupoExtraImportado(row.grupo));
    if (catalog.length !== 1 || extras.length === 0) continue;

    const target = catalog[0]!;
    // Ano a ano (059, R8): cada mês zerado do catálogo recebe o valor do extra naquele ano.
    planosPorItem ??= await lerPlanosDeTodosOsAnos(db, orcamentoId);
    const doItem = (id: string) => planosPorItem?.get(id) ?? new Map<number, number[]>();
    const anos = new Set(extras.flatMap((extra) => [...doItem(extra.id).keys()]));
    for (const ano of anos) {
      const atual = ensurePlano12(doItem(target.id).get(ano));
      const merged = mergePlanFromExtras(
        atual,
        extras.map((extra) => ensurePlano12(doItem(extra.id).get(ano))),
      );
      if (merged.some((centavos, mes) => centavos !== atual[mes])) {
        await gravarPlanoDoItem(db, target.id, ano, merged);
      }
    }

    for (const extra of extras) {
      await db
        .update(itens)
        .set({ arquivado: 1, updatedAt: new Date() })
        .where(and(eq(itens.id, extra.id), eq(itens.orcamentoId, orcamentoId)));
    }
  }
}
