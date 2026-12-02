// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Avatar } from '../../src/web/avatar.tsx';
import { BotaoIcone } from '../../src/web/botao-icone.tsx';
import { CampoBusca } from '../../src/web/campo-busca.tsx';
import { CampoData } from '../../src/web/campo-data.tsx';
import type { AcaoMenu } from '../../src/base/contratos.ts';
import { MenuAcoes } from '../../src/web/menu-acoes.tsx';
import { ShellApp } from '../../src/web/shell-app.tsx';
import { Switch } from '../../src/web/switch.tsx';
import { Tabela } from '../../src/web/tabela.tsx';

afterEach(() => cleanup());

const colunas = [
  { id: 'nome', rotulo: 'Nome', tipo: 'texto' as const },
  { id: 'valor', rotulo: 'Valor', tipo: 'numero' as const },
];

describe('Switch', () => {
  it('expõe aria-checked e alterna', () => {
    const onMudar = vi.fn();
    render(<Switch id="alertas" rotulo="Alertas" marcado={false} onMudar={onMudar} />);
    const controle = screen.getByRole('switch', { name: 'Alertas' });
    expect(controle).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(controle);
    expect(onMudar).toHaveBeenCalledWith(true);
  });

  it('desabilitado não alterna', () => {
    const onMudar = vi.fn();
    render(<Switch id="alertas" rotulo="Alertas" marcado={false} onMudar={onMudar} desabilitado />);
    fireEvent.click(screen.getByRole('switch', { name: 'Alertas' }));
    expect(onMudar).not.toHaveBeenCalled();
  });
});

describe('MenuAcoes', () => {
  it('abre, fecha com Esc e só confirma a ação destrutiva', () => {
    const excluir = vi.fn();
    const editar = vi.fn();
    render(
      <MenuAcoes
        rotulo="Ações"
        acoes={[
          { id: 'editar', rotulo: 'Editar', onEscolher: editar },
          { id: 'arquivar', rotulo: 'Arquivar Mercado', destrutivo: true, pergunta: 'Arquivar Mercado?', consequencia: 'Ele sai do Orçamento.', textoConfirmar: 'Arquivar', onEscolher: excluir },
        ]}
      />,
    );
    expect(screen.queryByRole('menuitem', { name: 'Arquivar Mercado' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Ações' }));
    const item = screen.getByRole('menuitem', { name: 'Arquivar Mercado' });
    expect(item.closest('.mo-menu-acoes__lista')).not.toBeNull();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('menu')).toBeNull();
    expect(screen.getByRole('button', { name: 'Ações' })).toHaveFocus();

    fireEvent.click(screen.getByRole('button', { name: 'Ações' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Editar' }));
    expect(editar).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Ações' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Arquivar Mercado' }));
    expect(excluir).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(excluir).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Ações' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Arquivar Mercado' }));
    fireEvent.click(screen.getByRole('button', { name: 'Arquivar' }));
    expect(excluir).toHaveBeenCalledTimes(1);
  });
});

describe('CampoData', () => {
  it('liga o erro ao campo', () => {
    render(<CampoData id="vencimento" rotulo="Vencimento" valor="" onMudar={() => undefined} erro="Data inválida" />);
    const campo = screen.getByLabelText('Vencimento');
    expect(campo).toHaveAttribute('type', 'date');
    expect(campo).toHaveAttribute('lang', 'pt-BR');
    expect(campo).toHaveAttribute('aria-invalid', 'true');
    expect(campo).toHaveAttribute('aria-describedby', 'vencimento-erro');
    expect(document.getElementById('vencimento-erro')).toHaveTextContent('Data inválida');
  });
});

