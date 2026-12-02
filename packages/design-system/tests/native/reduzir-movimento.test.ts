// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';

/** 065 · R7, CA13: "reduzir movimento" nos componentes nativos do DS. */
const estado = vi.hoisted(() => ({ ligado: false, ouvinte: null as ((v: boolean) => void) | null }));

vi.mock('react-native', () => ({
  AccessibilityInfo: {
    isReduceMotionEnabled: () => Promise.resolve(estado.ligado),
    addEventListener: (_evento: string, ouvinte: (v: boolean) => void) => {
      estado.ouvinte = ouvinte;
      return { remove: () => { estado.ouvinte = null; } };
    },
  },
}));

const { animacaoModal, useReduzirMovimento } = await import('../../src/native/reduzir-movimento.ts');

beforeEach(() => {
  estado.ligado = false;
  estado.ouvinte = null;
});

describe('animacaoModal', () => {
  it('com reduzir movimento, sem animação', () => {
    expect(animacaoModal('fade', true)).toBe('none');
    expect(animacaoModal('slide', true)).toBe('none');
  });
  it('sem reduzir movimento, mantém fade e slide', () => {
    expect(animacaoModal('fade', false)).toBe('fade');
    expect(animacaoModal('slide', false)).toBe('slide');
  });
});

describe('useReduzirMovimento', () => {
  it('lê o ajuste do aparelho e acompanha a mudança', async () => {
    estado.ligado = true;
    const { result } = renderHook(() => useReduzirMovimento());
    await act(async () => { await Promise.resolve(); });
    expect(result.current).toBe(true);
    act(() => estado.ouvinte?.(false));
    expect(result.current).toBe(false);
  });
  it('desligado no aparelho, fica falso', async () => {
    const { result } = renderHook(() => useReduzirMovimento());
    await act(async () => { await Promise.resolve(); });
    expect(result.current).toBe(false);
  });
});

describe('os três modais usam o ajuste', () => {
  it.each(['dialogo.tsx', 'formulario-container.tsx', 'select.tsx'])('%s', (arquivo) => {
    const codigo = readFileSync(path.join(import.meta.dirname, '../../src/native', arquivo), 'utf8');
    expect(codigo).toContain('useReduzirMovimento()');
    expect(codigo).toMatch(/animationType=\{animacaoModal\(/);
  });
});
