import type { Metadata } from "next";
import { ThemeProvider } from "@meu-orcamento/design-system";
import "@meu-orcamento/design-system/tokens.css";
import "@meu-orcamento/design-system/web.css";
import "./globals.css";
import { manrope } from "./fonte";
import { scriptTema } from "./script-tema";

export const metadata: Metadata = {
  title: "Meu Orçamento",
  description: "Planejamento e controle orçamentário pessoal",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={manrope.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: scriptTema }} />
      </head>
      <body>
        <ThemeProvider>{<>{children}</>}</ThemeProvider>
      </body>
    </html>
  );
}
