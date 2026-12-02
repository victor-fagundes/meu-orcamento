import type { CartaoProps } from '../base/contratos.ts';

/** Cartão genérico: fundo de cartão, raio 16, sombra 1 (063, R2). */
export function Cartao({ titulo, children, rotulo }: CartaoProps) {
  return (
    <section className="mo-cartao" aria-label={titulo ? undefined : rotulo}>
      {titulo ? <h2 className="mo-cartao__titulo">{titulo}</h2> : null}
      {children}
    </section>
  );
}
