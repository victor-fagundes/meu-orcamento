import type { FabProps } from '../base/contratos.ts';

/** Botão flutuante do celular (067, R2): só abaixo de 720 px, acima da barra de baixo. O CSS o esconde a partir de 720 px. */
export function Fab({ rotulo, onPress, nomeAcessivel, id }: FabProps) {
  return (
    <button id={id} type="button" className="mo-fab" aria-label={nomeAcessivel} onClick={onPress}>
      {rotulo}
    </button>
  );
}
