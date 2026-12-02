'use client'
import type { CabecalhoTelaProps } from '../../base/contratos.ts';

/** "dezembro de 2026" -> "dez 2026", para a linha do mês no celular (063, R15). */
function mesCurto(rotulo: string): string {
  const achado = /^(\p{L}{3})\p{L}* de (\d{4})$/u.exec(rotulo);
  return achado ? `${achado[1]} ${achado[2]}` : rotulo;
}

/**
 * Abaixo de 720 px: título em uma linha e "‹ mês ›" centralizado embaixo.
 * A partir de 720 px: "Título · mês" e as setas na mesma linha (063, R15).
 */
export function CabecalhoTela({ titulo, navegacaoMes, onVoltar }: CabecalhoTelaProps) {
  return (
    <header className={navegacaoMes ? 'mo-cabecalho mo-cabecalho--mes' : 'mo-cabecalho'}>
      {onVoltar ? <button type="button" className="mo-cabecalho__seta" aria-label="Voltar" onClick={onVoltar}>‹</button> : null}
      <h1 className="mo-cabecalho__titulo">
        {titulo}
        {navegacaoMes ? <span className="mo-cabecalho__mes-titulo">{` · ${navegacaoMes.rotulo}`}</span> : null}
      </h1>
      {navegacaoMes ? (
        <div className="mo-cabecalho__meses">
          <button type="button" className="mo-cabecalho__seta" aria-label="Mês anterior" onClick={navegacaoMes.onAnterior}>‹</button>
          <span className="mo-cabecalho__mes-curto" aria-hidden="true">{mesCurto(navegacaoMes.rotulo)}</span>
          <button type="button" className="mo-cabecalho__seta" aria-label="Próximo mês" onClick={navegacaoMes.onProximo}>›</button>
        </div>
      ) : null}
    </header>
  );
}
