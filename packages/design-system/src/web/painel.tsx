'use client'
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useSobreposto } from './foco.ts';

export interface PainelProps {
  readonly aberto: boolean;
  readonly titulo: string;
  readonly onFechar: () => void;
  readonly children: ReactNode;
  /** A partir de 720 px, abre como popover junto ao controle que o abriu (063, R18). */
  readonly popover?: boolean;
}

/** Folga entre o popover, o controle e a borda da janela, em px (igual a --space-2 e --space-4). */
const FOLGA_CONTROLE = 8;
const FOLGA_JANELA = 16;
const LARGURA_DESKTOP = 720;
const ALTURA_MAXIMA = 0.7;

type Posicao = { topo: number; esquerda: number; altura: number };

/**
 * Coloca o popover abaixo do controle, alinhado à direita dele, sem sair da janela.
 * Sem espaço abaixo para o conteúdo, e com mais espaço acima, abre acima do controle.
 */
function posicionar(controle: HTMLElement, largura: number, conteudo: number): Posicao {
  const caixa = controle.getBoundingClientRect();
  const esquerda = Math.min(Math.max(caixa.right - largura, FOLGA_JANELA), window.innerWidth - largura - FOLGA_JANELA);
  const maxima = window.innerHeight * ALTURA_MAXIMA;
  const desejada = Math.min(maxima, conteudo);
  const abaixo = window.innerHeight - caixa.bottom - FOLGA_CONTROLE - FOLGA_JANELA;
  const acima = caixa.top - FOLGA_CONTROLE - FOLGA_JANELA;
  if (abaixo >= desejada || abaixo >= acima) {
    return { topo: caixa.bottom + FOLGA_CONTROLE, esquerda, altura: Math.min(maxima, abaixo) };
  }
  const altura = Math.min(desejada, acima);
  return { topo: caixa.top - FOLGA_CONTROLE - altura, esquerda, altura };
}

/** Painel lateral, ou popover no computador. Fechado não desenha. Escape, fora e Fechar devolvem o foco a quem abriu. */
export function Painel({ aberto, titulo, onFechar, children, popover = false }: PainelProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [posicao, setPosicao] = useState<Posicao | null>(null);

  // Antes de o foco entrar no painel: o controle focado é quem abriu.
  useLayoutEffect(() => {
    if (!aberto || !popover || window.innerWidth < LARGURA_DESKTOP) {
      setPosicao(null);
      return;
    }
    const controle = document.activeElement;
    const largura = ref.current?.offsetWidth ?? 0;
    // Altura do conteúdo, já limitada a 70% da janela pelo CSS do popover.
    const conteudo = ref.current?.offsetHeight ?? 0;
    setPosicao(controle instanceof HTMLElement && controle !== document.body ? posicionar(controle, largura, conteudo) : null);
  }, [aberto, popover]);

  useSobreposto(ref, aberto, onFechar);

  if (!aberto) return null;
  const comoPopover = popover && posicao !== null;
  const estilo = comoPopover
    ? ({
        '--popover-topo': `${posicao.topo}px`,
        '--popover-esquerda': `${posicao.esquerda}px`,
        '--popover-altura': `${posicao.altura}px`,
      } as CSSProperties)
    : undefined;
  return (
    <div className={popover ? 'mo-dialogo-fundo mo-painel-fundo mo-painel-fundo--popover' : 'mo-dialogo-fundo mo-painel-fundo'} onClick={onFechar}>
      <div
        ref={ref}
        className={popover ? 'mo-painel mo-painel--popover' : 'mo-painel'}
        style={estilo}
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
