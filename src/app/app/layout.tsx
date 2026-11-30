import { Suspense } from "react";
import { CascaApp } from "@/components/casca-app";
import { RenovaSessao } from "@/components/renova-sessao";
import { SessionTelemetry } from "@/components/session-telemetry";
import { requireSessionOrcamento } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireSessionOrcamento();

  return (
    <>
      <SessionTelemetry />
      <Suspense fallback={null}>
        <RenovaSessao />
      </Suspense>
      <Suspense fallback={children}>
        <CascaApp>{children}</CascaApp>
      </Suspense>
    </>
  );
}
