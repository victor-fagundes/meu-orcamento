import type { CSSProperties } from 'react';
import type { IconeProps } from '../base/contratos.ts';
import { iconPaths } from '../core/icons-paths.ts';

/** O tamanho pedido vale também no CSS (063, R10). */
export function Icone({ nome, tamanho = 24, rotulo }: IconeProps) {
  const acessivel = rotulo !== undefined && rotulo !== '';
  const estilo = { '--icone-tamanho': `${tamanho}px` } as CSSProperties;
  return (
    <svg
      className="mo-icone"
      viewBox="0 0 24 24"
      width={tamanho}
      height={tamanho}
      style={estilo}
      role={acessivel ? 'img' : undefined}
      aria-label={acessivel ? rotulo : undefined}
      aria-hidden={acessivel ? undefined : true}
      focusable="false"
    >
      <path d={iconPaths[nome]} />
    </svg>
  );
}
