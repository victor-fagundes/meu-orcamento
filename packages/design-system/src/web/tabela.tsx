'use client'
import type { CSSProperties } from 'react';
import type { ColunaTabela, LinhaTabela, MarcaTabela, TabelaProps } from '../base/contratos.ts';

function classeCelula(coluna: ColunaTabela): string {
  if (coluna.tipo === 'numero') return 'mo-tabela__numero';
  if (coluna.destaque) return 'mo-tabela__celula-destaque';
  return 'mo-tabela__meta';
}

function Marca({ marca, classe }: { readonly marca: MarcaTabela; readonly classe: string }) {
  return (
    <span className={classe}>
      <span className="mo-tabela__marca" aria-hidden="true">{marca.texto}</span>
      <span className="mo-sr">{marca.leitor}</span>
    </span>
  );
}

/**
 * Células chegam formatadas. A tabela não converte centavos e não soma.
 * A partir de 720 px, grade pelas larguras das colunas; abaixo, um cartão por linha:
 * destaque e valor em cima, as outras colunas e a marca embaixo (066).
 */
export function Tabela({ caption, colunas, linhas, selecionadaId, onSelecionar, rotuloAcao = 'Editar', idPrefixo = 'linha-' }: TabelaProps) {
  const ultimaNumero = colunas.reduce((achada, coluna, indice) => (coluna.tipo === 'numero' ? indice : achada), -1);
  const indiceAcao = ultimaNumero >= 0 ? ultimaNumero : colunas.length - 1;
  const grade = colunas.map((coluna) => coluna.largura ?? '1fr').join(' ');
  const estilo = { '--tabela-grade': grade } as CSSProperties;

  function celula(linha: LinhaTabela, coluna: ColunaTabela, indice: number) {
    const texto = linha.celulas[coluna.id] ?? '';
    const acao = onSelecionar !== undefined && indice === indiceAcao;
    return (
      <td key={coluna.id} role="cell" className={classeCelula(coluna)}>
        {coluna.destaque ? <span className="mo-tabela__destaque">{texto}</span> : <span>{texto}</span>}
        {coluna.destaque && linha.marca ? <Marca marca={linha.marca} classe="mo-tabela__marca-topo" /> : null}
        {acao ? (
          <button
            type="button"
            id={`${idPrefixo}${linha.id}`}
            className="mo-tabela__acao"
            aria-label={linha.nomeAcao}
            onClick={(evento) => {
              evento.stopPropagation();
              onSelecionar(linha.id);
            }}
          >
            {rotuloAcao}
          </button>
        ) : null}
      </td>
    );
  }

  return (
    <div className="mo-tabela-rolagem">
      <table className="mo-tabela" role="table" style={estilo}>
        <caption className="mo-sr">{caption}</caption>
        <thead role="rowgroup">
          <tr role="row">
            {colunas.map((coluna) => (
              <th key={coluna.id} scope="col" role="columnheader" className={coluna.tipo === 'numero' ? 'mo-tabela__numero' : undefined}>
                {coluna.rotulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {linhas.map((linha) => {
            const selecionada = selecionadaId !== undefined && linha.id === selecionadaId;
            return (
              <tr
                key={linha.id}
                role="row"
                className={onSelecionar !== undefined ? 'mo-tabela__linha--acao' : undefined}
                aria-selected={selecionadaId !== undefined ? selecionada : undefined}
                onClick={onSelecionar !== undefined ? () => onSelecionar(linha.id) : undefined}
              >
                {colunas.map((coluna, indice) => celula(linha, coluna, indice))}
                {linha.marca ? (
                  <td role="cell" className="mo-tabela__marca-celula">
                    <Marca marca={linha.marca} classe="mo-tabela__marca-baixo" />
                  </td>
                ) : null}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
