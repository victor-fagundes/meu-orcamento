'use client'
import { useRef, type ReactNode } from 'react';
import { useSobreposto } from './foco.ts';

export interface PainelProps {
  readonly aberto: boolean;
  readonly titulo: string;
  readonly onFechar: () => void;
  readonly children: ReactNode;
}

/** Painel lateral. Fechado não desenha. Escape e Fechar devolvem o foco a quem abriu. */
export function Painel({ aberto, titulo, onFechar, children }: PainelProps) {
  const ref = useRef<HTMLDivElement>(null);
  useSobreposto(ref, aberto, onFechar);

  if (!aberto) return null;
  return (
    <div className="mo-dialogo-fundo mo-painel-fundo" onClick={onFechar}>
      <div
        ref={ref}
        className="mo-painel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mo-painel-titulo"
        tabIndex={-1}
        onClick={(evento) => evento.stopPropagation()}
      >
        <div className="mo-painel__topo">
          <h2 id="mo-painel-titulo" className="mo-painel__titulo">{titulo}</h2>
          <button type="button" className="mo-painel__fechar" onClick={onFechar}>Fechar</button>
        </div>
        {children}
      </div>
    </div>
  );
}
