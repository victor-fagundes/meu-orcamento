import type { LinhaCamposProps } from '../base/contratos.ts';

/** Dois campos lado a lado, meio a meio. Abaixo de 340 px, cada um volta para a sua linha (045, GAP-046). */
export function LinhaCampos({ children }: LinhaCamposProps) {
  return <div className="mo-linha-campos">{children}</div>;
}
