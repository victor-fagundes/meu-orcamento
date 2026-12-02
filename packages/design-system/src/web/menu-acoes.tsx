'use client'
import { useEffect, useRef, useState } from 'react';
import type { AcaoMenu, AcaoMenuDestrutiva, MenuAcoesProps } from '../base/contratos.ts';
import { Dialogo } from './dialogo.tsx';
import { Icone } from './icone.tsx';

export function MenuAcoes({ rotulo, acoes }: MenuAcoesProps) {
  const [aberto, setAberto] = useState(false);
  const [pendente, setPendente] = useState<AcaoMenuDestrutiva | null>(null);
  const gatilho = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!aberto) return undefined;
    const aoTecla = (evento: KeyboardEvent) => {
      if (evento.key !== 'Escape') return;
      setAberto(false);
      gatilho.current?.focus();
    };
    window.addEventListener('keydown', aoTecla);
    return () => window.removeEventListener('keydown', aoTecla);
  }, [aberto]);

  const escolher = (acao: AcaoMenu) => {
    if (acao.destrutivo) {
      // O item some com a lista: o diálogo guarda o botão do menu para devolver o foco.
      gatilho.current?.focus();
      setPendente(acao);
      setAberto(false);
      return;
    }
    acao.onEscolher();
    setAberto(false);
  };

  return (
    <div className="mo-menu-acoes">
      <button
        ref={gatilho}
        type="button"
        className="mo-botao-icone"
        aria-label={rotulo}
        aria-expanded={aberto}
        aria-haspopup="menu"
        onClick={() => setAberto((valor) => !valor)}
      >
        <Icone nome="more_vert" />
      </button>
      {aberto ? (
        <ul className="mo-menu-acoes__lista" role="menu">
          {acoes.map((acao) => (
            <li key={acao.id} role="none">
              <button
                type="button"
                role="menuitem"
                className={acao.destrutivo ? 'mo-menu-acoes__destrutiva' : undefined}
                onClick={() => escolher(acao)}
              >
                {acao.rotulo}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <Dialogo
        aberto={pendente !== null}
        titulo={pendente?.pergunta ?? ''}
        descricao={pendente?.consequencia ?? ''}
        textoConfirmar={pendente?.textoConfirmar ?? ''}
        tipoConfirmar="destrutivo"
        textoCancelar="Cancelar"
        onCancelar={() => setPendente(null)}
        onConfirmar={() => {
          pendente?.onEscolher();
          setPendente(null);
        }}
      />
    </div>
  );
}
