import type { Page } from "@playwright/test";

export type TemaTeste = "light" | "dark" | "system";

/**
 * Tema nos testes (068): antes de entrar vale a cópia do navegador (`mo-tema`); na área logada vale o tema da conta.
 * Guarda a cópia e, a cada abertura de página em /app, grava o mesmo tema na conta da sessão (sem sessão, ignora).
 * Chamar de novo troca o tema: a última chamada vence.
 */
export async function temaNoTeste(page: Page, tema: TemaTeste): Promise<void> {
  await page.addInitScript((valor) => localStorage.setItem("mo-tema", valor), tema);
  await page.route(
    (url) => url.pathname === "/app" || url.pathname.startsWith("/app/"),
    async (route) => {
      if (route.request().isNavigationRequest()) {
        await page.request.put("/api/v1/conta/tema", { data: { tema } }).catch(() => undefined);
      }
      await route.continue();
    },
  );
}
