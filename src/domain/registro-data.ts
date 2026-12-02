/**
 * Data com que "Registrar lançamento" abre (067, R4): hoje no mês atual e nas telas sem mês;
 * dia 1 quando a tela mostra outro mês.
 */
export function dataInicialRegistro(mesDaTela: string | null, hoje: string): string {
  const valido = mesDaTela !== null && /^\d{4}-(0[1-9]|1[0-2])$/.test(mesDaTela);
  if (!valido || mesDaTela === hoje.slice(0, 7)) return hoje;
  return `${mesDaTela}-01`;
}
