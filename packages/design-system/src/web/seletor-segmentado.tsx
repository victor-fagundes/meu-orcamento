'use client'
import { useId } from 'react';
import type { ChipsProps } from '../base/contratos.ts';

/** Seletor segmentado: escolha única em colunas iguais (063, R3; D-14). */
export function SeletorSegmentado<T extends string>({ rotuloGrupo, opcoes, selecionado, onSelecionar }: ChipsProps<T>) {
  const nome = useId();
  return (
    <div role="radiogroup" aria-label={rotuloGrupo} className="mo-segmentado">
      {opcoes.map((opcao) => {
        const escolhida = opcao.valor === selecionado;
        return (
          <label key={opcao.valor} className={escolhida ? 'mo-segmentado__opcao mo-segmentado__opcao--escolhida' : 'mo-segmentado__opcao'}>
            <input
              type="radio"
              className="mo-segmentado__entrada"
              name={nome}
              value={opcao.valor}
              aria-label={opcao.rotuloAcessivel}
              checked={escolhida}
              onChange={() => onSelecionar(opcao.valor)}
            />
            {opcao.rotulo}
          </label>
        );
      })}
    </div>
  );
}
