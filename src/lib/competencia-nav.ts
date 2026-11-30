/** YYYY-MM helpers for month navigation */

export function parseCompetencia(comp: string): { y: number; m: number } | null {
  const m = /^(\d{4})-(\d{2})$/.exec(comp);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  if (mo < 1 || mo > 12) return null;
  return { y, m: mo };
}

export function shiftCompetencia(comp: string, deltaMonths: number): string {
  const p = parseCompetencia(comp);
  if (!p) return comp;
  const total = p.m - 1 + deltaMonths;
  const y = p.y + Math.floor(total / 12);
  const m = ((total % 12) + 12) % 12;
  return `${y}-${String(m + 1).padStart(2, "0")}`;
}

export function labelCompetencia(comp: string): string {
  const p = parseCompetencia(comp);
  if (!p) return comp;
  const d = new Date(p.y, p.m - 1, 1);
  const s = d.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  return s;
}

/** Ano do plano da competência: o plano é por ano civil (059). */
export function anoDaCompetencia(competencia: string): number {
  return Number(competencia.slice(0, 4));
}

/** `plano` é o do ano da competência; sem plano no ano, zero. */
export function planoDoMes(plano: readonly number[] | undefined, competencia: string): number {
  const p = parseCompetencia(competencia);
  return p ? (plano?.[p.m - 1] ?? 0) : 0;
}
