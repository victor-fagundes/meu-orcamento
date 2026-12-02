'use client'
import { useEffect, useRef } from 'react';
import type { FolhaOpcoesProps } from '../base/contratos.ts';
import { useSobreposto } from './foco.ts';

/**
 * Folha de baixo com uma opção por linha (066, D-12): título, Fechar, opção escolhida marcada.
 * Escape, voltar do navegador, Fechar e toque fora fecham; o foco volta a quem abriu.
 */
export function FolhaOpcoes({ aberto, titulo, opcoes, selecionado, onEscolher, onFechar }: FolhaOpcoesProps) {
  const folha = useRef<HTMLDivElement | null>(null);
  useSobreposto(folha, aberto, onFechar);

  useEffect(() => {
    if (!aberto) return;
    folha.current?.querySelector<HTMLElement>('[aria-current="true"]')?.focus();
  }, [aberto]);

  if (!aberto) return null;
  return (
    <div className="mo-folha-opcoes-fundo" onClick={onFechar}>
      <div
        ref={folha}
        className="mo-folha-opcoes"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mo-folha-opcoes-titulo"
        onClick={(evento) => evento.stopPropagation()}
      >
        <span className="mo-folha-opcoes__puxador" aria-hidden="true" />
        <div className="mo-folha-opcoes__topo">
          <h2 id="mo-folha-opcoes-titulo" className="mo-folha-opcoes__titulo">{titulo}</h2>
          <button type="button" className="mo-folha-opcoes__fechar" onClick={onFechar}>Fechar</button>
        </div>
        <ul className="mo-folha-opcoes__lista">
          {opcoes.map((opcao) => {
            const escolhida = opcao.valor === selecionado;
            return (
              <li key={opcao.valor}>
                <button
                  type="button"
                  className="mo-folha-opcoes__opcao"
                  aria-current={escolhida ? 'true' : undefined}
                  onClick={() => onEscolher(opcao.valor)}
                >
                  {opcao.rotulo}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
