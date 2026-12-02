// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BlocoSaldo } from '../../src/web/modulos/bloco-saldo.tsx';
import { CabecalhoTela } from '../../src/web/modulos/cabecalho-tela.tsx';
import { CartaoVazio } from '../../src/web/modulos/cartao-vazio.tsx';
import { GraficoSemanas } from '../../src/web/modulos/grafico-semanas.tsx';
import { GradeTotais } from '../../src/web/modulos/grade-totais.tsx';
import { GrupoComMedidor } from '../../src/web/modulos/grupo-com-medidor.tsx';
import { LinhaLancamento } from '../../src/web/modulos/linha-lancamento.tsx';

afterEach(() => cleanup());

describe('BlocoSaldo (web)', () => {
  it('mostra o valor e alterna a ocultação pelo botão', () => {
    const onAlternar = vi.fn();
    const { rerender } = render(<BlocoSaldo rotulo="Disponível neste mês" valorCentavos={69820} percentualUsado={87} fraseApoio="Usou 87% do planejado · Faltam 13 dias" ocultado={false} onAlternarOcultar={onAlternar} />);
    expect(screen.getByText('R$ 698,20')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Ocultar valores' }));
    expect(onAlternar).toHaveBeenCalledTimes(1);
    rerender(<BlocoSaldo rotulo="Disponível neste mês" valorCentavos={69820} percentualUsado={87} fraseApoio="Usou 87% do planejado · Faltam 13 dias" ocultado onAlternarOcultar={onAlternar} />);
    expect(screen.getByText('R$ •••••')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mostrar valores' })).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('GradeTotais (web)', () => {
  it('renderiza um total por item com plano', () => {
    render(<GradeTotais itens={[{ rotulo: 'Receitas', realizadoCentavos: 820000, planejadoCentavos: 820000 }, { rotulo: 'Fixas', realizadoCentavos: 359000, planejadoCentavos: 361000 }]} />);
    expect(screen.getByText('R$ 8.200')).toBeInTheDocument();
    expect(screen.getByText('de R$ 3.610 planejados')).toBeInTheDocument();
  });
});

describe('GrupoComMedidor (web)', () => {
  it('expõe aria-expanded e mostra itens só quando aberto', () => {
    const onAlternar = vi.fn();
    const { rerender } = render(<GrupoComMedidor rotulo="Moradia" realizadoCentavos={210000} planejadoCentavos={210000} aberto={false} onAlternar={onAlternar}><p>Aluguel</p></GrupoComMedidor>);
    const cabecalho = screen.getByRole('button', { name: /Moradia/ });
    expect(cabecalho).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Aluguel')).toBeNull();
    expect(screen.getByText('No limite do planejado')).toBeInTheDocument();
    fireEvent.click(cabecalho);
    expect(onAlternar).toHaveBeenCalledTimes(1);
    rerender(<GrupoComMedidor rotulo="Moradia" realizadoCentavos={210000} planejadoCentavos={210000} aberto onAlternar={onAlternar}><p>Aluguel</p></GrupoComMedidor>);
    expect(screen.getByText('Aluguel')).toBeInTheDocument();
  });
});

describe('LinhaLancamento (web)', () => {
  it('mostra data, item, meio e badge de fatura, e abre ao tocar', () => {
    const onAbrir = vi.fn();
    render(<LinhaLancamento descricao="Supermercado" valorCentavos={18640} dataIso="2026-11-12" item="Mercado" meio="Débito" badgeFatura="Fatura 12/2026" onAbrir={onAbrir} />);
    expect(screen.getByText('12/11/2026 · Mercado · Débito')).toBeInTheDocument();
    expect(screen.getByText('Fatura 12/2026')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Supermercado/ }));
    expect(onAbrir).toHaveBeenCalledTimes(1);
  });
});

describe('CabecalhoTela e CartaoVazio (web)', () => {
  it('navega entre meses e volta', () => {
    const onAnterior = vi.fn();
    const onVoltar = vi.fn();
    render(<CabecalhoTela titulo="Resumo" navegacaoMes={{ rotulo: 'novembro de 2026', onAnterior, onProximo: () => undefined }} onVoltar={onVoltar} />);
    fireEvent.click(screen.getByRole('button', { name: 'Mês anterior' }));
    fireEvent.click(screen.getByRole('button', { name: 'Voltar' }));
    expect(onAnterior).toHaveBeenCalledTimes(1);
    expect(onVoltar).toHaveBeenCalledTimes(1);
  });
  it('cartão vazio mostra ação só quando informada', () => {
    const { rerender } = render(<CartaoVazio titulo="Nenhum lançamento neste mês" frase="Registre cada gasto." />);
    expect(screen.queryByRole('button')).toBeNull();
    rerender(<CartaoVazio titulo="Nenhum lançamento neste mês" frase="Registre cada gasto." acao={{ rotulo: 'Registrar lançamento', onPress: () => undefined }} />);
    expect(screen.getByRole('button', { name: 'Registrar lançamento' })).toHaveClass('mo-botao--primario');
    rerender(<CartaoVazio titulo="Nenhum lançamento" frase="Limpe o filtro." acao={{ rotulo: 'Limpar filtro', variante: 'secundario', onPress: () => undefined }} />);
    expect(screen.getByRole('button', { name: 'Limpar filtro' })).toHaveClass('mo-botao--secundario');
  });
});

describe('062 CA10: nome do grupo uma vez', () => {
  it.each([false, true])('aberto: %s', (aberto) => {
    render(<GrupoComMedidor rotulo="Moradia" realizadoCentavos={100} planejadoCentavos={200} aberto={aberto} onAlternar={() => undefined}><p>Aluguel</p></GrupoComMedidor>);
    expect(screen.getAllByText('Moradia')).toHaveLength(1);
    expect(screen.getByRole('progressbar', { name: 'Moradia' })).toBeInTheDocument();
  });
});

describe('062: estado do saldo', () => {
  it('usa o estado recebido, e não o percentual cortado', () => {
    render(<BlocoSaldo rotulo="Disponível neste mês" valorCentavos={-400} percentualUsado={100} estado="estourou" fraseApoio="Usou 100% do planejado" ocultado={false} onAlternarOcultar={() => undefined} />);
    expect((screen.getByRole('progressbar').firstElementChild as HTMLElement).style.background).toBe('var(--md-error)');
  });
});

describe('062: GraficoSemanas', () => {
  const semanas = [365290, 115890, 0].map((valorCentavos, i) => ({ nome: `Semana ${i + 1}`, valorCentavos }));
  const montar = (extra: Partial<Parameters<typeof GraficoSemanas>[0]> = {}) => {
    const onVerDetalhes = vi.fn();
    const { container } = render(<GraficoSemanas semanas={semanas} mediaCentavos={28305} diasMedia={17} ocultado={false} onVerDetalhes={onVerDetalhes} {...extra} />);
    return { onVerDetalhes, container };
  };

  it('CA12: título, média com os dias, barras na proporção e traço na semana vazia', () => {
    const { container } = montar();
    expect(screen.getByRole('region', { name: 'Gasto por semana' })).toBeInTheDocument();
    expect(screen.getByText(/^Média diária: R\$\s283,05 em 17 dias$/)).toBeInTheDocument();
    const barras = Array.from(container.querySelectorAll<HTMLElement>('.mo-semana__barra'));
    expect(barras.map((barra) => barra.style.getPropertyValue('--mo-parte'))).toEqual(['100%', '31%']);
    expect(screen.getByText('—')).toBeInTheDocument();
    expect(container).toHaveTextContent(/Sem 1 · R\$\s3\.652,90/);
    expect(screen.queryByText(/Ver detalhes/)).toBeNull();
  });

  it('CA13: a semana inteira é o botão', () => {
    const { onVerDetalhes } = montar();
    fireEvent.click(screen.getByRole('button', { name: /^Ver detalhes da semana 2, R\$\s1\.158,90$/ }));
    expect(onVerDetalhes).toHaveBeenCalledWith(1);
    expect(screen.getByRole('button', { name: 'Ver detalhes da semana 3, sem gasto' })).toBeInTheDocument();
  });

  it('CA13: um dia no singular; oculto não revela valor nem zero', () => {
    const { container } = montar({ diasMedia: 1, ocultado: true });
    expect(screen.getByText('Média diária: R$ ••••• em 1 dia')).toBeInTheDocument();
    expect(container.innerHTML).not.toMatch(/\d,\d\d|—|sem gasto/);
    expect(screen.getAllByRole('button').map((b) => b.getAttribute('aria-label'))).toEqual([1, 2, 3].map((n) => `Ver detalhes da semana ${n}, R$ •••••`));
    expect(container.querySelectorAll('.mo-semana__barra')).toHaveLength(2);
  });

  it('semana negativa: sem barra, com o valor', () => {
    const { container } = montar({ semanas: [{ nome: 'Semana 1', valorCentavos: -500 }, { nome: 'Semana 2', valorCentavos: 100 }] });
    expect(container.querySelectorAll('.mo-semana__barra')).toHaveLength(1);
    expect(container).toHaveTextContent(/5,00/);
  });
});
