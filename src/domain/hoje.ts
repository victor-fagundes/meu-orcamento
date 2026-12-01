/** "Hoje" é a data no horário de Brasília, em qualquer fuso do servidor ou do aparelho (061, R1). */
const DATA_DE_BRASILIA = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Sao_Paulo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** AAAA-MM-DD. */
export function hojeDeBrasilia(agora = new Date()): string {
  const partes = new Map(DATA_DE_BRASILIA.formatToParts(agora).map(({ type, value }) => [type, value]));
  return `${partes.get("year")}-${partes.get("month")}-${partes.get("day")}`;
}

/** AAAA-MM. */
export function mesDeBrasilia(agora = new Date()): string {
  return hojeDeBrasilia(agora).slice(0, 7);
}

export function anoDeBrasilia(agora = new Date()): number {
  return Number(hojeDeBrasilia(agora).slice(0, 4));
}
