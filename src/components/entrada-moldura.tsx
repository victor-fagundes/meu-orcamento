import { Marca } from "@meu-orcamento/design-system";

export function EntradaMoldura({ children }: { children: React.ReactNode }) {
  return (
    <main id="conteudo" className="mo-entrada">
      <div className="mo-entrada__marca-bloco">
        <Marca className="mo-entrada__marca" />
        <p className="mo-entrada__nome">Meu Orçamento</p>
        <p className="mo-entrada__frase">O que ainda cabe neste mês.</p>
        <p className="mo-entrada__apoio">Entre para ver o que ainda cabe no mês.</p>
      </div>
      <section className="mo-entrada__formulario">{children}</section>
    </main>
  );
}
