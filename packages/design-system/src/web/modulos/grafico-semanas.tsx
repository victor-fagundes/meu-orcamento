'use client'
import { useId, type CSSProperties } from 'react';
import { formatarBRL } from '../../core/formatters.ts';

export interface BarraSemana {
  readonly nome: string;
  readonly valorCentavos: number;
}

export interface GraficoSemanasProps {
  readonly semanas: readonly BarraSemana[];
  readonly mediaCentavos: number;
  /** Divisor da média: o dia de hoje no mês atual, ou os dias do mês. */
  readonly diasMedia: number;
  readonly ocultado: boolean;
  readonly onVerDetalhes: (indice: number) => void;
}

const OCULTO = 'R$ •••••';

function texto(centavos: number, ocultado: boolean): string {
  return ocultado ? OCULTO : formatarBRL(centavos);
}

/** Cartão do gasto por semana. O valor também está em texto, e a semana inteira abre os detalhes. Sem transição. */
export function GraficoSemanas({ semanas, mediaCentavos, diasMedia, ocultado, onVerDetalhes }: GraficoSemanasProps) {
  const idTitulo = useId();
  const maior = Math.max(1, ...semanas.map((semana) => semana.valorCentavos));
  return (
    <section className="mo-semana" aria-labelledby={idTitulo}>
      <div className="mo-semana__topo">
        <h2 id={idTitulo} className="mo-semana__titulo">Gasto por semana</h2>
        <p className="mo-semana__media">{`Média diária: ${texto(mediaCentavos, ocultado)} em ${diasMedia} ${diasMedia === 1 ? 'dia' : 'dias'}`}</p>
      </div>
      <ul className="mo-semana__lista">
        {semanas.map((semana, indice) => {
          const vazia = semana.valorCentavos === 0 && !ocultado;
          const parte = Math.floor((semana.valorCentavos * 100) / maior);
          return (
            <li key={semana.nome} className="mo-semana__item">
              <button
                type="button"
                className="mo-semana__botao"
                aria-label={`Ver detalhes da semana ${indice + 1}, ${vazia ? 'sem gasto' : texto(semana.valorCentavos, ocultado)}`}
                onClick={() => onVerDetalhes(indice)}
              >
                <span className="mo-semana__trilho" aria-hidden="true">
                  {semana.valorCentavos > 0 ? (
                    <span className="mo-semana__barra" style={{ '--mo-parte': `${parte}%` } as CSSProperties} />
                  ) : null}
                </span>
                <span className="mo-semana__legenda">
                  <span className="mo-semana__nome">{`Sem ${indice + 1}`}</span>
                  <span className="mo-semana__separador">{' · '}</span>
                  <span className="mo-semana__valor">{vazia ? '—' : texto(semana.valorCentavos, ocultado)}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
