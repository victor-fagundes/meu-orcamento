import { Marca } from "@meu-orcamento/design-system";

/**
 * Moldura das telas de antes de entrar (069). O formulário vem antes da marca no código: o `h1` é o
 * primeiro título lido e a marca não é título (R5). A posição na tela sai do CSS (R1, R3).
 * - Sem `voltar` (Entrar e Sessão expirada): abaixo de 960 px a marca fica no topo e o título só para o leitor.
 * - Com `voltar` (Criar conta e Esqueci a senha): abaixo de 960 px, barra com ‹ e o título, sem a marca.
 */
export function EntradaMoldura({
  titulo,
  voltar = false,
  aviso,
  children,
}: {
  titulo: string;
  voltar?: boolean;
  aviso?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <main id="conteudo" className={voltar ? "mo-entrada mo-entrada--voltar" : "mo-entrada"}>
      <section className="mo-entrada__formulario" aria-labelledby="titulo-entrada">
        {aviso}
        <div className="mo-entrada__topo">
          {voltar ? (
            <a className="mo-entrada__voltar" href="/login" aria-label="Voltar para Entrar">
              ‹
            </a>
          ) : null}
          <h1 id="titulo-entrada" className={voltar ? "mo-entrada__titulo" : "mo-entrada__titulo mo-entrada__titulo--leitor"}>
            {titulo}
          </h1>
        </div>
        {children}
      </section>
      <div className="mo-entrada__painel">
        <div className="mo-entrada__assinatura">
          <Marca className="mo-entrada__marca" />
          <p className="mo-entrada__nome">Meu Orçamento</p>
        </div>
        <p className="mo-entrada__frase">O que ainda cabe neste mês.</p>
        {voltar ? null : <p className="mo-entrada__apoio">Entre para ver o que ainda cabe no mês.</p>}
      </div>
    </main>
  );
}
