'use client'
import { useEffect, useId, useRef } from 'react';
import type { FormularioContainerProps } from '../base/contratos.ts';
import { focaveis, useSobreposto } from './foco.ts';
import { registrarPasso } from './historico.ts';

/** O teclado do celular encolhe a área visível: a folha acompanha, e o rodapé não fica atrás dele (051, R2). */
function useAreaVisivel(aberto: boolean) {
  const fundo = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const visivel = window.visualViewport;
    if (!aberto || !visivel) return undefined;
    const medir = () => {
      fundo.current?.style.setProperty('--area-visivel-altura', `${visivel.height}px`);
      fundo.current?.style.setProperty('--area-visivel-topo', `${visivel.offsetTop}px`);
    };
    medir();
    visivel.addEventListener('resize', medir);
    visivel.addEventListener('scroll', medir);
    return () => {
      visivel.removeEventListener('resize', medir);
      visivel.removeEventListener('scroll', medir);
    };
  }, [aberto]);
  return fundo;
}

/** Painel lateral de 460 px a partir de 720 px; folha de baixo abaixo disso (051, R2). */
export function FormularioContainer({ aberto, titulo, children, textoCancelar = 'Cancelar', textoSalvar, salvarDesabilitado = false, onCancelar, onSalvar, pergunta, apoio }: FormularioContainerProps) {
  const painel = useRef<HTMLElement | null>(null);
  const areaPergunta = useRef<HTMLDivElement | null>(null);
  const botaoSalvar = useRef<HTMLButtonElement | null>(null);
  const fundo = useAreaVisivel(aberto);
  const idDescricao = useId();
  const perguntando = aberto && pergunta !== undefined;
  const fechar = pergunta?.onCancelar ?? onCancelar;
  const cancelarPergunta = useRef<(() => void) | undefined>(undefined);
  cancelarPergunta.current = pergunta?.onCancelar;

  useSobreposto(painel, aberto, fechar, 'campo');

  useEffect(() => {
    if (!perguntando) return undefined;
    const area = areaPergunta.current;
    (area ? focaveis(area)[0] : undefined)?.focus();
    const botao = botaoSalvar.current;
    const retirarPasso = registrarPasso(() => cancelarPergunta.current?.());
    return () => {
      retirarPasso();
      if (botao && document.contains(botao)) botao.focus();
    };
  }, [perguntando]);

  if (!aberto) return null;

  return (
    <div ref={fundo} className="mo-formulario-fundo" onClick={fechar}>
      <section
        ref={painel}
        role="dialog"
        aria-modal="true"
        aria-label={pergunta?.titulo ?? titulo}
        aria-describedby={pergunta ? idDescricao : undefined}
        className="mo-formulario"
        tabIndex={-1}
        onClick={(evento) => evento.stopPropagation()}
      >
        <span className="mo-formulario__puxador" aria-hidden="true" />
        {apoio && !pergunta ? (
          <div className="mo-formulario__cabeca">
            <h2 className="mo-dialogo__titulo">{titulo}</h2>
            <p className="mo-formulario__apoio">{apoio}</p>
          </div>
        ) : (
          <h2 className="mo-dialogo__titulo">{pergunta?.titulo ?? titulo}</h2>
        )}
        {pergunta ? (
          <div ref={areaPergunta} className="mo-formulario__corpo">
            <p id={idDescricao} className="mo-dialogo__descricao">{pergunta.descricao}</p>
            {pergunta.children}
            {pergunta.erro ? <p role="alert">{pergunta.erro}</p> : null}
          </div>
        ) : null}
        <div className="mo-formulario__corpo" hidden={perguntando}>{children}</div>
        <div className="mo-formulario__acoes">
          <button type="button" className="mo-botao mo-botao--texto" onClick={fechar}>{pergunta ? 'Cancelar' : textoCancelar}</button>
          <button
            ref={botaoSalvar}
            type="button"
            className="mo-botao mo-botao--primario"
            onClick={pergunta ? pergunta.onConfirmar : onSalvar}
            disabled={pergunta ? (pergunta.confirmarDesabilitado ?? false) : salvarDesabilitado}
          >
            {pergunta ? pergunta.textoConfirmar : textoSalvar}
          </button>
        </div>
      </section>
    </div>
  );
}
