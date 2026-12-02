'use client'
import type { ChipsProps } from '../base/contratos.ts';

/** Chip de filtro: só nos filtros do Resumo (063, R3; D-14). A escolha funciona como antes. */
export function ChipFiltro<T extends string>({ rotuloGrupo, opcoes, selecionado, onSelecionar }: ChipsProps<T>) {
  return (
    <div role="group" aria-label={rotuloGrupo} className="mo-chips-filtro">
      {opcoes.map((opcao) => (
        <button
          key={opcao.valor}
          type="button"
          className="mo-chip-filtro"
          aria-pressed={opcao.valor === selecionado}
          onClick={() => onSelecionar(opcao.valor)}
        >
          <span className="mo-chip-filtro__pilula">{opcao.rotulo}</span>
        </button>
      ))}
    </div>
  );
}
