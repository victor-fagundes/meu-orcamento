import type { PaginaAvisoProps } from '../base/contratos.ts';
import { Marca } from './marca.tsx';

/** Página inteira de aviso, centralizada: 404 e erro geral (065, web-404). Tem a região principal da página. */
export function PaginaAviso({ codigo, titulo, texto, acao }: PaginaAvisoProps) {
  return (
    <main id="conteudo" className="mo-pagina-aviso">
      <div className="mo-pagina-aviso__bloco">
        <Marca className="mo-pagina-aviso__marca" />
        {codigo ? <p className="mo-pagina-aviso__codigo">{codigo}</p> : null}
        <h1 className="mo-pagina-aviso__titulo">{titulo}</h1>
        <p className="mo-pagina-aviso__texto">{texto}</p>
        <div className="mo-pagina-aviso__acao">{acao}</div>
      </div>
    </main>
  );
}
