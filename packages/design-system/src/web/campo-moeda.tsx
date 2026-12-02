'use client'
import { useState } from 'react';
import type { CampoMoedaProps } from '../base/contratos.ts';
import { textoDoCampoMoeda } from '../base/estado.ts';
import { lerBRL } from '../core/formatters.ts';

export function CampoMoeda({ id, rotulo, valor, onMudar, erro, ajuda, desabilitado = false }: CampoMoedaProps) {
  const [texto, setTexto] = useState(() => textoDoCampoMoeda(valor));
  const idErro = `${id}-erro`;
  const idAjuda = `${id}-ajuda`;
  const temErro = erro !== undefined && erro !== '';
  return (
    <div className="mo-campo">
      <label className="mo-campo__rotulo" htmlFor={id}>{rotulo}</label>
      <input
        id={id}
        className="mo-campo__entrada"
        inputMode="decimal"
        value={texto}
        disabled={desabilitado}
        aria-invalid={temErro ? 'true' : undefined}
        aria-describedby={temErro ? idErro : ajuda ? idAjuda : undefined}
        onChange={(evento) => {
          const proximo = evento.target.value;
          setTexto(proximo);
          onMudar(proximo.trim() === '' ? null : lerBRL(proximo));
        }}
        onBlur={() => {
          // Ao sair, mostra o ponto de milhar (063, R7). Texto inválido fica como está.
          const centavos = texto.trim() === '' ? null : lerBRL(texto);
          if (centavos !== null) setTexto(textoDoCampoMoeda(centavos));
        }}
      />
      {temErro ? <span id={idErro} className="mo-campo__erro" role="alert">{erro}</span> : null}
      {!temErro && ajuda ? <span id={idAjuda} className="mo-campo__ajuda">{ajuda}</span> : null}
    </div>
  );
}
