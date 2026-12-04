'use client'
import type { ShellAppProps } from '../base/contratos.ts';
import { AcaoNavegacaoBotao } from './acao-navegacao.tsx';
import { NavegacaoPrincipal } from './navegacao-principal.tsx';

/** Abaixo de 720 px a navegação é a barra inferior, com o flutuante quando a tela o pede (067, R2). A partir de 720 px, a lateral, com a ação no topo (R1). `ativa` é o id recebido. */
export function ShellApp({ abas, ativa, onNavegar, cabecalho, quebraCabecalho = false, acaoPrincipal, flutuante, children }: ShellAppProps) {
  return (
    <div className={flutuante ? 'mo-shell mo-shell--com-flutuante' : 'mo-shell'}>
      <div className="mo-shell__nav">
        <NavegacaoPrincipal abas={abas} ativa={ativa} onNavegar={onNavegar} acao={acaoPrincipal} />
      </div>
      <div className="mo-shell__coluna">
        <header className={quebraCabecalho ? 'mo-shell__cabecalho mo-shell__cabecalho--quebra' : 'mo-shell__cabecalho'}>{cabecalho}</header>
        <div className="mo-shell__conteudo">{children}</div>
      </div>
      {flutuante ? <AcaoNavegacaoBotao acao={flutuante} className="mo-fab" modo="folha" /> : null}
    </div>
  );
}
