import { Suspense } from "react";
import { CascaApp } from "@/components/casca-app";
import { ProvedorMesDaTela } from "@/components/mes-da-tela";
import { RenovaSessao } from "@/components/renova-sessao";
import { SessionTelemetry } from "@/components/session-telemetry";
import { mesDeBrasilia } from "@/domain/hoje";
import { requireSessionOrcamento } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireSessionOrcamento();

  return (
    <ProvedorMesDaTela mesAtual={mesDeBrasilia()}>
      <SessionTelemetry />
      <Suspense fallback={null}>
        <RenovaSessao />
      </Suspense>
      <Suspense fallback={children}>
        <CascaApp>{children}</CascaApp>
      </Suspense>
    </ProvedorMesDaTela>
  );
}
