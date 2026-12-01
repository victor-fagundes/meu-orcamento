"use client";

import { ErroDoMes } from "@/components/erro-do-mes";

export default function OrcamentoError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="conteudo">
      <ErroDoMes reset={reset} />
    </main>
  );
}
