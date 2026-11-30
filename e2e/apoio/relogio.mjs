/**
 * Adianta o relógio do servidor de teste. Carregado só por `playwright.sessao.config.ts`.
 * RELOGIO_DE_TESTE aponta para um arquivo com o adianto em milissegundos.
 * Com NODE_ENV=production o relógio é sempre o real, mesmo com a variável definida.
 */
import { readFileSync } from "node:fs";

const arquivo = process.env.RELOGIO_DE_TESTE;

if (arquivo && process.env.NODE_ENV !== "production") {
  const DateReal = Date;
  const VALIDADE_MS = 100;
  let lidoEm = -Infinity;
  let adiantoMs = 0;

  const adianto = () => {
    if (process.env.NODE_ENV === "production") return 0;
    if (performance.now() - lidoEm > VALIDADE_MS) {
      lidoEm = performance.now();
      try {
        adiantoMs = Number(readFileSync(arquivo, "utf8")) || 0;
      } catch {
        adiantoMs = 0;
      }
    }
    return adiantoMs;
  };

  const agora = () => DateReal.now() + adianto();

  globalThis.Date = new Proxy(DateReal, {
    construct(alvo, args, novo) {
      return Reflect.construct(alvo, args.length === 0 ? [agora()] : args, novo);
    },
    apply() {
      return new DateReal(agora()).toString();
    },
    get(alvo, chave, receptor) {
      return chave === "now" ? agora : Reflect.get(alvo, chave, receptor);
    },
  });
}
