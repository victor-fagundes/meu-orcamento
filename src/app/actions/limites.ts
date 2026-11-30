"use server";

import { revalidatePath } from "next/cache";
import { salvarLimiteGlobal } from "@/application/limites";
import { requireSessionOrcamento } from "@/lib/session";

export async function salvarLimiteGlobalAction(
  globalPct: number,
): Promise<{ ok: true; globalPct: number } | { ok: false; error: string }> {
  try {
    const { db, orcamento } = await requireSessionOrcamento();
    const saved = await salvarLimiteGlobal(db, orcamento.id, globalPct);
    if (!saved.ok) return saved;
    revalidatePath("/app/ajustes", "layout");
    revalidatePath("/app/resumo");
    revalidatePath("/app/orcamento");
    return saved;
  } catch {
    return { ok: false, error: "Não foi possível salvar. Os campos continuam preenchidos." };
  }
}
