/**
 * Preenchimento de "Registrar lançamento" pelos filtros de Lançamentos (070, R7; PM, 4 dez).
 * Item só quando está ativo; Débito, Pix e Dinheiro como estão; Crédito (filtro "cartao")
 * marca o cartão quando há um só ativo e o deixa em branco com mais de um.
 */

export type PagamentoRegistro = "deb" | "pix" | "din" | "credito";

export type FiltroRegistro = { itemId: string; pagamento: string };

export type Preenchimento = { itemId: string | null; pagamento: PagamentoRegistro; cartaoId: string | null };

const A_VISTA: readonly string[] = ["deb", "pix", "din"];

export function preenchimentoDoFiltro(
  filtro: FiltroRegistro | null,
  itensAtivos: readonly string[],
  cartoesAtivos: readonly string[],
): Preenchimento {
  const itemId = filtro && filtro.itemId && itensAtivos.includes(filtro.itemId) ? filtro.itemId : null;
  const pagamento = filtro?.pagamento ?? "";
  if (pagamento === "cartao" && cartoesAtivos.length > 0) {
    return { itemId, pagamento: "credito", cartaoId: cartoesAtivos.length === 1 ? cartoesAtivos[0] : null };
  }
  if (A_VISTA.includes(pagamento)) return { itemId, pagamento: pagamento as PagamentoRegistro, cartaoId: null };
  return { itemId, pagamento: "deb", cartaoId: null };
}
