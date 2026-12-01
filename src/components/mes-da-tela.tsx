"use client";

import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { caminhoComMes } from "@/components/casca-abas";

const MesContext = createContext("");
const DefinirMesContext = createContext<(mes: string) => void>(() => {});

/**
 * Mês mostrado quando o endereço não traz `?mes=` (061, R2). Começa no mês que o servidor mandou com a estrutura e
 * segue o da última página carregada: título, conteúdo e setas nunca mostram meses diferentes.
 */
export function ProvedorMesDaTela({ mesAtual, children }: { mesAtual: string; children: ReactNode }) {
  const [mes, setMes] = useState(mesAtual);
  return (
    <DefinirMesContext.Provider value={setMes}>
      <MesContext.Provider value={mes}>{children}</MesContext.Provider>
    </DefinirMesContext.Provider>
  );
}

export function useMesDaTela(): string {
  return useContext(MesContext);
}

/**
 * A página informa o mês atual do carregamento dela, o mesmo que ela usa sem `?mes=`.
 * Salvar recarrega os dados sem trocar de tela: se o mês virou nesse meio tempo, o endereço passa a levar o mês que
 * estava aberto (R4).
 */
export function MesCarregado({ mesAtual }: { mesAtual: string }) {
  const definir = useContext(DefinirMesContext);
  const router = useRouter();
  const caminho = usePathname();
  const busca = useSearchParams().toString();
  const aberto = useRef(mesAtual);

  useLayoutEffect(() => {
    definir(mesAtual);
    if (aberto.current === mesAtual) return;
    const mesAberto = aberto.current;
    aberto.current = mesAtual;
    if (!new URLSearchParams(busca).has("mes")) router.replace(caminhoComMes(caminho, busca, mesAberto), { scroll: false });
  }, [busca, caminho, definir, mesAtual, router]);
  return null;
}
