'use client'
import type { OpcaoUnicaProps } from '../base/contratos.ts';

/** Opção única em faixas preenchidas (063, R1). Rádios nativos: as setas movem e escolhem. */
export function OpcaoUnica<T extends string>({ nome, rotuloGrupo, opcoes, selecionado, onSelecionar }: OpcaoUnicaProps<T>) {
  return (
    <div role="radiogroup" aria-label={rotuloGrupo} className="mo-opcoes">
      {opcoes.map((opcao) => {
        const escolhida = opcao.valor === selecionado;
        return (
          <label key={opcao.valor} className={escolhida ? 'mo-opcao mo-opcao--escolhida' : 'mo-opcao'}>
            <input
              type="radio"
              className="mo-opcao__entrada"
              name={nome}
              value={opcao.valor}
              checked={escolhida}
              onChange={() => onSelecionar(opcao.valor)}
            />
            <span className="mo-opcao__marcador" aria-hidden="true" />
            <span className="mo-opcao__texto">{opcao.rotulo}</span>
          </label>
        );
      })}
    </div>
  );
}
