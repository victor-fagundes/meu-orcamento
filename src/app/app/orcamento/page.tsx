import { and, eq, sql } from "drizzle-orm";
import { loadAlertasMes } from "@/application/alertas-mes";
import { listItensAtivosParaLancamento } from "@/application/itens";
import { lerPlanos } from "@/application/plano";
import { abertasDaQuery, tipoDaQuery } from "@/components/orcamento-query";
import { MesCarregado } from "@/components/mes-da-tela";
import { OrcamentoTela } from "@/components/orcamento-tela";
import { runDb } from "@/db";
import { lancamentos } from "@/db/schema";
import { mesDeBrasilia } from "@/domain/hoje";
import { ensurePlano12 } from "@/domain/plano";
import { anoDaCompetencia, planoDoMes, parseCompetencia } from "@/lib/competencia-nav";
import { requireSessionOrcamento } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function OrcamentoPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string; tipo?: string | string[]; aberta?: string | string[] }>;
}) {
  const { orcamento } = await requireSessionOrcamento();
  const sp = await searchParams;
  const atual = mesDeBrasilia();
  const requested = sp.mes ?? atual;
  const competencia = parseCompetencia(requested) ? requested : atual;

  const { itens, alertas, limites } = await runDb(async (db) => {
    const ativos = await listItensAtivosParaLancamento(db, orcamento.id);
    const planosDoAno = await lerPlanos(db, orcamento.id, anoDaCompetencia(competencia));
    const gastos = await db
      .select({
        itemId: lancamentos.itemId,
        total: sql<number>`coalesce(sum(${lancamentos.valorCentavos}), 0)`.mapWith(Number),
      })
      .from(lancamentos)
      .where(and(eq(lancamentos.orcamentoId, orcamento.id), eq(lancamentos.competencia, competencia)))
      .groupBy(lancamentos.itemId);

    const realizadoMap = new Map(gastos.map((g) => [g.itemId, g.total]));
    const { alertas: als, limites: lim } = await loadAlertasMes(db, orcamento.id, competencia);

    return {
      limites: lim,
      alertas: als,
      itens: ativos.map((r) => ({
        id: r.id,
        tipo: r.tipo,
        grupo: r.grupo,
        nome: r.nome,
        planoMes: planoDoMes(planosDoAno.get(r.id), competencia),
        realizadoMes: realizadoMap.get(r.id) ?? 0,
        plano: ensurePlano12(planosDoAno.get(r.id)),
      })),
    };
  });

  return (
    <>
      <MesCarregado mesAtual={atual} />
      <OrcamentoTela
        competencia={competencia}
        tipo={tipoDaQuery(sp.tipo)}
        abertas={abertasDaQuery(sp.aberta)}
        itens={itens}
        alertas={alertas}
        limites={limites}
      />
    </>
  );
}
