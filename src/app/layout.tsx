import type { Metadata } from "next";
import { ThemeProvider } from "@meu-orcamento/design-system";
import "@meu-orcamento/design-system/tokens.css";
import "@meu-orcamento/design-system/web.css";
import "./globals.css";
import { atributoTema } from "@/domain/tema";
import { lerTemaDaConta } from "@/lib/tema-da-conta";
import { manrope } from "./fonte";
import { scriptTema } from "./script-tema";

export const metadata: Metadata = {
  title: "Meu Orçamento",
  description: "Planejamento e controle orçamentário pessoal",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // 068: na área logada, a página já sai do servidor no tema da conta (sem piscar o Claro).
  const temaConta = await lerTemaDaConta();
  const atributo = temaConta ? atributoTema(temaConta) : null;
  return (
    <html
      lang="pt-BR"
      className={manrope.variable}
      suppressHydrationWarning
      {...(temaConta ? { "data-tema-conta": temaConta } : {})}
      {...(atributo ? { "data-theme": atributo } : {})}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: scriptTema }} />
      </head>
      <body>
        <ThemeProvider modoConta={temaConta ?? undefined}>{<>{children}</>}</ThemeProvider>
      </body>
    </html>
  );
}
