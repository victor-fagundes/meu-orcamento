'use client'
import { useState } from 'react';
import type { CampoArquivoProps } from '../base/contratos.ts';

/**
 * Campo de arquivo do DS (065, CA3). O input fica sobre o botão, transparente: recebe o foco,
 * o clique e o teclado do navegador. O anel de foco aparece no botão.
 */
export function CampoArquivo({ rotulo, aceita, desabilitado = false, onArquivo }: CampoArquivoProps) {
  const [nome, setNome] = useState<string | null>(null);
  return (
    <label className="mo-arquivo">
      <span className="mo-arquivo__botao">
        {rotulo}
        <input
          className="mo-arquivo__entrada"
          type="file"
          accept={aceita}
          disabled={desabilitado}
          onChange={(evento) => {
            const arquivo = evento.target.files?.[0];
            setNome(arquivo?.name ?? null);
            if (arquivo) onArquivo(arquivo);
            evento.target.value = '';
          }}
        />
      </span>
      <span className="mo-arquivo__nome">{nome ?? 'Nenhum arquivo selecionado'}</span>
    </label>
  );
}
