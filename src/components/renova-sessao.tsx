"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

let emAndamento: Promise<void> | null = null;

function renovar(): Promise<void> {
  emAndamento ??= fetch("/api/auth/get-session", { cache: "no-store" })
    .then(() => undefined)
    .catch(() => undefined)
    .finally(() => {
      emAndamento = null;
    });
  return emAndamento;
}

/**
 * Avisa o servidor que a sessão foi usada, ao abrir e a cada troca de endereço.
 * O servidor só grava, no banco e no cookie, se já passaram 24 horas. Sem interface.
 */
export function RenovaSessao() {
  const caminho = usePathname();
  const busca = useSearchParams().toString();

  useEffect(() => {
    void renovar();
  }, [caminho, busca]);

  return null;
}
