// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Campo } from '../../src/web/campo.tsx';
import { CampoMoeda } from '../../src/web/campo-moeda.tsx';
import { Checkbox } from '../../src/web/checkbox.tsx';
import { ChipFiltro } from '../../src/web/chip-filtro.tsx';
import { Dialogo } from '../../src/web/dialogo.tsx';
import { Fab } from '../../src/web/fab.tsx';

afterEach(() => cleanup());

describe('CampoMoeda (web)', () => {
  it('emite centavos inteiros a partir do texto digitado', () => {
    const onMudar = vi.fn();
    render(<CampoMoeda id="valor" rotulo="Valor (R$)" valor={null} onMudar={onMudar} />);
    fireEvent.change(screen.getByLabelText('Valor (R$)'), { target: { value: '186,40' } });
    expect(onMudar).toHaveBeenLastCalledWith(18640);
  });
  it('emite null para campo vazio e para texto inválido', () => {
    const onMudar = vi.fn();
    render(<CampoMoeda id="valor" rotulo="Valor (R$)" valor={null} onMudar={onMudar} />);
    const campo = screen.getByLabelText('Valor (R$)');
    fireEvent.change(campo, { target: { value: '12' } });
    expect(onMudar).toHaveBeenLastCalledWith(1200);
    fireEvent.change(campo, { target: { value: '' } });
    expect(onMudar).toHaveBeenLastCalledWith(null);
    fireEvent.change(campo, { target: { value: 'abc' } });
    expect(onMudar).toHaveBeenLastCalledWith(null);
  });
  it('mostra o valor inicial em centavos formatado sem R$', () => {
    render(<CampoMoeda id="valor" rotulo="Valor (R$)" valor={18640} onMudar={() => undefined} />);
    expect(screen.getByLabelText('Valor (R$)')).toHaveValue('186,40');
  });
  it('liga a ajuda ao campo e a troca pelo erro, anunciado como alerta', () => {
    const { rerender } = render(<CampoMoeda id="valor" rotulo="Valor (R$)" valor={null} onMudar={() => undefined} ajuda="Valor total." />);
    expect(screen.getByLabelText('Valor (R$)')).toHaveAccessibleDescription('Valor total.');
    expect(screen.queryByRole('alert')).toBeNull();
    rerender(<CampoMoeda id="valor" rotulo="Valor (R$)" valor={null} onMudar={() => undefined} ajuda="Valor total." erro="Informe um valor." />);
    expect(screen.getByRole('alert')).toHaveTextContent('Informe um valor.');
    expect(screen.getByLabelText('Valor (R$)')).toHaveAccessibleDescription('Informe um valor.');
    expect(screen.queryByText('Valor total.')).toBeNull();
  });
  it('sem ajuda, não acrescenta nada ao campo', () => {
    render(<CampoMoeda id="valor" rotulo="Valor (R$)" valor={null} onMudar={() => undefined} />);
    expect(screen.getByLabelText('Valor (R$)')).not.toHaveAttribute('aria-describedby');
  });
});

describe('Campo (web)', () => {
  it('anuncia a frase de erro como alerta', () => {
    render(<Campo id="parcelas" rotulo="Parcelas" valor="61" onMudar={() => undefined} erro="Parcelas devem ser entre 1 e 60." />);
    expect(screen.getByRole('alert')).toHaveTextContent('Parcelas devem ser entre 1 e 60.');
  });
});

describe('ChipFiltro (web)', () => {
  const opcoes = [
    { valor: 'F', rotulo: 'Fixas' },
    { valor: 'V', rotulo: 'Variáveis' },
  ] as const;
  it('marca o selecionado com aria-pressed e entrega a escolha', () => {
    const onSelecionar = vi.fn();
    render(<ChipFiltro rotuloGrupo="Tipo" opcoes={opcoes} selecionado="F" onSelecionar={onSelecionar} />);
    expect(screen.getByRole('button', { name: 'Fixas' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Variáveis' }));
    expect(onSelecionar).toHaveBeenCalledWith('V');
  });
  it('é um grupo nomeado', () => {
    render(<ChipFiltro rotuloGrupo="Tipo" opcoes={opcoes} selecionado="F" onSelecionar={() => undefined} />);
    expect(screen.getByRole('group', { name: 'Tipo' })).toBeInTheDocument();
  });
});

describe('Checkbox (web)', () => {
  it('alterna o estado marcado', () => {
    const onMudar = vi.fn();
    render(<Checkbox id="prox" rotulo="Aplicar também aos próximos meses" marcado={false} onMudar={onMudar} />);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Aplicar também aos próximos meses' }));
    expect(onMudar).toHaveBeenCalledWith(true);
  });
});

describe('Dialogo (web)', () => {
  it('não renderiza quando fechado', () => {
    render(<Dialogo aberto={false} titulo="Arquivar Lazer?" descricao="d" textoConfirmar="Arquivar" tipoConfirmar="destrutivo" onCancelar={() => undefined} onConfirmar={() => undefined} />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
  it('renderiza como diálogo modal nomeado quando aberto', () => {
    render(<Dialogo aberto titulo="Arquivar Lazer?" descricao="Os lançamentos continuam." textoConfirmar="Arquivar" tipoConfirmar="destrutivo" onCancelar={() => undefined} onConfirmar={() => undefined} />);
    expect(screen.getByRole('dialog', { name: 'Arquivar Lazer?' })).toHaveAttribute('aria-modal', 'true');
  });
  it('Esc chama onCancelar', () => {
    const onCancelar = vi.fn();
    render(<Dialogo aberto titulo="t" descricao="d" textoConfirmar="Ok" tipoConfirmar="primario" onCancelar={onCancelar} onConfirmar={() => undefined} />);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onCancelar).toHaveBeenCalledTimes(1);
  });
  it('confirmar chama onConfirmar e a ação destrutiva usa a classe de erro', () => {
    const onConfirmar = vi.fn();
    render(<Dialogo aberto titulo="t" descricao="d" textoConfirmar="Excluir" tipoConfirmar="destrutivo" onCancelar={() => undefined} onConfirmar={onConfirmar} />);
    const excluir = screen.getByRole('button', { name: 'Excluir' });
    expect(excluir).toHaveClass('mo-botao--destrutivo');
    fireEvent.click(excluir);
    expect(onConfirmar).toHaveBeenCalledTimes(1);
  });
});

describe('Fab (web, 067)', () => {
  it('desenha o botão com o texto visível e o nome acessível próprio', () => {
    const onPress = vi.fn();
    render(<Fab id="registrar-flutuante" rotulo="+ Registrar" nomeAcessivel="Registrar lançamento" onPress={onPress} />);
    const botao = screen.getByRole('button', { name: 'Registrar lançamento' });
    expect(botao).toHaveTextContent('+ Registrar');
    expect(botao).toHaveAttribute('id', 'registrar-flutuante');
    expect(botao).toHaveClass('mo-fab');
    fireEvent.click(botao);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('sem nome acessível, o texto é o nome', () => {
    render(<Fab rotulo="+ Novo item" onPress={() => undefined} />);
    expect(screen.getByRole('button', { name: '+ Novo item' })).toBeInTheDocument();
  });
});
