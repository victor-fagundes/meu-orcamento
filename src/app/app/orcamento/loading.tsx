import { Skeleton } from "@meu-orcamento/design-system";

export default function OrcamentoLoading() {
  return (
    <div>
      <Skeleton altura={40} largura="60%" forma="linha" />
      <Skeleton altura={96} forma="cartao" />
      <Skeleton altura={72} forma="cartao" />
    </div>
  );
}
