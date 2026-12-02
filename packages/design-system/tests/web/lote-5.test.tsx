// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CampoArquivo } from '../../src/web/campo-arquivo.tsx';
import { Marca } from '../../src/web/marca.tsx';

/** 065: marca e acessibilidade. */
afterEach(() => cleanup());

const raizApp = path.join(import.meta.dirname, '../../../..');
const ler = (arquivo: string): string => readFileSync(arquivo, 'utf8');
const css = ler(path.join(import.meta.dirname, '../../src/web/base.css'));

function arquivosTsx(pasta: string): string[] {
  return readdirSync(pasta).flatMap((nome) => {
    const caminho = path.join(pasta, nome);
    if (statSync(caminho).isDirectory()) return arquivosTsx(caminho);
    return nome.endsWith('.tsx') ? [caminho] : [];
  });
}

describe('065 · R1: componente Marca', () => {
  it('desenha o símbolo com as três cores da marca, por token', () => {
    const { container } = render(<Marca />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelectorAll('.mo-marca__fundo')).toHaveLength(2);
    expect(container.querySelectorAll('.mo-marca__tinta')).toHaveLength(2);
    expect(container.querySelectorAll('.mo-marca__acao')).toHaveLength(1);
    expect(css).toMatch(/\.mo-marca__fundo\s*\{[^}]*fill:\s*var\(--md-brand-yellow\)/);
    expect(css).toMatch(/\.mo-marca__tinta\s*\{[^}]*fill:\s*var\(--md-brand-ink\)/);
    expect(css).toMatch(/\.mo-marca__acao\s*\{[^}]*fill:\s*var\(--md-brand-blue\)/);
  });

  it('CA2: entrada e barra lateral usam Marca, sem hex da marca em .tsx', () => {
    const entrada = ler(path.join(raizApp, 'src/components/entrada-moldura.tsx'));
    const nav = ler(path.join(raizApp, 'packages/design-system/src/web/navegacao-principal.tsx'));
    expect(entrada).toMatch(/<Marca\b/);
    expect(nav).toMatch(/<Marca\b/);
    const arquivos = [
      ...arquivosTsx(path.join(raizApp, 'src')),
      ...arquivosTsx(path.join(raizApp, 'packages/design-system/src/web')),
    ];
    const comHex = arquivos.filter((a) => /#(191c20|0058be|ffe600)\b/i.test(ler(a)));
    expect(comHex).toEqual([]);
  });
});

describe('065 · CA3: CampoArquivo', () => {
  it('tem rótulo, nome do arquivo e entrega o arquivo escolhido', () => {
    const onArquivo = vi.fn();
    const { container } = render(<CampoArquivo rotulo="Escolher arquivo" aceita=".pdf" onArquivo={onArquivo} />);
    const entrada = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(entrada).toHaveAttribute('accept', '.pdf');
    expect(screen.getByText('Nenhum arquivo selecionado')).toBeInTheDocument();
    const arquivo = new File(['x'], 'fatura.pdf', { type: 'application/pdf' });
    fireEvent.change(entrada, { target: { files: [arquivo] } });
    expect(onArquivo).toHaveBeenCalledWith(arquivo);
    expect(screen.getByText('fatura.pdf')).toBeInTheDocument();
  });

  it('desabilitado não aceita arquivo', () => {
    const { container } = render(<CampoArquivo rotulo="Escolher" aceita=".pdf" desabilitado onArquivo={() => undefined} />);
    expect(container.querySelector('input[type="file"]')).toBeDisabled();
  });

  it('foco visível e 48 px pelo CSS do DS', () => {
    expect(css).toMatch(/\.mo-arquivo:has\(:focus-visible\)[^{]*\{[^}]*outline:\s*var\(--state-focus-width\)/);
    expect(css).toMatch(/\.mo-arquivo__botao\s*\{[^}]*min-height:\s*var\(--controle-alvo\)/);
  });
});

describe('065 · R4: contorno nos campos', () => {
  it.each(['.mo-campo__entrada', '.mo-select__entrada'])('%s tem contorno pelo token', (seletor) => {
    const bloco = css.slice(css.indexOf(`${seletor} {`));
    expect(bloco.slice(0, bloco.indexOf('}'))).toMatch(/box-shadow:\s*inset 0 0 0 var\(--borda-linha\) var\(--md-campo-contorno\)/);
  });
});
