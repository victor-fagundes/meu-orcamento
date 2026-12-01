"use client";

import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from "react";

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

/** A página informa o mês atual do carregamento dela, o mesmo que ela usa sem `?mes=`. */
export function MesCarregado({ mesAtual }: { mesAtual: string }) {
  const definir = useContext(DefinirMesContext);
  useLayoutEffect(() => {
    definir(mesAtual);
  }, [definir, mesAtual]);
  return null;
}
