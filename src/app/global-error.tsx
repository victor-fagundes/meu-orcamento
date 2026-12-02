"use client";

import { Botao, PaginaAviso } from "@meu-orcamento/design-system";
import "@meu-orcamento/design-system/tokens.css";
import "@meu-orcamento/design-system/web.css";
import "./globals.css";
import { manrope } from "./fonte";
import { scriptTema } from "./script-tema";

/**
 * Falha que derruba o site inteiro (065, CA8). Substitui o layout raiz, então traz html, tema e fonte.
 * Texto do web-resumo-erro, sem dados da conta: a falha pode vir antes da sessão.
 */
export default function ErroGeral({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="pt-BR" className={manrope.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: scriptTema }} />
      </head>
      <body>
        <PaginaAviso
          titulo="Não foi possível carregar."
          texto="Verifique sua conexão e tente de novo."
          acao={
            <Botao variante="secundario" onPress={reset}>
              Tentar de novo
            </Botao>
          }
        />
      </body>
    </html>
  );
}
