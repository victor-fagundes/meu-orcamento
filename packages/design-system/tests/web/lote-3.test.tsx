// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { textoDoCampoMoeda } from '../../src/base/estado.ts';
import { Botao } from '../../src/web/botao.tsx';
import { CampoBusca } from '../../src/web/campo-busca.tsx';
import { CampoMoeda } from '../../src/web/campo-moeda.tsx';
import { ChipFiltro } from '../../src/web/chip-filtro.tsx';
import { Icone } from '../../src/web/icone.tsx';
import { OpcaoUnica } from '../../src/web/opcao-unica.tsx';
import { SeletorSegmentado } from '../../src/web/seletor-segmentado.tsx';
import { Switch } from '../../src/web/switch.tsx';

/** 063, PR 1: controles do design system. */
afterEach(() => cleanup());

const css = readFileSync(path.join(import.meta.dirname, '../../src/web/base.css'), 'utf8');
const regra = (seletor: string): string => {
  const inicio = css.indexOf(`${seletor} {`);
  if (inicio < 0) return '';
  return css.slice(inicio, css.indexOf('}', inicio));
};

const ALCANCE = [
  { valor: 'one', rotulo: 'Só esta parcela' },
  { valor: 'future', rotulo: 'Esta e as próximas' },
  { valor: 'all', rotulo: 'Todas do parcelamento' },
] as const;

describe('CA1 · OpcaoUnica', () => {
  it('começa sem opção marcada e é um grupo de rádio com o nome do grupo', () => {
    render(<OpcaoUnica nome="alcance" rotuloGrupo="Alcance da exclusão" opcoes={ALCANCE} selecionado={null} onSelecionar={() => undefined} />);
    const grupo = screen.getByRole('radiogroup', { name: 'Alcance da exclusão' });
    const radios = screen.getAllByRole('radio');
    expect(grupo).toBeInTheDocument();
    expect(radios).toHaveLength(3);
    for (const radio of radios) expect(radio).not.toBeChecked();
  });
  it('anuncia "1 de 2" no Corrigir: duas opções no mesmo grupo', () => {
    render(<OpcaoUnica nome="corrigir" rotuloGrupo="Alcance" opcoes={ALCANCE.slice(0, 2)} selecionado={null} onSelecionar={() => undefined} />);
    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(2);
    expect(new Set(radios.map((r) => r.getAttribute('name')))).toEqual(new Set(['corrigir']));
  });
  it('escolher marca a opção e avisa quem usa', () => {
    const onSelecionar = vi.fn();
    const { rerender } = render(<OpcaoUnica nome="a" rotuloGrupo="Alcance" opcoes={ALCANCE} selecionado={null} onSelecionar={onSelecionar} />);
    fireEvent.click(screen.getByText('Esta e as próximas'));
    expect(onSelecionar).toHaveBeenLastCalledWith('future');
    rerender(<OpcaoUnica nome="a" rotuloGrupo="Alcance" opcoes={ALCANCE} selecionado="future" onSelecionar={onSelecionar} />);
    expect(screen.getByLabelText('Esta e as próximas')).toBeChecked();
  });
  it('faixa de 56 px com estilo só de tokens', () => {
    expect(regra('.mo-opcao')).toContain('min-height: var(--controle-opcao-altura)');
  });
});

