/**
 * Tema da conta (068, D-30). Guardado como light, dark ou system;
 * a tela mostra Claro, Escuro e Automático (igual ao aparelho).
 */
export type ModoTemaConta = "light" | "dark" | "system";

export const MODO_TEMA_PADRAO: ModoTemaConta = "light";

export const OPCOES_TEMA: readonly { valor: ModoTemaConta; rotulo: string; rotuloAcessivel?: string }[] = [
  { valor: "light", rotulo: "Claro" },
  { valor: "dark", rotulo: "Escuro" },
  { valor: "system", rotulo: "Automático", rotuloAcessivel: "Automático, igual ao aparelho" },
];

export function ehModoTema(valor: unknown): valor is ModoTemaConta {
  return valor === "light" || valor === "dark" || valor === "system";
}

/** Valor de `data-theme` na página. Automático não fixa: o CSS segue o aparelho. */
export function atributoTema(modo: ModoTemaConta): "light" | "dark" | null {
  return modo === "system" ? null : modo;
}
