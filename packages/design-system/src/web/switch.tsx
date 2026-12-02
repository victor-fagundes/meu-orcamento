'use client'
import type { SwitchProps } from '../base/contratos.ts';

/** Interruptor com trilho e bolinha: o estado aparece pela posição, não só pela cor (063, R5). */
export function Switch({ id, rotulo, marcado, onMudar, desabilitado = false }: SwitchProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      className="mo-switch"
      aria-checked={marcado}
      disabled={desabilitado}
      onClick={() => {
        if (!desabilitado) onMudar(!marcado);
      }}
    >
      <span className="mo-switch__rotulo">{rotulo}</span>
      <span className="mo-switch__trilho" aria-hidden="true">
        <span className="mo-switch__bolinha" />
      </span>
    </button>
  );
}
