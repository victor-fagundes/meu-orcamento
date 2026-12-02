import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

type Animacao = 'fade' | 'slide';

/** Com "reduzir movimento" ligado, o modal abre e fecha sem animação (065, R7). */
export function animacaoModal(padrao: Animacao, reduzir: boolean): Animacao | 'none' {
  return reduzir ? 'none' : padrao;
}

/** Lê o ajuste "reduzir movimento" do aparelho e acompanha a mudança. */
export function useReduzirMovimento(): boolean {
  const [reduzir, setReduzir] = useState(false);
  useEffect(() => {
    let ativo = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((valor) => {
      if (ativo) setReduzir(valor);
    });
    const assinatura = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduzir);
    return () => {
      ativo = false;
      assinatura.remove();
    };
  }, []);
  return reduzir;
}
