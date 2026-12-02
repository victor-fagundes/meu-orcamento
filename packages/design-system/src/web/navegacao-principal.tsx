'use client'
import type { NavegacaoPrincipalProps } from '../base/contratos.ts';
import { iconPaths } from '../core/icons-paths.ts';
import { Marca } from './marca.tsx';

/** Barra lateral de 240 px no desktop, só com texto (063, R16); a barra inferior do celular mantém o ícone. Ajustes continua ativa nas subtelas (MODULOS.md, módulo 15). A ação fica entre a marca e as abas, só na lateral (067, R1). */
export function NavegacaoPrincipal({ abas, ativa, onNavegar, acao }: NavegacaoPrincipalProps) {
  return (
    <nav aria-label="Principal" className="mo-nav">
      <div className="mo-nav__marca">
        <Marca />
        Meu Orçamento
      </div>
      {acao ? (
        <button id={acao.id} type="button" className="mo-botao mo-botao--primario mo-nav__acao" aria-label={acao.nomeAcessivel} onClick={acao.onPress}>
          {acao.rotulo}
        </button>
      ) : null}
      {abas.map((aba) => (
        <button
          key={aba.id}
          type="button"
          className="mo-nav__item"
          aria-current={aba.id === ativa ? 'page' : undefined}
          onClick={() => onNavegar(aba.id)}
        >
          <svg className="mo-nav__icone" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d={iconPaths[aba.icone]} />
          </svg>
          <span>{aba.rotulo}</span>
        </button>
      ))}
    </nav>
  );
}
