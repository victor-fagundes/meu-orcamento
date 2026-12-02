// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FiltroLista } from '../../src/web/filtro-lista.tsx';
import { FolhaOpcoes } from '../../src/web/folha-opcoes.tsx';

const OPCOES = [
  { valor: '', rotulo: 'Todos os itens' },
  { valor: 'mercado', rotulo: 'Mercado' },
  { valor: 'uber', rotulo: 'Uber e combustível' },
];

function largura(px: number) {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: px });
}

afterEach(() => {
  cleanup();
  largura(1024);
});

describe('FiltroLista (066, R5)', () => {
  it('mostra a opção escolhida com "›" e nome acessível com o filtro', () => {
    render(<FiltroLista id="filtro-item" rotulo="Item" opcoes={OPCOES} valor="mercado" onMudar={() => undefined} />);
    const botao = screen.getByRole('button', { name: 'Item: Mercado' });
    expect(botao).toHaveTextContent(/^Mercado\s*›$/);
    expect(botao).toHaveAttribute('id', 'filtro-item');
    expect(botao).toHaveAttribute('aria-expanded', 'false');
  });

  it('a partir de 720 px abre menu de escolha única, com a escolhida marcada', () => {
    largura(1280);
    const onMudar = vi.fn();
    render(<FiltroLista id="filtro-item" rotulo="Item" opcoes={OPCOES} valor="" onMudar={onMudar} />);
    const botao = screen.getByRole('button', { name: 'Item: Todos os itens' });
    fireEvent.click(botao);
    expect(botao).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('menu', { name: 'Item' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('menuitemradio', { name: 'Todos os itens' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('menuitemradio', { name: 'Todos os itens' })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'ArrowDown' });
    expect(screen.getByRole('menuitemradio', { name: 'Mercado' })).toHaveFocus();
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'Mercado' }));
    expect(onMudar).toHaveBeenCalledWith('mercado');
    expect(screen.queryByRole('menu')).toBeNull();
    expect(botao).toHaveFocus();
  });

  it('Escape fecha o menu e devolve o foco ao botão', () => {
    largura(1280);
    render(<FiltroLista id="filtro-item" rotulo="Item" opcoes={OPCOES} valor="" onMudar={() => undefined} />);
    const botao = screen.getByRole('button', { name: 'Item: Todos os itens' });
    fireEvent.click(botao);
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
    expect(screen.queryByRole('menu')).toBeNull();
    expect(botao).toHaveFocus();
  });

  it('abaixo de 720 px abre a folha de opções, não o menu', async () => {
    largura(390);
    const onMudar = vi.fn();
    render(<FiltroLista id="filtro-item" rotulo="Item" opcoes={OPCOES} valor="mercado" onMudar={onMudar} />);
    fireEvent.click(screen.getByRole('button', { name: 'Item: Mercado' }));
    expect(screen.queryByRole('menu')).toBeNull();
    expect(screen.getByRole('dialog', { name: 'Item' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Uber e combustível' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    await vi.waitFor(() => expect(onMudar).toHaveBeenCalledWith('uber'));
  });
});

describe('FolhaOpcoes (066, R5)', () => {
  it('serve fora de Lançamentos: título, opções de 48 px, escolhida marcada e foco nela', () => {
    render(
      <FolhaOpcoes aberto titulo="Pagamento" opcoes={[{ valor: '', rotulo: 'Todos os pagamentos' }, { valor: 'pix', rotulo: 'Pix' }]} selecionado="pix" onEscolher={() => undefined} onFechar={() => undefined} />,
    );
    const folha = screen.getByRole('dialog', { name: 'Pagamento' });
    expect(folha).toHaveAttribute('aria-modal', 'true');
    const pix = screen.getByRole('button', { name: 'Pix' });
    expect(pix).toHaveAttribute('aria-current', 'true');
    expect(pix).toHaveClass('mo-folha-opcoes__opcao');
    expect(pix).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Todos os pagamentos' })).not.toHaveAttribute('aria-current');
  });

  it('fecha por Fechar, Escape e toque fora', () => {
    const onFechar = vi.fn();
    const { container } = render(
      <FolhaOpcoes aberto titulo="Item" opcoes={OPCOES} selecionado="" onEscolher={() => undefined} onFechar={onFechar} />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));
    fireEvent.keyDown(window, { key: 'Escape' });
    const fundo = container.ownerDocument.querySelector('.mo-folha-opcoes-fundo');
    if (fundo) fireEvent.click(fundo);
    expect(onFechar).toHaveBeenCalledTimes(3);
  });

  it('fechada não desenha', () => {
    render(<FolhaOpcoes aberto={false} titulo="Item" opcoes={OPCOES} selecionado="" onEscolher={() => undefined} onFechar={() => undefined} />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
