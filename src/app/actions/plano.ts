"use server";

import { revalidatePath } from "next/cache";
import { copiarAnoDoItem, updateItemPlano, type CopiaDoItem } from "@/application/plano";
import { lerAnoDoPlano } from "@/domain/plano";
import { requireSessionOrcamento } from "@/lib/session";

function revalidarPlano() {
  revalidatePath("/app/orcamento");
  revalidatePath("/app/resumo");
  revalidatePath("/app/ano");
}

export async function salvarPlanoAction(input: {
  itemId: string;
  ano: number;
  mesesBRL: string[];
}): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const { db, orcamento } = await requireSessionOrcamento();
    const ano = lerAnoDoPlano(input.ano);
    if (ano === null) return { ok: false, error: "Ano inválido" };
    const res = await updateItemPlano(db, orcamento.id, input.itemId, ano, input.mesesBRL);
    if (res.ok) revalidarPlano();
    return res;
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Falha ao salvar plano" };
  }
}

/** Copia o ano anterior para o item (059). Sem `confirmar`, não troca valor já planejado. */
export async function copiarAnoAction(input: {
  itemId: string;
  ano: number;
  confirmar: boolean;
}): Promise<CopiaDoItem | { ok: false; code: "falha"; error: string }> {
  try {
    const { db, orcamento } = await requireSessionOrcamento();
    const ano = lerAnoDoPlano(input.ano);
    if (ano === null) return { ok: false, code: "falha", error: "Ano inválido" };
    const res = await copiarAnoDoItem(db, orcamento.id, input.itemId, ano, input.confirmar === true);
    if (res.ok) revalidarPlano();
    return res;
  } catch {
    return { ok: false, code: "falha", error: "Falha ao copiar plano" };
  }
}
