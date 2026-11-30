import { splitParcelas, toCents } from "./money";
import {
  competenciaMeio,
  competenciasParcelas,
  type Competencia,
  type MeioPagamento,
} from "./competencia";

export type NovoLancamentoInput = {
  itemId: string;
  itemNome: string;
  itemTipo: string; // R | F | V | E
  descricao?: string;
  valorBRL: string | number;
  dataISO: string;
  /** deb | pix | din | cartaoId */
  pagamento: string;
  parcelas?: number;
  /** Parcela em que o lançamento começa; as anteriores não são criadas (060). Ausente: 1. */
  parcelaInicial?: number;
  diaFechamentoCartao?: number | null;
};

export type ParcelaPreview = {
  n: number;
  total: number;
  valorCentavos: number;
  competencia: Competencia;
};

export type LancamentoDraft =
  | {
      ok: true;
      descricao: string;
      valorTotalCentavos: number;
      meio: MeioPagamento;
      cartaoId: string | null;
      dataTransacao: string;
      parcelas: ParcelaPreview[];
    }
  | { ok: false; error: string; campo?: "valor" | "parcelas" | "parcelaInicial" };

export const ERRO_PARCELAS = "Parcelas devem ser entre 1 e 60.";
export const ERRO_PARCELA_ZERADA = "O valor precisa ser de pelo menos R$ 0,01 por parcela.";

export function erroParcelaInicial(total: number): string {
  return total === 1 ? "Em 1 parcela, comece na 1." : `Comece entre a parcela 1 e a ${total}.`;
}

function resolveMeio(pagamento: string): { meio: MeioPagamento; cartaoId: string | null } {
  if (pagamento === "deb" || pagamento === "pix" || pagamento === "din") {
    return { meio: pagamento, cartaoId: null };
  }
  return { meio: "cartao", cartaoId: pagamento };
}

export function buildLancamentoDraft(input: NovoLancamentoInput): LancamentoDraft {
  if (!input.itemId) return { ok: false, error: "Selecione o item." };
  const valorTotalCentavos = toCents(input.valorBRL);
  if (valorTotalCentavos <= 0) return { ok: false, campo: "valor", error: "Informe um valor maior que zero." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.dataISO)) {
    return { ok: false, error: "Data inválida." };
  }

  const { meio, cartaoId } = resolveMeio(input.pagamento);
  let n = Math.trunc(input.parcelas ?? 1);
  let inicial = input.parcelaInicial ?? 1;
  if (meio !== "cartao") {
    n = 1;
    inicial = 1;
  }
  if (n < 1 || n > 60) return { ok: false, campo: "parcelas", error: ERRO_PARCELAS };
  if (!Number.isInteger(inicial) || inicial < 1 || inicial > n) {
    return { ok: false, campo: "parcelaInicial", error: erroParcelaInicial(n) };
  }
  if (meio === "cartao" && !cartaoId) return { ok: false, error: "Selecione o cartão." };

  if (valorTotalCentavos < n) return { ok: false, campo: "valor", error: ERRO_PARCELA_ZERADA };

  const valores = splitParcelas(valorTotalCentavos, n);
  const comps =
    meio === "cartao"
      ? competenciasParcelas(input.dataISO, n, input.diaFechamentoCartao ?? null)
      : Array.from({ length: n }, () => competenciaMeio(input.dataISO, meio));

  if (!comps || comps.some((c) => !c)) {
    return { ok: false, error: "Não foi possível calcular a competência." };
  }

  const desc = (input.descricao ?? "").trim() || input.itemNome;

  return {
    ok: true,
    descricao: desc,
    valorTotalCentavos,
    meio,
    cartaoId,
    dataTransacao: input.dataISO,
    parcelas: valores
      .map((valorCentavos, i) => ({
        n: i + 1,
        total: n,
        valorCentavos,
        competencia: comps[i] as Competencia,
      }))
      .slice(inicial - 1),
  };
}
