import type { MarcaProps } from '../base/contratos.ts';

/** Símbolo da marca: carteira na tinta e aba no azul sobre o amarelo, iguais nos dois temas (065, R1). */
export function Marca({ className }: MarcaProps) {
  return (
    <svg className={className ? `mo-marca ${className}` : 'mo-marca'} viewBox="0 0 180 180" aria-hidden="true" focusable="false">
      <rect width="180" height="180" rx="44" className="mo-marca__fundo" />
      <rect x="46" y="46" width="88" height="18" rx="6" className="mo-marca__tinta" />
      <rect x="34" y="60" width="112" height="80" rx="16" className="mo-marca__tinta" />
      <rect x="100" y="86" width="46" height="28" rx="10" className="mo-marca__acao" />
      <circle cx="118" cy="100" r="5" className="mo-marca__fundo" />
    </svg>
  );
}
