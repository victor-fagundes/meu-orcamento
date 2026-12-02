import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildCss } from '../src/core/css.ts';

const ler = (caminho: string) => readFileSync(new URL(caminho, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

const ARQUIVOS = ['../src/web/base.css', '../../../src/app/globals.css'];

/**
 * Valores que não podem aparecer escritos direto no CSS (064, R9).
 * Fora da varredura: margens dos painéis de importação (estilo inline nos .tsx), no lote 8.
 * Os alvos de toque e a letra da marca entraram na varredura no lote 5 (065, CA6).
 */
const PROIBIDOS: Array<[string, RegExp]> = [
  ['cor fixa', /#[0-9a-fA-F]{3,8}\b|rgba?\(/g],
  ['peso numérico', /font-weight:\s*\d/g],
  ['letter-spacing numérico', /letter-spacing:\s*-?\d/g],
  ['borda de 1 ou 1,5 px', /\b1(\.5)?px\s+solid|inset 0 0 0 1(\.5)?px/g],
  ['largura de componente', /\b(440|420|240)px/g],
  ['FAB, linha de ajuste e trilho', /\b(92|56)px|height:\s*8px/g],
  ['selo', /padding:\s*2px/g],
  ['alvo de toque abaixo de 48 px (065)', /\b(36|40|44)px/g],
  ['tamanho de letra fixo (065)', /font-size:\s*\d+px/g],
];

/** Exceções explícitas: nenhuma até aqui. */
const EXCECOES: string[] = [];

describe('064 · CA1: sem valores visuais escritos direto no CSS', () => {
  for (const arquivo of ARQUIVOS) {
    for (const [nome, padrao] of PROIBIDOS) {
      it(`${arquivo}: ${nome}`, () => {
        const achados = ler(arquivo)
          .split('\n')
          .filter((linha) => !EXCECOES.some((e) => linha.includes(e)))
          .flatMap((linha) => linha.match(padrao) ?? []);
        expect(achados).toEqual([]);
      });
    }
  }
});

describe('064 · CA2: tokens novos no tokens.css gerado', () => {
  const css = buildCss();
  it.each([
    '--radius-cartao: 16px',
    '--type-weight-regular: 400',
    '--type-weight-medium: 500',
    '--type-weight-bold: 700',
    '--type-weight-extrabold: 800',
    '--type-tracking-titulo: -0.02em',
    '--type-tracking-display: -0.04em',
    '--type-tracking-sobretitulo: 0.04em',
    '--borda-linha: 1px',
    '--borda-contorno: 1.5px',
    '--dialogo-largura: 440px',
    '--filtro-largura: 240px',
    '--texto-vazio-largura: 420px',
    '--controle-fab-altura: 56px',
    '--controle-linha-ajuste-altura: 56px',
    '--controle-medidor-altura: 8px',
    '--controle-selo-padding: 2px',
    '--md-info-bg: #D7E3FF',
    '--md-info-text: #001B3F',
    '--md-scrim: rgba(25, 28, 32, 0.32)',
    '--md-brand-ink: #191C20',
    '--md-brand-blue: #0058BE',
    '--md-campo-contorno: #898C94',
    '--controle-alvo: 48px',
  ])('%s', (token) => {
    expect(css).toContain(token);
  });

  const escuro = css.slice(css.indexOf(':root[data-theme="dark"]'), css.indexOf('@media (prefers-color-scheme: dark)'));
  const sistema = css.slice(css.indexOf('@media (prefers-color-scheme: dark)'), css.indexOf('@media (prefers-reduced-motion'));
  it.each([
    ['escuro manual', escuro],
    ['escuro pelo sistema', sistema],
  ])('%s: scrim preto 60%%, sem sombra e com contorno flutuante (R3, R4)', (_, bloco) => {
    expect(bloco).toContain('--md-scrim: rgba(0, 0, 0, 0.6)');
    expect(bloco).toContain('--elevation-1: none');
    expect(bloco).toContain('--elevation-2: none');
    expect(bloco).toContain('--elevation-fab: none');
    expect(bloco).toContain('--contorno-flutuante: var(--borda-linha) solid var(--md-line)');
    expect(bloco).toContain('--md-info-bg: #00458F');
    expect(bloco).toContain('--md-campo-contorno: #696B74');
    expect(bloco).toContain('--md-campo-contorno: #696B74');
  });
  it('no claro, sem contorno flutuante', () => {
    expect(css).toContain('--contorno-flutuante: none');
  });
});