describe('Tabela', () => {
  it('exige caption e marca a linha selecionada', () => {
    render(
      <Tabela
        caption="Gastos"
        colunas={colunas}
        linhas={[{ id: '1', celulas: { nome: 'Café', valor: 'R$ 10,00' } }]}
        selecionadaId="1"
        onSelecionar={() => undefined}
      />,
    );
    expect(screen.getByRole('table', { name: 'Gastos' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Valor' })).toHaveAttribute('scope', 'col');
    expect(screen.getByRole('row', { selected: true })).toBeInTheDocument();
    expect(screen.getByText('R$ 10,00').closest('td')).toHaveClass('mo-tabela__numero');
  });

  const colunasLanc = [
    { id: 'data', rotulo: 'Data', tipo: 'texto' as const, largura: 'var(--tabela-data-largura)' },
    { id: 'nome', rotulo: 'Descrição', tipo: 'texto' as const, largura: '1.4fr', destaque: true },
    { id: 'valor', rotulo: 'Valor', tipo: 'numero' as const, largura: 'var(--tabela-valor-largura)' },
  ];
  const linhasLanc = [
    { id: 'a', celulas: { data: '12/11/2026', nome: 'Geladeira', valor: 'R$ 1.000,00' }, nomeAcao: 'Editar Geladeira', marca: { texto: '1/3', leitor: 'parcela 1 de 3' } },
    { id: 'b', celulas: { data: '13/11/2026', nome: 'Uber', valor: 'R$ 32,50' }, nomeAcao: 'Editar Uber' },
  ];

  it('mostra "Editar" visível como única parada de Tab da linha (066, R3)', () => {
    const onSelecionar = vi.fn();
    render(<Tabela caption="Lançamentos" colunas={colunasLanc} linhas={linhasLanc} onSelecionar={onSelecionar} idPrefixo="lancamento-" />);
    const editar = screen.getByRole('button', { name: 'Editar Geladeira' });
    expect(editar).toHaveTextContent('Editar');
    expect(editar).toHaveAttribute('id', 'lancamento-a');
    const linha = editar.closest('tr');
    expect(linha).not.toHaveAttribute('tabindex');
    expect(document.querySelectorAll('[tabindex="0"]')).toHaveLength(0);
    expect(screen.getAllByRole('button')).toHaveLength(2);
    fireEvent.click(editar);
    expect(onSelecionar).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByText('12/11/2026'));
    expect(onSelecionar).toHaveBeenCalledTimes(2);
    expect(onSelecionar).toHaveBeenLastCalledWith('a');
  });

  it('põe o destaque em negrito, a marca com texto do leitor e a grade das colunas (066, R1)', () => {
    render(<Tabela caption="Lançamentos" colunas={colunasLanc} linhas={linhasLanc} onSelecionar={() => undefined} />);
    expect(screen.getByText('Geladeira')).toHaveClass('mo-tabela__destaque');
    const marcas = screen.getAllByText('1/3');
    expect(marcas.length).toBeGreaterThan(0);
    expect(marcas[0]).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getAllByText('parcela 1 de 3')[0]).toHaveClass('mo-sr');
    const tabela = screen.getByRole('table', { name: 'Lançamentos' });
    expect(tabela.getAttribute('style')).toContain('--tabela-grade: var(--tabela-data-largura) 1.4fr var(--tabela-valor-largura)');
  });

  it('sem onSelecionar, não há botão de ação', () => {
    render(<Tabela caption="Só leitura" colunas={colunasLanc} linhas={linhasLanc} />);
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });
});

describe('CampoBusca', () => {
  it('é busca, limpa e aponta o resultado', () => {
    const onMudar = vi.fn();
    render(<CampoBusca id="q" rotulo="Busca" valor="café" onMudar={onMudar} controlesId="lista" />);
    const campo = screen.getByLabelText('Busca');
    expect(campo).toHaveAttribute('type', 'search');
    expect(campo).toHaveAttribute('aria-controls', 'lista');
    fireEvent.click(screen.getByRole('button', { name: 'Limpar' }));
    expect(onMudar).toHaveBeenCalledWith('');
  });
});

describe('BotaoIcone', () => {
  it('só tem o nome acessível', () => {
    const onPress = vi.fn();
    render(<BotaoIcone nome="edit" rotulo="Editar" onPress={onPress} />);
    fireEvent.click(screen.getByRole('button', { name: 'Editar' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('Avatar', () => {
  it('esconde o círculo quando o nome está ao lado', () => {
    const { container } = render(<Avatar iniciais="MO" nome="Maria" comNome />);
    expect(container.querySelector('.mo-avatar__iniciais')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('Maria')).toBeInTheDocument();
  });
});

describe('ShellApp', () => {
  it('mostra a aba recebida como ativa', () => {
    render(
      <ShellApp
        abas={[{ id: 'ajustes', rotulo: 'Ajustes', icone: 'settings' }]}
        ativa="ajustes"
        onNavegar={() => undefined}
        cabecalho={<h1>Cabeçalho</h1>}
      >
        conteúdo
      </ShellApp>,
    );
    expect(screen.getByRole('navigation', { name: 'Principal' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ajustes' })).toHaveAttribute('aria-current', 'page');
  });
  it('quebra o cabeçalho só quando pedido (053, R5)', () => {
    const props = { abas: [], ativa: '', onNavegar: () => undefined, cabecalho: 'Título', children: null };
    const { container, rerender } = render(<ShellApp {...props} />);
    const cabecalho = () => container.querySelector('.mo-shell__cabecalho');
    expect(cabecalho()?.className).toBe('mo-shell__cabecalho');
    rerender(<ShellApp {...props} quebraCabecalho />);
    expect(cabecalho()).toHaveClass('mo-shell__cabecalho--quebra');
  });
});

describe('062 CA15: MenuAcoes', () => {
  const abrir = () => {
    const arquivar = vi.fn();
    render(
      <MenuAcoes
        rotulo="Ações"
        acoes={[
          { id: 'editar', rotulo: 'Editar', onEscolher: () => undefined },
          { id: 'arquivar', rotulo: 'Arquivar Mercado', destrutivo: true, pergunta: 'Arquivar Mercado?', consequencia: 'Ele sai do Orçamento.', textoConfirmar: 'Arquivar', onEscolher: arquivar },
        ]}
      />,
    );
    const gatilho = screen.getByRole('button', { name: 'Ações' });
    gatilho.focus();
    fireEvent.click(gatilho);
    const item = screen.getByRole('menuitem', { name: 'Arquivar Mercado' });
    item.focus();
    return { arquivar, gatilho, item };
  };

  it('mostra pergunta, consequência e botão, e a ação na cor de erro', () => {
    const { item } = abrir();
    expect(item).toHaveClass('mo-menu-acoes__destrutiva');
    expect(screen.getByRole('menuitem', { name: 'Editar' })).not.toHaveClass('mo-menu-acoes__destrutiva');
    fireEvent.click(item);
    expect(screen.getByRole('dialog', { name: 'Arquivar Mercado?' })).toHaveTextContent('Ele sai do Orçamento.');
    expect(screen.getByRole('button', { name: 'Arquivar' })).toHaveClass('mo-botao--destrutivo');
  });

  it.each(['Cancelar', 'Esc', 'fora'])('%s não executa e devolve o foco ao menu', (modo) => {
    const { arquivar, gatilho, item } = abrir();
    fireEvent.click(item);
    if (modo === 'Cancelar') fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    if (modo === 'Esc') fireEvent.keyDown(window, { key: 'Escape' });
    if (modo === 'fora') fireEvent.click(document.querySelector('.mo-dialogo-fundo') as Element);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(arquivar).not.toHaveBeenCalled();
    expect(gatilho).toHaveFocus();
  });

  it('confirmar executa uma vez', () => {
    const { arquivar, item } = abrir();
    fireEvent.click(item);
    fireEvent.click(screen.getByRole('button', { name: 'Arquivar' }));
    expect(arquivar).toHaveBeenCalledTimes(1);
  });

  it('destrutiva sem os textos não passa na checagem de tipos', () => {
    // @ts-expect-error faltam pergunta, consequencia e textoConfirmar
    const invalida: AcaoMenu = { id: 'x', rotulo: 'Excluir', destrutivo: true, onEscolher: () => undefined };
    expect(invalida.id).toBe('x');
  });
});
