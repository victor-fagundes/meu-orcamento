/**
 * Cópia do último e-mail que entrou neste navegador (069, R8). Usada só na sessão expirada
 * e apagada ao Sair da conta ou Excluir a conta (PM, 3 dez).
 */
export const CHAVE_ULTIMO_EMAIL = "mo-ultimo-email";

function armazenamentoPadrao(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function lerUltimoEmail(armazenamento: Storage | null = armazenamentoPadrao()): string {
  try {
    return armazenamento?.getItem(CHAVE_ULTIMO_EMAIL) ?? "";
  } catch {
    return "";
  }
}

export function gravarUltimoEmail(email: string, armazenamento: Storage | null = armazenamentoPadrao()): void {
  try {
    armazenamento?.setItem(CHAVE_ULTIMO_EMAIL, email.trim());
  } catch {
    // Navegador sem armazenamento: a sessão expirada abre com o campo vazio.
  }
}

export function apagarUltimoEmail(armazenamento: Storage | null = armazenamentoPadrao()): void {
  try {
    armazenamento?.removeItem(CHAVE_ULTIMO_EMAIL);
  } catch {
    // Sem armazenamento, não há cópia a apagar.
  }
}
