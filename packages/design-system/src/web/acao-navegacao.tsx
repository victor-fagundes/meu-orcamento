'use client'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { AcaoNavegacao } from '../base/contratos.ts';
import { useSobreposto } from './foco.ts';
import { FolhaOpcoes } from './folha-opcoes.tsx';
import { historicoAssentado } from './historico.ts';

type Props = {
  readonly acao: AcaoNavegacao;
  readonly className: string;
  /** Lista que a ação abre quando tem opções (070, R3): menu na lateral (720 px ou mais), folha no flutuante. */
  readonly modo: 'menu' | 'folha';
};

/**
 * Botão da navegação comum (067): sem opções, faz a ação direto ("+ Registrar").
 * Com opções, vira "+ Novo" e abre a lista; Esc, voltar e toque fora fecham, e o foco volta ao botão (070, R2, R3).
 */
export function AcaoNavegacaoBotao({ acao, className, modo }: Props) {
  const [aberto, setAberto] = useState(false);
  const botao = useRef<HTMLButtonElement | null>(null);
  const menu = useRef<HTMLUListElement | null>(null);
  const opcoes = acao.opcoes ?? [];
  const comOpcoes = opcoes.length > 0;
  // Fechar devolve o foco ao botão, também onde o clique não o foca (Safari): o formulário que abrir em seguida volta a ele.
  const fechar = () => {
    setAberto(false);
    botao.current?.focus();
  };
  useSobreposto(menu, aberto && modo === 'menu', fechar);

  useEffect(() => {
    if (!aberto || modo !== 'menu') return undefined;
    const aoClicar = (evento: MouseEvent) => {
      const alvo = evento.target;
      if (!(alvo instanceof Node)) return;
      if (menu.current?.contains(alvo) || botao.current?.contains(alvo)) return;
      fechar();
    };
    document.addEventListener('mousedown', aoClicar);
    return () => document.removeEventListener('mousedown', aoClicar);
  }, [aberto, modo]);

  const escolhida = useRef<string | null>(null);
  const aoEscolher = useRef(acao.onEscolher);
  aoEscolher.current = acao.onEscolher;

  const escolher = (valor: string) => {
    escolhida.current = valor;
    fechar();
  };

  // A lista tem passo de histórico: o formulário abre só depois que a lista fechou e o passo saiu (051, R7).
  useEffect(() => {
    if (aberto || escolhida.current === null) return;
    const valor = escolhida.current;
    escolhida.current = null;
    void historicoAssentado().then(() => aoEscolher.current?.(valor));
  }, [aberto]);

  const aoTeclarMenu = (evento: KeyboardEvent<HTMLUListElement>) => {
    const itens = Array.from(menu.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
    const atual = itens.findIndex((item) => item === document.activeElement);
    const mover = (indice: number) => itens[(indice + itens.length) % itens.length]?.focus();
    if (evento.key === 'ArrowDown') mover(atual + 1);
    else if (evento.key === 'ArrowUp') mover(atual - 1);
    else if (evento.key === 'Home') mover(0);
    else if (evento.key === 'End') mover(itens.length - 1);
    else return;
    evento.preventDefault();
  };

  return (
    <div className="mo-acao-navegacao">
      <button
        ref={botao}
        id={acao.id}
        type="button"
        className={className}
        aria-label={acao.nomeAcessivel}
        aria-haspopup={comOpcoes ? (modo === 'menu' ? 'menu' : 'dialog') : undefined}
        aria-expanded={comOpcoes ? aberto : undefined}
        onClick={() => {
          if (!comOpcoes) {
            acao.onPress();
            return;
          }
          setAberto((valor) => !valor);
        }}
      >
        {acao.rotulo}
      </button>
      {comOpcoes && modo === 'menu' && aberto ? (
        <ul ref={menu} className="mo-filtro-lista__menu mo-acao-navegacao__menu" role="menu" aria-label={acao.tituloOpcoes} onKeyDown={aoTeclarMenu}>
          {opcoes.map((opcao) => (
            <li key={opcao.valor} role="none">
              <button type="button" role="menuitem" onClick={() => escolher(opcao.valor)}>
                {opcao.rotulo}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {comOpcoes && modo === 'folha' ? (
        <FolhaOpcoes
          aberto={aberto}
          titulo={acao.tituloOpcoes ?? ''}
          opcoes={opcoes}
          selecionado=""
          onEscolher={escolher}
          onFechar={fechar}
        />
      ) : null}
    </div>
  );
}
