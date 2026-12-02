'use client'
import type { BotaoProps } from '../base/contratos.ts';

/** Carregando: mantém o texto e a cor, mostra o indicador e ignora o clique (063, R6). */
export function Botao({ variante, children, onPress, disabled = false, loading = false, largura = 'conteudo', acessibilidade }: BotaoProps) {
  const classes = ['mo-botao', `mo-botao--${variante}`, largura === 'total' ? 'mo-botao--largura-total' : ''].filter(Boolean).join(' ');
  return (
    <button
      type="button"
      className={classes}
      onClick={() => {
        if (!loading) onPress();
      }}
      disabled={disabled}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      aria-label={acessibilidade}
    >
      {loading ? <span className="mo-botao__indicador" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}
