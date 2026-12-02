import { and, eq } from "drizzle-orm";
import type { Db } from "@/db";
import { itens, lancamentos } from "@/db/schema";
import { alertasDoMes, type AlertaMes, type CatAgg, type LimitesConfig, type TipoDespesa } from "@/domain/alertas";
import { anoDaCompetencia, planoDoMes } from "@/lib/competencia-nav";
import { getLimites } from "./limites";
import { lerPlanos } from "./plano";

const ehDespesa = (tipo: string): tipo is TipoDespesa => tipo === "F" || tipo === "V" || tipo === "E";

export async function loadAlertasMes(
  db: Db,
  orcamentoId: string,
  competencia: string,
  cfg?: LimitesConfig,
): Promise<{ alertas: AlertaMes[]; limites: LimitesConfig }> {
  const limites = cfg ?? (await getLimites(db, orcamentoId));
  const allItens = await db.select().from(itens).where(eq(itens.orcamentoId, orcamentoId));
  const planosDoAno = await lerPlanos(db, orcamentoId, anoDaCompetencia(competencia));
  const ativos = allItens.filter((i) => i.arquivado === 0);

  const gastos = await db
    .select({
      itemId: lancamentos.itemId,
      valorCentavos: lancamentos.valorCentavos,
    })
    .from(lancamentos)
    .where(and(eq(lancamentos.orcamentoId, orcamentoId), eq(lancamentos.competencia, competencia)));

  const realByItem = new Map<string, number>();
  for (const g of gastos) {
    realByItem.set(g.itemId, (realByItem.get(g.itemId) ?? 0) + g.valorCentavos);
  }

  let totalP = 0;
  let totalR = 0;
  const porCategoria = new Map<string, CatAgg>();

  for (const i of ativos) {
    if (!ehDespesa(i.tipo)) continue;
    const plano = planoDoMes(planosDoAno.get(i.id), competencia);
    const real = realByItem.get(i.id) ?? 0;
    totalP += plano;
    totalR += real;
    const chave = `${i.tipo}|${i.grupo}`;
    const cur = porCategoria.get(chave) ?? { tipo: i.tipo, grupo: i.grupo, plano: 0, realizado: 0 };
    cur.plano += plano;
    cur.realizado += real;
    porCategoria.set(chave, cur);
  }

  return {
    limites,
    alertas: alertasDoMes(totalP, totalR, [...porCategoria.values()], limites),
  };
}
