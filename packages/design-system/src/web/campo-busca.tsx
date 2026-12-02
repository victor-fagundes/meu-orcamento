'use client'
import { useRef } from 'react';
import type { CampoBuscaProps } from '../base/contratos.ts';
import { Icone } from './icone.tsx';

/** Busca: rótulo só para leitor de tela, lupa e "Limpar" só com texto (063, R7). */
export function CampoBusca({ id, rotulo, valor, onMudar, controlesId, rotuloLimpar = 'Limpar' }: CampoBuscaProps) {
  const campo = useRef<HTMLInputElement>(null);
  return (
    <div className="mo-campo mo-campo-busca">
      <label className="mo-sr" htmlFor={id}>{rotulo}</label>
      <div className="mo-campo-busca__linha">
        <span className="mo-campo-busca__lupa"><Icone nome="search" tamanho={20} /></span>
        <input
          ref={campo}
          id={id}
          type="search"
          className="mo-campo__entrada mo-campo-busca__entrada"
          placeholder={rotulo}
          value={valor}
          aria-controls={controlesId}
          onChange={(evento) => onMudar(evento.target.value)}
        />
        {valor !== '' ? (
          <button
            type="button"
            className="mo-campo-busca__limpar"
            aria-label={rotuloLimpar}
            onClick={() => {
              onMudar('');
              campo.current?.focus();
            }}
          >
            <Icone nome="close" tamanho={20} />
          </button>
        ) : null}
      </div>
    </div>
  );
}
