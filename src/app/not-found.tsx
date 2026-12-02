import { PaginaAviso } from "@meu-orcamento/design-system";

/** Endereço que não existe ou recurso de outra conta (065, CA7; web-404). Sem sessão, /app leva ao login. */
export default function NaoEncontrado() {
  return (
    <PaginaAviso
      codigo="404"
      titulo="Não encontramos este item"
      texto="Ele pode ter sido removido ou não pertence à sua conta. Nada foi alterado."
      acao={
        <a className="mo-botao mo-botao--primario" href="/app/orcamento">
          Voltar ao Orçamento
        </a>
      }
    />
  );
}
