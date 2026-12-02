import type { LinhaTabelaMeses, TabelaMesesProps } from '../../base/contratos.ts';
import { linhaValida, textoCelulaAno, totalDaLinha } from '../../modulos/tabela-meses.ts';

const MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'] as const;

function classeLinha(linha: LinhaTabelaMeses): string {
  const classes = [`mo-tabela-meses__${linha.nivel}`];
  if (linha.nivel === 'sobra') classes.push('mo-tabela-meses__destaque');
  return classes.join(' ');
}

/** Tabela de 12 meses do Ano (web). Dígitos tabulares; mês de hoje destacado. */
export function TabelaMeses({ linhas, mesAtivo, legenda, ocultado = false }: TabelaMesesProps) {
  const linhasValidas = linhas.filter(linhaValida);
  return (
    <div className="mo-tabela-meses-wrapper">
      <table className="mo-tabela-meses">
        <caption className="mo-sr">{legenda}</caption>
        <thead>
          <tr>
            <th scope="col">Categoria · item</th>
            {MESES.map((mes, indice) => (
              <th key={mes} scope="col" className={indice === mesAtivo ? 'mo-tabela-meses__ativo' : undefined}>
                {indice === mesAtivo ? (
                  <>
                    {mes}
                    <span className="mo-tabela-meses__ponto" aria-hidden="true" />
                    <span className="mo-sr"> mês atual</span>
                  </>
                ) : mes}
              </th>
            ))}
            <th scope="col">Total</th>
          </tr>
        </thead>
        <tbody>
          {linhasValidas.map((linha) => (
            <tr key={linha.id} className={classeLinha(linha)}>
              <th scope="row">{linha.rotulo}</th>
              {linha.valoresPorMes.map((valor, indice) => (
                <td key={indice} className={indice === mesAtivo ? 'mo-tabela-meses__ativo' : undefined}>
                  {textoCelulaAno(valor, ocultado, linha.comRegistro?.[indice])}
                </td>
              ))}
              <td className="mo-tabela-meses__total">
                {textoCelulaAno(totalDaLinha(linha.valoresPorMes), ocultado, linha.comRegistro ? linha.comRegistro.some(Boolean) : undefined)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
