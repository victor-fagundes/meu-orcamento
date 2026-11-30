import { formatarBRL } from "../../packages/design-system/src/core/formatters.ts";
import { consumoPct, LIMITE_PREVENTIVO_PADRAO } from "./consumo";

export type LimitesConfig = {
  globalPct: number;
};

export type AlertaNivel = "wa" | "er";

export type AlertaMes = {
  nivel: AlertaNivel;
  escopo: "total" | "cat" | "item";
  cat?: string;
  msg: string;
};

export function defaultLimites(): LimitesConfig {
  return { globalPct: LIMITE_PREVENTIVO_PADRAO };
}

export const ERRO_LIMITE_PCT = "Informe um inteiro de 1 a 100.";

export function validarLimitePct(
  n: unknown,
): { ok: true; valor: number } | { ok: false; error: string } {
  if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > 100) {
    return { ok: false, error: ERRO_LIMITE_PCT };
  }
  return { ok: true, valor: n };
}

export function validateGlobalPct(n: number): number {
  const parsed = validarLimitePct(n);
  if (!parsed.ok) throw new Error(parsed.error);
  return parsed.valor;
}

export type CatAgg = { grupo: string; plano: number; realizado: number };

/**
 * Alertas do mês (despesas F/V/E). Sem planejado com gasto → er.
 */
export function alertasDoMes(
  totalPlanoDespesas: number,
  totalRealDespesas: number,
  categorias: CatAgg[],
  cfg: LimitesConfig,
): AlertaMes[] {
  const out: AlertaMes[] = [];
  const lim = cfg.globalPct;

  if (totalPlanoDespesas > 0) {
    const pct = consumoPct(totalRealDespesas, totalPlanoDespesas);
    if (pct >= 100) {
      out.push({
        nivel: "er",
        escopo: "total",
        msg: `Despesas do mês estourou o planejado (${formatarBRL(totalRealDespesas)} de ${formatarBRL(totalPlanoDespesas)})`,
      });
    } else if (pct >= lim) {
      out.push({
        nivel: "wa",
        escopo: "total",
        msg: `Despesas do mês em ${pct.toFixed(0)}% do planejado (limite ${lim}%)`,
      });
    }
  }

  for (const c of categorias) {
    if (c.plano <= 0 && c.realizado > 0) {
      out.push({
        nivel: "er",
        escopo: "cat",
        cat: c.grupo,
        msg: `${c.grupo}: gasto sem orçamento planejado`,
      });
      continue;
    }
    if (c.plano <= 0) continue;
    const pct = consumoPct(c.realizado, c.plano);
    if (pct >= 100) {
      out.push({
        nivel: "er",
        escopo: "cat",
        cat: c.grupo,
        msg: `${c.grupo}: estourou (${formatarBRL(c.realizado)} de ${formatarBRL(c.plano)})`,
      });
    } else if (pct >= lim) {
      out.push({
        nivel: "wa",
        escopo: "cat",
        cat: c.grupo,
        msg: `${c.grupo}: ${pct.toFixed(0)}% do planejado (limite ${lim}%)`,
      });
    }
  }

  return out;
}

export function bannerFromAlertas(als: AlertaMes[]): {
  msg: string;
  nivel: AlertaNivel;
  more: number;
} | null {
  if (!als.length) return null;
  const er = als.filter((a) => a.nivel === "er");
  const top = er[0] ?? als[0]!;
  return { msg: top.msg, nivel: top.nivel, more: als.length - 1 };
}
