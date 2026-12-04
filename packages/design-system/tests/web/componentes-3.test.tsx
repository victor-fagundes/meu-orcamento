// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FormularioContainer } from '../../src/web/formulario-container.tsx';
import { NavegacaoPrincipal } from '../../src/web/navegacao-principal.tsx';
import { ShellApp } from '../../src/web/shell-app.tsx';
import { Select } from '../../src/web/select.tsx';
import { ThemeProvider, useTema } from '../../src/web/tema.tsx';

afterEach(() => cleanup());

const grupos = [
  { rotulo: 'Receitas', opcoes: [{ valor: 'salario', rotulo: 'Salário' }] },
  { rotulo: 'Despesas fixas', opcoes: [{ valor: 'aluguel', rotulo: 'Aluguel' }] },
];

describe('Select (web)', () => {
  it('agrupa opções em optgroup com o rótulo do tipo', () => {
    render(<Select id="item" rotulo="Item" valor={null} grupos={grupos} onMudar={() => undefined} />);
    const select = screen.getByLabelText('Item');
    const grupo = select.querySelector('optgroup[label="Despesas fixas"]');
    expect(grupo).not.toBeNull();
    expect(grupo?.querySelector('option')?.textContent).toBe('Aluguel');
  });
  it('entrega a escolha e marca erro com aria-invalid', () => {
    const onMudar = vi.fn();
    render(<Select id="item" rotulo="Item" valor="aluguel" grupos={grupos} onMudar={onMudar} erro="Escolha um item." />);
    const select = screen.getByLabelText('Item');
    expect(select).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert').textContent).toBe('Escolha um item.');
    fireEvent.change(select, { target: { value: 'salario' } });
    expect(onMudar).toHaveBeenCalledWith('salario');
  });
});

