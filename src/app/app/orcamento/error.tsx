"use client";

import { ErroDoMes } from "@/components/erro-do-mes";

export default function OrcamentoError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div>
      <ErroDoMes reset={reset} />
    </div>
  );
}
