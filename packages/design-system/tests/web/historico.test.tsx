// @vitest-environment jsdom
import { StrictMode, useState } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Dialogo } from '../../src/web/dialogo.tsx';
import { FormularioContainer } from '../../src/web/formulario-container.tsx';
import { historicoAssentado } from '../../src/web/historico.ts';

/** 051, R7: voltar do navegador fecha só o de cima e não deixa passo sobrando. */

const esperar = (ms = 60) => act(() => new Promise<void>((pronto) => setTimeout(pronto, ms)));
const voltar = async () => {
  window.history.back();
  await esperar();
};

let base = 0;
let n = 0;
beforeEach(async () => {
  n += 1;
  window.history.pushState({ pagina: n }, '', `/tela-${n}`);
  base = window.history.length;
  await esperar(0);
});
afterEach(async () => {
  cleanup();
  await esperar();
});

function Cena() {
  const [form, setForm] = useState(false);
  const [dialogo, setDialogo] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setForm(true)}>Abrir</button>
      <FormularioContainer aberto={form} titulo="Editar" textoSalvar="Salvar" onCancelar={() => setForm(false)} onSalvar={() => setForm(false)}>
        <input aria-label="Nome" />
        <button type="button" onClick={() => setDialogo(true)}>Excluir</button>
      </FormularioContainer>
      <Dialogo
        aberto={dialogo}
        titulo="Excluir?"
        descricao="Sai da lista."
        textoConfirmar="Confirmar"
        tipoConfirmar="destrutivo"
        onCancelar={() => setDialogo(false)}
        onConfirmar={() => {
          setDialogo(false);
          setForm(false);
        }}
      />
    </>
  );
}

const form = () => screen.queryByRole('dialog', { name: 'Editar' });
const dialogo = () => screen.queryByRole('dialog', { name: 'Excluir?' });
const clicar = async (nome: string) => {
  fireEvent.click(screen.getByRole('button', { name: nome }));
  await esperar();
};

describe('voltar do navegador', () => {
  it('fecha o formulário e fica na mesma página', async () => {
    render(<Cena />);
    await clicar('Abrir');
    expect(window.history.length).toBe(base + 1);
    await voltar();
    expect(form()).toBeNull();
    expect(window.location.pathname).toBe(`/tela-${n}`);
    expect(window.history.state).toEqual({ pagina: n });
  });

  it('com diálogo sobre o formulário, fecha um de cada vez', async () => {
    render(<Cena />);
    await clicar('Abrir');
    await clicar('Excluir');
    expect(window.history.length).toBe(base + 2);
    await voltar();
    expect(dialogo()).toBeNull();
    expect(form()).not.toBeNull();
    await voltar();
    expect(form()).toBeNull();
    expect(window.history.state).toEqual({ pagina: n });
  });

  it.each(['Cancelar', 'Salvar'])('%s retira o passo', async (botao) => {
    render(<Cena />);
    await clicar('Abrir');
    await clicar(botao);
    expect(form()).toBeNull();
    expect(window.history.state).toEqual({ pagina: n });
  });

  it('confirmar o diálogo fecha os dois e retira os dois passos', async () => {
    render(<Cena />);
    await clicar('Abrir');
    await clicar('Excluir');
    await clicar('Confirmar');
    expect([form(), dialogo()]).toEqual([null, null]);
    expect(window.history.state).toEqual({ pagina: n });
  });

  it('abrir e fechar dez vezes não acumula passos', async () => {
    render(<Cena />);
    for (let i = 0; i < 10; i += 1) {
      await clicar('Abrir');
      await clicar('Cancelar');
    }
    expect(window.history.state).toEqual({ pagina: n });
    expect(window.history.length).toBe(base + 1);
  });

  it('avançar depois de fechar não reabre nem deixa passo', async () => {
    render(<Cena />);
    await clicar('Abrir');
    await voltar();
    window.history.forward();
    await esperar();
    expect(form()).toBeNull();
    expect(window.history.state).toEqual({ pagina: n });
  });

  it('em modo estrito cria um passo só', async () => {
    render(<StrictMode><Cena /></StrictMode>);
    await clicar('Abrir');
    expect(window.history.length).toBe(base + 1);
    await clicar('Cancelar');
    expect(window.history.state).toEqual({ pagina: n });
  });

  it('se o endereço mudou no meio, não volta', async () => {
    render(<Cena />);
    await clicar('Abrir');
    window.history.pushState({ outra: true }, '', '/outra');
    await clicar('Cancelar');
    expect(window.location.pathname).toBe('/outra');
    // Voltar chega à página, sem parar no passo que ficou.
    await voltar();
    expect(window.location.pathname).toBe(`/tela-${n}`);
    expect(window.history.state).toEqual({ pagina: n });
  });

  it('historicoAssentado espera o passo sair antes de navegar', async () => {
    render(<Cena />);
    await clicar('Abrir');
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    await act(() => historicoAssentado());
    window.history.pushState({ destino: true }, '', '/destino');
    await esperar();
    expect(window.location.pathname).toBe('/destino');
    await voltar();
    expect(window.history.state).toEqual({ pagina: n });
  });

  it('o passo do próprio fechamento não chega a quem escuta o voltar', async () => {
    const ouvidos: number[] = [];
    const ouvir = () => ouvidos.push(1);
    window.addEventListener('popstate', ouvir);
    render(<Cena />);
    await clicar('Abrir');
    await clicar('Cancelar');
    await clicar('Abrir');
    await voltar();
    window.removeEventListener('popstate', ouvir);
    expect(ouvidos).toEqual([]);
  });
});
