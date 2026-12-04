import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildCss } from '../src/core/css.ts';
import { camadas } from '../src/core/tokens.ts';

/** O Windows grava CRLF ao baixar o repositório: a quebra de linha não conta (051, R9). */
const semCRLF = (texto: string) => texto.replace(/\r\n/g, '\n');
const ler = (caminho: string) => semCRLF(readFileSync(new URL(caminho, import.meta.url), 'utf8'));

describe('tokens.css sincronizado com tokens.ts', () => {
  it('o arquivo commitado é exatamente o gerado a partir de tokens.ts', () => {
    expect(ler('../src/core/tokens.css')).toBe(buildCss());
  });
  it('a comparação aceita quebra de linha do Windows e acusa valor diferente', () => {
    expect(semCRLF(buildCss().replace(/\n/g, '\r\n'))).toBe(buildCss());
    expect(semCRLF(buildCss().replace('400px', '401px'))).not.toBe(buildCss());
  });
  it('contém as variáveis de tema escuro e de movimento reduzido', () => {
    const css = buildCss();
    expect(css).toContain(':root[data-theme="dark"]');
    expect(css).toContain('@media (prefers-color-scheme: dark)');
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
    expect(css).toContain('--bottom-bar-height: 76px');
    expect(css).toContain('--content-max-width: 960px');
    expect(css).toContain('--entrada-largura: 400px');
    // 069: painel da entrada, marca, frase e espaçamento da web-entrar e da telas-app/entrar.
    expect(css).toContain('--entrada-painel: 560px');
    expect(css).toContain('--entrada-marca-painel: 40px');
    expect(css).toContain('--entrada-marca-celular: 72px');
    expect(css).toContain('--entrada-nome-celular: 26px');
    expect(css).toContain('--entrada-frase-fonte: 44px');
    expect(css).toContain('--entrada-frase-linha: 48px');
    expect(css).toContain('--type-tracking-entrada: -0.03em');
    expect(css).not.toContain('@font-face');
  });
});

describe('camadas (051, R1)', () => {
  it('sobem na ordem da spec', () => {
    const ordem = [
      camadas.conteudo,
      camadas.navegacao,
      camadas.menu,
      camadas.aviso,
      camadas.fundo,
      camadas.painel,
      camadas.dialogo,
      camadas.pular,
    ];
    expect([...ordem].sort((a, b) => a - b)).toEqual(ordem);
    expect(new Set(ordem).size).toBe(ordem.length);
  });
  it.each(['../src/web/base.css', '../../../src/app/globals.css'])('%s não tem z-index fora dos tokens', (caminho) => {
    const soltos = ler(caminho).match(/z-index:(?!\s*var\(--camada-)[^;]+/g);
    expect(soltos).toBeNull();
  });
});
