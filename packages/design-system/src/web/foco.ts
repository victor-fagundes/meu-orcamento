'use client'
import { useEffect, useRef, type RefObject } from 'react';
import { registrarPasso } from './historico.ts';

const CAMPOS = ['input:not([disabled])', 'select:not([disabled])', 'textarea:not([disabled])'];
const SELETOR = [
  'a[href]',
  'button:not([disabled])',
  ...CAMPOS,
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export function focaveis(painel: HTMLElement): HTMLElement[] {
  return Array.from(painel.querySelectorAll<HTMLElement>(SELETOR)).filter(
    (elemento) => !elemento.hasAttribute('disabled') && elemento.tabIndex >= 0 && !elemento.closest('[hidden]'),
  );
}

/** Aberturas sobrepostas: só a de cima ouve o teclado. */
const abertos: HTMLElement[] = [];

/** Guarda o foco, circula Tab dentro do painel e devolve o foco ao fechar. */
export function prenderFoco(painel: HTMLElement, aoFechar: () => void, inicial: 'primeiro' | 'campo' = 'primeiro'): () => void {
  const anterior = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const itensIniciais = focaveis(painel);
  const campo = inicial === 'campo' ? itensIniciais.find((elemento) => elemento.matches(CAMPOS.join(', '))) : undefined;
  (campo ?? itensIniciais[0] ?? painel).focus();
  abertos.push(painel);

  const aoTecla = (evento: KeyboardEvent) => {
    if (abertos[abertos.length - 1] !== painel) return;
    if (evento.key === 'Escape') {
      // Um aperto fecha um só: o de baixo vira o de cima antes de o evento terminar.
      if (evento.defaultPrevented) return;
      evento.preventDefault();
      aoFechar();
      return;
    }
    if (evento.key !== 'Tab') return;
    const itens = focaveis(painel);
    const primeiro = itens[0];
    const ultimo = itens[itens.length - 1];
    if (!primeiro || !ultimo) {
      evento.preventDefault();
      return;
    }
    const ativo = document.activeElement;
    if (evento.shiftKey) {
      if (ativo === primeiro || !painel.contains(ativo)) {
        evento.preventDefault();
        ultimo.focus();
      }
      return;
    }
    if (ativo === ultimo || !painel.contains(ativo)) {
      evento.preventDefault();
      primeiro.focus();
    }
  };

  window.addEventListener('keydown', aoTecla);
  return () => {
    window.removeEventListener('keydown', aoTecla);
    const posicao = abertos.indexOf(painel);
    if (posicao >= 0) abertos.splice(posicao, 1);
    if (anterior && document.contains(anterior)) anterior.focus();
  };
}

/** Foco preso e passo de histórico enquanto aberto: Esc e voltar do navegador fecham (051, R7). */
export function useSobreposto(
  ref: RefObject<HTMLElement | null>,
  aberto: boolean,
  aoFechar: () => void,
  inicial: 'primeiro' | 'campo' = 'primeiro',
): void {
  const fechar = useRef(aoFechar);
  fechar.current = aoFechar;
  useEffect(() => {
    if (!aberto || !ref.current) return undefined;
    const soltar = prenderFoco(ref.current, () => fechar.current(), inicial);
    const retirarPasso = registrarPasso(() => fechar.current());
    return () => {
      soltar();
      retirarPasso();
    };
  }, [aberto, inicial, ref]);
}
