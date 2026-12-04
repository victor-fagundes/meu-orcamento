// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AcaoNavegacao } from '../../src/base/contratos.ts';
import { AcaoNavegacaoBotao } from '../../src/web/acao-navegacao.tsx';

afterEach(cleanup);

function novo(onEscolher: (valor: string) => void): AcaoNavegacao {
  return {
    id: 'registrar-lateral',
    rotulo: '+ Novo',
    nomeAcessivel: 'Novo, abre opções',
    onPress: () => undefined,
    tituloOpcoes: 'Novo',
    opcoes: [
      { valor: 'lancamento', rotulo: 'Lançamento' },
      { valor: 'tela', rotulo: 'Item em Variáveis' },
    ],
    onEscolher,
  };
}

describe('AcaoNavegacaoBotao (070)', () => {
  it('sem opções faz a ação direto (R1)', () => {
    const onPress = vi.fn();
    render(
      <AcaoNavegacaoBotao
        acao={{ id: 'x', rotulo: '+ Registrar', nomeAcessivel: 'Registrar lançamento', onPress }}
        className="mo-fab"
        modo="folha"
      />,
    );
    const botao = screen.getByRole('button', { name: 'Registrar lançamento' });
    expect(botao).not.toHaveAttribute('aria-haspopup');
    fireEvent.click(botao);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('com opções, abre o menu com Lançamento primeiro e escolhe pelas setas (R2, R3; CA2, CA5)', async () => {
    const onEscolher = vi.fn();
    render(<AcaoNavegacaoBotao acao={novo(onEscolher)} className="mo-nav__acao" modo="menu" />);
    const botao = screen.getByRole('button', { name: 'Novo, abre opções' });
    expect(botao).toHaveAttribute('aria-haspopup', 'menu');
    fireEvent.click(botao);
    expect(botao).toHaveAttribute('aria-expanded', 'true');
    const itens = screen.getAllByRole('menuitem');
    expect(itens.map((item) => item.textContent)).toEqual(['Lançamento', 'Item em Variáveis']);
    expect(itens[0]).toHaveFocus();
    fireEvent.keyDown(screen.getByRole('menu', { name: 'Novo' }), { key: 'ArrowDown' });
    expect(itens[1]).toHaveFocus();
    fireEvent.click(itens[1]);
    expect(screen.queryByRole('menu')).toBeNull();
    await waitFor(() => expect(onEscolher).toHaveBeenCalledWith('tela'));
  });

  it('Esc fecha o menu sem escolher e o foco volta ao botão (CA5)', () => {
    const onEscolher = vi.fn();
    render(<AcaoNavegacaoBotao acao={novo(onEscolher)} className="mo-nav__acao" modo="menu" />);
    const botao = screen.getByRole('button', { name: 'Novo, abre opções' });
    fireEvent.click(botao);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('menu')).toBeNull();
    expect(botao).toHaveFocus();
    expect(onEscolher).not.toHaveBeenCalled();
  });

  it('no flutuante abre a folha de opções com título "Novo" (CA4)', async () => {
    const onEscolher = vi.fn();
    render(<AcaoNavegacaoBotao acao={novo(onEscolher)} className="mo-fab" modo="folha" />);
    const botao = screen.getByRole('button', { name: 'Novo, abre opções' });
    expect(botao).toHaveAttribute('aria-haspopup', 'dialog');
    fireEvent.click(botao);
    expect(screen.getByRole('dialog', { name: 'Novo' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Lançamento' }));
    await waitFor(() => expect(onEscolher).toHaveBeenCalledWith('lancamento'));
  });
});
