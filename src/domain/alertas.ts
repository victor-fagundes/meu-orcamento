import { formatarBRL } from "../../packages/design-system/src/core/formatters.ts";
import { chaveNome } from "./categorias";
import { LIMITE_PREVENTIVO_PADRAO } from "./consumo";

export type LimitesConfig = {
  globalPct: number;
};

/** er: erro; wa: atenção; in: no limite do planejado (062). */
export type AlertaNivel = "er" | "wa" | "in";

export type AlertaEstado = "estouro" | "sem-plano" | "atencao" | "no-limite";

export type AlertaMes = {
  nivel: AlertaNivel;
  estado: AlertaEstado;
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

export type TipoDespesa = "F" | "V" | "E";

export type CatAgg = { tipo: TipoDespesa; grupo: string; plano: number; realizado: number };

const ROTULO_DESPESA: Record<TipoDespesa, string> = { F: "Fixas", V: "Variáveis", E: "Anuais" };

const NIVEL: Record<AlertaEstado, AlertaNivel> = {
  estouro: "er",
  "sem-plano": "er",
  atencao: "wa",
  "no-limite": "in",
};

const GRAVIDADE: Record<AlertaNivel, number> = { er: 0, wa: 1, in: 2 };

/** Compara centavos inteiros, como o medidor do design system (062, R4). */
function estadoDoAlerta(plano: number, realizado: number, limite: number): AlertaEstado | null {
  if (plano <= 0) return realizado > 0 ? "sem-plano" : null;
  if (realizado > plano) return "estouro";
  if (realizado === plano) return "no-limite";
  return realizado * 100 >= plano * limite ? "atencao" : null;
}

/** "Lazer (Fixas)" só quando outra categoria com o mesmo nome também está nos alertas (062, R7, D-25). */
function nomesDasCategorias(emAlerta: readonly CatAgg[]): string[] {
  const vezes = new Map<string, number>();
  for (const c of emAlerta) vezes.set(chaveNome(c.grupo), (vezes.get(chaveNome(c.grupo)) ?? 0) + 1);
  return emAlerta.map((c) =>
    (vezes.get(chaveNome(c.grupo)) ?? 0) > 1 ? `${c.grupo} (${ROTULO_DESPESA[c.tipo]})` : c.grupo,
  );
}

function fraseDaCategoria(nome: string, estado: AlertaEstado, c: CatAgg, limite: number): string {
  switch (estado) {
    case "estouro":
      return `${nome} estourou em ${formatarBRL(c.realizado - c.plano)}.`;
    case "sem-plano":
      return `${nome} tem gasto sem valor planejado.`;
    case "no-limite":
      return `${nome} está no limite do planejado.`;
    case "atencao":
      return `${nome} ${c.realizado * 100 === c.plano * limite ? "chegou a" : "passou de"} ${limite}% do planejado.`;
  }
}

function fraseDoTotal(
  estado: Exclude<AlertaEstado, "sem-plano">,
  plano: number,
  realizado: number,
  limite: number,
): string {
  switch (estado) {
    case "estouro":
      return `As despesas do mês estouraram em ${formatarBRL(realizado - plano)}.`;
    case "no-limite":
      return "As despesas do mês estão no limite do planejado.";
    case "atencao":
      return `As despesas do mês ${realizado * 100 === plano * limite ? "chegaram a" : "passaram de"} ${limite}% do planejado.`;
  }
}

/** Alertas do mês (despesas F/V/E), total antes das categorias. Total sem planejado não gera alerta. */
export function alertasDoMes(
  totalPlanoDespesas: number,
  totalRealDespesas: number,
  categorias: readonly CatAgg[],
  cfg: LimitesConfig,
): AlertaMes[] {
  const out: AlertaMes[] = [];
  const limite = cfg.globalPct;

  const doTotal = estadoDoAlerta(totalPlanoDespesas, totalRealDespesas, limite);
  if (doTotal !== null && doTotal !== "sem-plano") {
    out.push({
      nivel: NIVEL[doTotal],
      estado: doTotal,
      escopo: "total",
      msg: fraseDoTotal(doTotal, totalPlanoDespesas, totalRealDespesas, limite),
    });
  }

  const emAlerta = categorias.flatMap((c) => {
    const estado = estadoDoAlerta(c.plano, c.realizado, limite);
    return estado === null ? [] : [{ c, estado }];
  });
  const nomes = nomesDasCategorias(emAlerta.map(({ c }) => c));
  emAlerta.forEach(({ c, estado }, i) => {
    out.push({
      nivel: NIVEL[estado],
      estado,
      escopo: "cat",
      cat: c.grupo,
      msg: fraseDaCategoria(nomes[i] ?? c.grupo, estado, c, limite),
    });
  });

  return out;
}

export type BannerDoMes = { msg: string; nivel: AlertaNivel; estado: AlertaEstado; more: number };

/** O mais grave; no empate, o primeiro da lista. */
export function bannerFromAlertas(als: readonly AlertaMes[]): BannerDoMes | null {
  const [primeiro, ...resto] = als;
  if (!primeiro) return null;
  const top = resto.reduce((a, b) => (GRAVIDADE[b.nivel] < GRAVIDADE[a.nivel] ? b : a), primeiro);
  return { msg: top.msg, nivel: top.nivel, estado: top.estado, more: als.length - 1 };
}

export function tipoDoBanner(nivel: AlertaNivel): "erro" | "atencao" | "info" {
  if (nivel === "er") return "erro";
  return nivel === "wa" ? "atencao" : "info";
}

export function fraseDoBannerDoOrcamento(banner: Pick<BannerDoMes, "msg" | "estado">): string {
  return banner.estado === "estouro" ? `${banner.msg} Revise o plano ou os lançamentos do mês.` : banner.msg;
}
