"use server";

import { revalidatePath } from "next/cache";
import { anoCivil, lerAno } from "@/application/ano";
import { copiarAnoDeTodos } from "@/application/plano";
import type { GradeAno } from "@/domain/ano-grade";
import { runDb } from "@/db";
import { hojeDeBrasilia } from "@/domain/hoje";
import { lerAnoDoPlano } from "@/domain/plano";
import { requireSessionOrcamento } from "@/lib/session";

export async function carregarAnoAction(
  ano: string,
): Promise<{ ok: true; grade: GradeAno } | { ok: false }> {
  if (!/^\d{4}$/.test(ano)) return { ok: false };
  try {
    const { orcamento } = await requireSessionOrcamento();
    const grade = await runDb((db) => lerAno(db, orcamento.id, anoCivil(ano), hojeDeBrasilia()));
    return { ok: true, grade };
  } catch (erro) {
    if (redirecionamento(erro)) throw erro;
    return { ok: false };
  }
}

/** Copia o planejamento do ano anterior para os itens ativos sem plano no ano (059, R7). */
export async function copiarPlanejamentoAction(
  ano: string,
): Promise<{ ok: true; grade: GradeAno } | { ok: false }> {
  const destino = lerAnoDoPlano(ano);
  if (destino === null) return { ok: false };
  try {
    const { orcamento } = await requireSessionOrcamento();
    const grade = await runDb(async (db) => {
      await copiarAnoDeTodos(db, orcamento.id, destino);
      return lerAno(db, orcamento.id, String(destino), hojeDeBrasilia());
    });
    revalidatePath("/app/orcamento");
    revalidatePath("/app/resumo");
    revalidatePath("/app/ano");
    return { ok: true, grade };
  } catch (erro) {
    if (redirecionamento(erro)) throw erro;
    return { ok: false };
  }
}

function redirecionamento(erro: unknown): boolean {
  return (
    typeof erro === "object" &&
    erro !== null &&
    "digest" in erro &&
    String((erro as { digest: unknown }).digest).startsWith("NEXT_REDIRECT")
  );
}