describe('FormularioContainer (web)', () => {
  it('não renderiza fechado', () => {
    render(<FormularioContainer aberto={false} titulo="Novo item" textoSalvar="Salvar" onCancelar={() => undefined} onSalvar={() => undefined}>x</FormularioContainer>);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
  it('é um painel modal nomeado, com Esc para fechar', () => {
    const onCancelar = vi.fn();
    render(<FormularioContainer aberto titulo="Novo item" textoSalvar="Salvar" onCancelar={onCancelar} onSalvar={() => undefined}><p>campos</p></FormularioContainer>);
    expect(screen.getByRole('dialog', { name: 'Novo item' })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onCancelar).toHaveBeenCalledTimes(1);
  });
  it('salvar desabilitado não dispara onSalvar', () => {
    const onSalvar = vi.fn();
    render(<FormularioContainer aberto titulo="Novo item" textoSalvar="Salvar" salvarDesabilitado onCancelar={() => undefined} onSalvar={onSalvar}>x</FormularioContainer>);
    const salvar = screen.getByRole('button', { name: 'Salvar' });
    expect(salvar).toBeDisabled();
    fireEvent.click(salvar);
    expect(onSalvar).not.toHaveBeenCalled();
  });

  describe('pergunta dentro do formulário (051, R3)', () => {
    const montar = (extra: { confirmarDesabilitado?: boolean; erro?: string } = {}) => {
      const acoes = { form: vi.fn(), salvar: vi.fn(), cancelar: vi.fn(), confirmar: vi.fn() };
      render(
        <FormularioContainer
          aberto
          titulo="Editar lançamento"
          textoSalvar="Salvar"
          onCancelar={acoes.form}
          onSalvar={acoes.salvar}
          pergunta={{
            titulo: 'Corrigir parcelamento',
            descricao: 'Escolha o alcance da correção.',
            textoConfirmar: 'Salvar',
            confirmarDesabilitado: extra.confirmarDesabilitado,
            erro: extra.erro,
            onCancelar: acoes.cancelar,
            onConfirmar: acoes.confirmar,
            children: <label><input type="radio" name="a" /> Só esta parcela</label>,
          }}
        >
          <input aria-label="Nome" defaultValue="Notebook" />
        </FormularioContainer>,
      );
      return acoes;
    };
    it('toma o lugar dos campos sem desmontá-los', () => {
      montar();
      expect(screen.getByRole('dialog', { name: 'Corrigir parcelamento' })).toHaveTextContent('Escolha o alcance da correção.');
      expect(screen.getByLabelText('Nome')).not.toBeVisible();
      expect(screen.getByLabelText('Nome')).toHaveValue('Notebook');
      expect(screen.getByLabelText('Só esta parcela')).toHaveFocus();
    });
    it('os botões são os da pergunta, e Salvar espera a escolha', () => {
      const acoes = montar({ confirmarDesabilitado: true });
      expect(screen.getAllByRole('button', { name: 'Salvar' })).toHaveLength(1);
      expect(screen.getByRole('button', { name: 'Salvar' })).toBeDisabled();
      fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
      expect(acoes.cancelar).toHaveBeenCalledTimes(1);
      expect(acoes.form).not.toHaveBeenCalled();
    });
    it('Esc e toque fora fecham só a pergunta', () => {
      const acoes = montar();
      fireEvent.keyDown(window, { key: 'Escape' });
      const fundo = screen.getByRole('dialog').parentElement;
      if (fundo) fireEvent.click(fundo);
      expect(acoes.cancelar).toHaveBeenCalledTimes(2);
      expect(acoes.form).not.toHaveBeenCalled();
    });
    it('mostra a falha como alerta', () => {
      montar({ erro: 'Não foi possível salvar.' });
      expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível salvar.');
    });
  });
});

describe('NavegacaoPrincipal (web)', () => {
  const abas = [
    { id: 'resumo', rotulo: 'Resumo', icone: 'dashboard' },
    { id: 'ajustes', rotulo: 'Ajustes', icone: 'settings' },
  ] as const;
  it('marca a aba ativa com aria-current e navega', () => {
    const onNavegar = vi.fn();
    render(<NavegacaoPrincipal abas={abas} ativa="ajustes" onNavegar={onNavegar} />);
    expect(screen.getByRole('button', { name: 'Ajustes' })).toHaveAttribute('aria-current', 'page');
    fireEvent.click(screen.getByRole('button', { name: 'Resumo' }));
    expect(onNavegar).toHaveBeenCalledWith('resumo');
  });

  it('põe a ação principal entre a marca e as abas (067, R1)', () => {
    const onPress = vi.fn();
    render(
      <NavegacaoPrincipal
        abas={abas}
        ativa="resumo"
        onNavegar={() => undefined}
        acao={{ id: 'registrar-lateral', rotulo: '+ Registrar', nomeAcessivel: 'Registrar lançamento', onPress }}
      />,
    );
    const nav = screen.getByRole('navigation', { name: 'Principal' });
    const botao = screen.getByRole('button', { name: 'Registrar lançamento' });
    expect(botao).toHaveTextContent('+ Registrar');
    expect(botao).toHaveClass('mo-nav__acao');
    const filhos = Array.from(nav.children);
    // O botão fica num invólucro que também guarda o menu do "+ Novo" (070, R3).
    expect(filhos.indexOf(botao.parentElement as Element)).toBe(1);
    expect(filhos[0]).toHaveClass('mo-nav__marca');
    fireEvent.click(botao);
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('ShellApp (web, 067)', () => {
  const abas = [{ id: 'resumo', rotulo: 'Resumo', icone: 'dashboard' }] as const;
  it('desenha o flutuante e marca a casca quando ele existe', () => {
    const { container } = render(
      <ShellApp
        abas={abas}
        ativa="resumo"
        onNavegar={() => undefined}
        cabecalho={null}
        flutuante={{ id: 'registrar-flutuante', rotulo: '+ Registrar', nomeAcessivel: 'Registrar lançamento', onPress: () => undefined }}
      >
        <p>conteúdo</p>
      </ShellApp>,
    );
    expect(container.querySelector('.mo-shell')).toHaveClass('mo-shell--com-flutuante');
    expect(screen.getByRole('button', { name: 'Registrar lançamento' })).toHaveClass('mo-fab');
  });

  it('sem flutuante, a casca não reserva espaço', () => {
    const { container } = render(
      <ShellApp abas={abas} ativa="resumo" onNavegar={() => undefined} cabecalho={null}>
        <p>conteúdo</p>
      </ShellApp>,
    );
    expect(container.querySelector('.mo-shell')).not.toHaveClass('mo-shell--com-flutuante');
    expect(container.querySelector('.mo-fab')).toBeNull();
  });
});

describe('ThemeProvider (web)', () => {
  function Mostra() {
    const { tema, modo, definirModo } = useTema();
    return (
      <div>
        <span data-testid="tema">{tema}</span>
        <span data-testid="modo">{modo}</span>
        <button type="button" onClick={() => definirModo('dark')}>escuro</button>
      </div>
    );
  }
  it('aplica data-theme no elemento raiz e troca de modo', () => {
    render(<ThemeProvider modoInicial="light"><Mostra /></ThemeProvider>);
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    fireEvent.click(screen.getByRole('button', { name: 'escuro' }));
    expect(screen.getByTestId('tema')).toHaveTextContent('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });
  it('sem escolha anterior permanece claro com o aparelho em escuro', async () => {
    const guardado = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (chave: string) => guardado.get(chave) ?? null,
      setItem: (chave: string, valor: string) => { guardado.set(chave, valor); },
      removeItem: (chave: string) => { guardado.delete(chave); },
    });
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-color-scheme: dark)',
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    render(<ThemeProvider><Mostra /></ThemeProvider>);
    await waitFor(() => {
      expect(screen.getByTestId('modo')).toHaveTextContent('light');
      expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    });
    vi.unstubAllGlobals();
  });
  it('com tema da conta, a conta vence a cópia do navegador e a cópia é atualizada (068, R5)', async () => {
    const guardado = new Map<string, string>([['mo-tema', 'dark']]);
    vi.stubGlobal('localStorage', {
      getItem: (chave: string) => guardado.get(chave) ?? null,
      setItem: (chave: string, valor: string) => { guardado.set(chave, valor); },
      removeItem: (chave: string) => { guardado.delete(chave); },
    });
    render(<ThemeProvider modoConta="light"><Mostra /></ThemeProvider>);
    await waitFor(() => {
      expect(screen.getByTestId('modo')).toHaveTextContent('light');
      expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    });
    expect(guardado.get('mo-tema')).toBe('light');
    fireEvent.click(screen.getByRole('button', { name: 'escuro' }));
    expect(guardado.get('mo-tema')).toBe('dark');
    vi.unstubAllGlobals();
  });
  it('useTema fora do provider lança erro', () => {
    const erro = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<Mostra />)).toThrow('useTema precisa estar dentro de ThemeProvider');
    erro.mockRestore();
  });
});
