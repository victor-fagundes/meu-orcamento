"use client";

import { EstadoErro } from "@meu-orcamento/design-system";

export default function ResumoError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div>
      <EstadoErro mensagem="Não foi possível carregar o mês." onTentarNovamente={reset} />
    </div>
  );
}