describe('CA3 · SeletorSegmentado e ChipFiltro', () => {
  const TIPOS = [
    { valor: 'R', rotulo: 'Receitas' },
    { valor: 'F', rotulo: 'Fixas' },
    { valor: 'V', rotulo: 'Variáveis' },
    { valor: 'E', rotulo: 'Anuais' },
  ] as const;
  it('seletor é grupo de rádio, com a escolhida marcada', () => {
    const onSelecionar = vi.fn();
    render(<SeletorSegmentado rotuloGrupo="Tipo" opcoes={TIPOS} selecionado="F" onSelecionar={onSelecionar} />);
    expect(screen.getByRole('radiogroup', { name: 'Tipo' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Fixas' })).toBeChecked();
    fireEvent.click(screen.getByRole('radio', { name: 'Anuais' }));
    expect(onSelecionar).toHaveBeenLastCalledWith('E');
  });
  it('opção pode ter nome para o leitor de tela diferente do texto visível (068, R1)', () => {
    const TEMAS = [
      { valor: 'light', rotulo: 'Claro' },
      { valor: 'system', rotulo: 'Automático', rotuloAcessivel: 'Automático, igual ao aparelho' },
    ] as const;
    render(<SeletorSegmentado rotuloGrupo="Tema" opcoes={TEMAS} selecionado="light" onSelecionar={vi.fn()} />);
    expect(screen.getByRole('radio', { name: 'Automático, igual ao aparelho' })).toBeInTheDocument();
    expect(screen.getByText('Automático')).toBeVisible();
    expect(screen.getByRole('radio', { name: 'Claro' })).toBeChecked();
  });
  it('seletor em colunas iguais, 48 px e raio 12', () => {
    expect(regra('.mo-segmentado')).toContain('grid-auto-columns: minmax(0, 1fr)');
    expect(regra('.mo-segmentado__opcao')).toContain('min-height: var(--controle-altura)');
    expect(regra('.mo-segmentado__opcao')).toContain('border-radius: var(--radius-md)');
  });
  it('chip de filtro funciona como hoje: botões com aria-pressed', () => {
    const onSelecionar = vi.fn();
    render(<ChipFiltro rotuloGrupo="Pagamento" opcoes={TIPOS} selecionado="R" onSelecionar={onSelecionar} />);
    expect(screen.getByRole('button', { name: 'Receitas' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Fixas' }));
    expect(onSelecionar).toHaveBeenLastCalledWith('F');
    expect(regra('.mo-chip-filtro')).toContain('min-height: var(--controle-altura)');
  });
});

describe('CA5 · Switch com trilho e bolinha', () => {
  it('desenha trilho e bolinha e anuncia o estado', () => {
    const { container } = render(<Switch id="p" rotulo="Parcelar" marcado onMudar={() => undefined} />);
    expect(screen.getByRole('switch', { name: 'Parcelar' })).toHaveAttribute('aria-checked', 'true');
    expect(container.querySelector('.mo-switch__trilho .mo-switch__bolinha')).not.toBeNull();
  });
  it('a posição da bolinha muda com o estado, não só a cor', () => {
    expect(css).toMatch(/\.mo-switch\[aria-checked="true"\] \.mo-switch__bolinha \{[^}]*transform: translateX/);
  });
});

describe('CA6 · Botao carregando', () => {
  it('mantém o texto, mostra o indicador e ignora o clique', () => {
    const onPress = vi.fn();
    render(<Botao variante="primario" onPress={onPress} loading>Salvar</Botao>);
    const botao = screen.getByRole('button', { name: 'Salvar' });
    expect(botao).toHaveAttribute('aria-busy', 'true');
    expect(botao.querySelector('.mo-botao__indicador')).not.toBeNull();
    fireEvent.click(botao);
    expect(onPress).not.toHaveBeenCalled();
    expect(botao).not.toBeDisabled();
  });
  it('indicador parado com menos movimento e texto que quebra dentro do botão', () => {
    expect(css).toMatch(/prefers-reduced-motion: reduce\)[^@]*\.mo-botao__indicador \{ animation: none/);
    expect(regra('.mo-botao')).toContain('min-height: var(--controle-altura)');
    expect(regra('.mo-botao')).not.toMatch(/\bheight: 48px/);
  });
});

describe('CA7 · Campos', () => {
  it('moeda com ponto de milhar', () => {
    expect(textoDoCampoMoeda(180000)).toBe('1.800,00');
    expect(textoDoCampoMoeda(12345678)).toBe('123.456,78');
    expect(textoDoCampoMoeda(18640)).toBe('186,40');
  });
  it('ao sair do campo, o texto ganha o ponto; lê com ou sem ponto', () => {
    const onMudar = vi.fn();
    render(<CampoMoeda id="v" rotulo="Valor (R$)" valor={null} onMudar={onMudar} />);
    const campo = screen.getByLabelText('Valor (R$)');
    fireEvent.change(campo, { target: { value: '1800' } });
    expect(onMudar).toHaveBeenLastCalledWith(180000);
    fireEvent.blur(campo);
    expect(campo).toHaveValue('1.800,00');
    fireEvent.change(campo, { target: { value: '1.800,50' } });
    expect(onMudar).toHaveBeenLastCalledWith(180050);
  });
  it('busca: sem "Limpar" quando vazia; limpar devolve o foco ao campo', () => {
    const onMudar = vi.fn();
    const { rerender } = render(<CampoBusca id="q" rotulo="Buscar" valor="" onMudar={onMudar} controlesId="l" />);
    expect(screen.queryByRole('button', { name: 'Limpar' })).toBeNull();
    expect(screen.getByRole('searchbox', { name: 'Buscar' })).toBeInTheDocument();
    rerender(<CampoBusca id="q" rotulo="Buscar" valor="café" onMudar={onMudar} controlesId="l" />);
    fireEvent.click(screen.getByRole('button', { name: 'Limpar' }));
    expect(onMudar).toHaveBeenLastCalledWith('');
    expect(screen.getByRole('searchbox', { name: 'Buscar' })).toHaveFocus();
  });
  it('campos com 48 px e sem o × nativo da busca', () => {
    expect(regra('.mo-campo__entrada')).toContain('height: var(--controle-altura)');
    expect(regra('.mo-select__entrada')).toContain('height: var(--controle-altura)');
    expect(css).toContain('::-webkit-search-cancel-button');
  });
});

describe('CA10 · Icone', () => {
  it('respeita o tamanho 20', () => {
    const { container } = render(<Icone nome="person" tamanho={20} />);
    const svg = container.querySelector('svg');
    expect(svg?.getAttribute('style') ?? '').toContain('--icone-tamanho: 20px');
  });
});
