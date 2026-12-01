"use client";

import { startTransition, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { EstadoErro } from "@meu-orcamento/design-system";

/** Erro ao carregar o mês. Trocar de mês sai do erro, e tentar de novo busca os dados outra vez (053, CA14). */
export function ErroDoMes({ reset }: { reset: () => void }) {
  const router = useRouter();
  const endereco = useSearchParams().toString();
  const enderecoDoErro = useRef(endereco);

  useEffect(() => {
    if (enderecoDoErro.current === endereco) return;
    enderecoDoErro.current = endereco;
    reset();
  }, [endereco, reset]);

  return (
    <EstadoErro
      mensagem="Não foi possível carregar o mês."
      onTentarNovamente={() =>
        startTransition(() => {
          router.refresh();
          reset();
        })
      }
    />
  );
}
