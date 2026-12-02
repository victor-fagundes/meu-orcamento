'use client'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { FiltroListaProps } from '../base/contratos.ts';
import { grid } from '../core/tokens.ts';
import { FolhaOpcoes } from './folha-opcoes.tsx';
import { historicoAssentado } from './historico.ts';

type Aberto = 'menu' | 'folha' | null;

/**
 * Filtro de lista em botão (066, D-12): "Mercado ›", nome "Item: Mercado".
 * A partir de 720 px, menu de escolha única junto ao botão; abaixo, a FolhaOpcoes.
 */
export function FiltroLista({ id, rotulo, opcoes, valor, onMudar }: FiltroListaProps) {
  const [aberto, setAberto] = useState<Aberto>(null);
  const botao = useRef<HTMLButtonElement | null>(null);
  const menu = useRef<HTMLUListElement | null>(null);
  const escolhida = opcoes.find((opcao) => opcao.valor === valor) ?? opcoes[0];
  const texto = escolhida?.rotulo ?? '';

  const fechar = (devolverFoco: boolean) => {
    setAberto(null);
    if (devolverFoco) botao.current?.focus();
  };

  const escolher = (novo: string) => {
    const daFolha = aberto === 'folha';
    fechar(true);
    if (novo === valor) return;
    // A folha tem passo de histórico: o filtro muda o endereço só depois que o passo sai (051, R7).
    if (daFolha) void historicoAssentado().then(() => onMudar(novo));
    else onMudar(novo);
  };

  useEffect(() => {
    if (aberto !== 'menu') return undefined;
    menu.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
    const aoClicar = (evento: MouseEvent) => {
      const alvo = evento.target;
      if (!(alvo instanceof Node)) return;
      if (menu.current?.contains(alvo) || botao.current?.contains(alvo)) return;
      setAberto(null);
    };
    document.addEventListener('mousedown', aoClicar);
    return () => document.removeEventListener('mousedown', aoClicar);
  }, [aberto]);

  const aoTeclarMenu = (evento: KeyboardEvent<HTMLUListElement>) => {
    const itens = Array.from(menu.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? []);
    const atual = itens.findIndex((item) => item === document.activeElement);
    const mover = (indice: number) => itens[(indice + itens.length) % itens.length]?.focus();
    if (evento.key === 'ArrowDown') mover(atual + 1);
    else if (evento.key === 'ArrowUp') mover(atual - 1);
    else if (evento.key === 'Home') mover(0);
    else if (evento.key === 'End') mover(itens.length - 1);
    else if (evento.key === 'Escape') fechar(true);
    else if (evento.key === 'Tab') {
      fechar(false);
      return;
    } else return;
    evento.preventDefault();
  };

  return (
    <div className="mo-filtro-lista">
      <button
        ref={botao}
        id={id}
        type="button"
        className="mo-filtro-lista__botao"
        aria-label={`${rotulo}: ${texto}`}
        aria-haspopup={aberto === 'folha' ? 'dialog' : 'menu'}
        aria-expanded={aberto !== null}
        onClick={() => {
          if (aberto !== null) {
            setAberto(null);
            return;
          }
          setAberto(window.innerWidth >= grid.breakpointDesktop ? 'menu' : 'folha');
        }}
      >
        <span className="mo-filtro-lista__texto">{texto}</span>
        <span aria-hidden="true">›</span>
      </button>
      {aberto === 'menu' ? (
        <ul ref={menu} className="mo-filtro-lista__menu" role="menu" aria-label={rotulo} onKeyDown={aoTeclarMenu}>
          {opcoes.map((opcao) => (
            <li key={opcao.valor} role="none">
              <button
                type="button"
                role="menuitemradio"
                aria-checked={opcao.valor === valor}
                tabIndex={-1}
                onClick={() => escolher(opcao.valor)}
              >
                {opcao.rotulo}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <FolhaOpcoes
        aberto={aberto === 'folha'}
        titulo={rotulo}
        opcoes={opcoes}
        selecionado={valor}
        onEscolher={escolher}
        onFechar={() => fechar(true)}
      />
    </div>
  );
}
