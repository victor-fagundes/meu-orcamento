import { describe, expect, it } from "vitest";
import {
  alternarLinha,
  casarLinhas,
  linhaMarcada,
  linhasParaGravar,
  marcarDuplicatas,
  outroCartaoComTudo,
  parcelasJaCobertas,
  resumoDuplicatas,
  type LancamentoExistente,
} from "./duplicata-fatura";
import type { PdfPreviewRow } from "./import-pdf";

let proximo = 0;

function linha(patch: Partial<PdfPreviewRow> = {}): PdfPreviewRow {
  const valCents = patch.valCents ?? 2210;
  return {
    n: 1,
    ok: true,
    dt: "2026-05-11",
    desc: "UBER",
    valCents,
    totalCents: valCents,
    parcelaN: null,
    parcelaTotal: null,
    estorno: false,
    ignore: false,
    itemId: null,
    itemHint: "",
    ...patch,
  };
}

function existente(patch: Partial<LancamentoExistente> = {}): LancamentoExistente {
  proximo += 1;
  return {
    id: `l${proximo}`,
    data: "2026-05-11",
    valorCentavos: 2210,
    descricao: "UBER",
    cartaoId: "x",
    receita: false,
    parcelaN: null,
    parcelaTotal: null,
    ...patch,
  };
}

function zeta(k: number, valCents: number, patch: Partial<PdfPreviewRow> = {}): PdfPreviewRow {
  return linha({ dt: "2026-05-10", desc: "LOJA ZETA", valCents, parcelaN: k, parcelaTotal: 3, ...patch });
}

function zetaGravada(k: number, valorCentavos: number): LancamentoExistente {
  return existente({ data: "2026-05-10", descricao: "LOJA ZETA", valorCentavos, parcelaN: k, parcelaTotal: 3 });
}

const marcas = (rows: PdfPreviewRow[], existentes: LancamentoExistente[]) =>
  casarLinhas(rows, existentes).map((id) => id !== null);

function cobertas(rows: PdfPreviewRow[], existentes: LancamentoExistente[]) {
  const casadas = casarLinhas(rows, existentes);
  const gravar = linhasParaGravar(rows, casadas, "R");
  return parcelasJaCobertas(rows, casadas, gravar, existentes).map((s) => [...s].sort());
}

describe("casar linhas da fatura com lançamentos", () => {
  it("CA6: um UBER existente casa só com o primeiro", () => {
    expect(marcas([linha(), linha({ n: 2 })], [existente()])).toEqual([true, false]);
  });

  it("CA7: descrição sem acento, caixa e espaços; valor e data exatos", () => {
    const padaria = linha({ desc: "PADARIA BETA", valCents: 4505 });
    const gravado = existente({ descricao: " Padária BETA ", valorCentavos: 4505 });
    expect(marcas([padaria], [gravado])).toEqual([true]);
    expect(marcas([padaria], [{ ...gravado, valorCentavos: 4506 }])).toEqual([false]);
    expect(marcas([padaria], [{ ...gravado, data: "2026-05-12" }])).toEqual([false]);
  });

  it("CA9: compra e estorno não se comparam", () => {
    const estorno = linha({ desc: "LOJA", valCents: 2000, estorno: true });
    const compra = linha({ n: 2, desc: "LOJA", valCents: 2000 });
    const gravada = existente({ descricao: "LOJA", valorCentavos: 2000 });
    expect(marcas([estorno, compra], [gravada])).toEqual([false, true]);
    expect(marcas([estorno, compra], [{ ...gravada, receita: true }])).toEqual([true, false]);
  });

  it("linha inválida não casa", () => {
    expect(marcas([linha({ ok: false })], [existente()])).toEqual([false]);
  });

  it("R3: marcar ou desmarcar não muda quem casa", () => {
    expect(marcas([linha({ ignore: true }), linha({ n: 2 })], [existente()])).toEqual([true, false]);
  });

  it("CA11: parcela tolera até N−1 centavos", () => {
    expect(marcas([zeta(2, 3333)], [zetaGravada(2, 3334)])).toEqual([true]);
    expect(marcas([zeta(2, 3332)], [zetaGravada(2, 3334)])).toEqual([true]);
    expect(marcas([zeta(2, 3331)], [zetaGravada(2, 3334)])).toEqual([false]);
  });

  it("CA12: 3/3 e compra à vista não casam com 2/3", () => {
    expect(marcas([zeta(3, 3333)], [zetaGravada(2, 3333)])).toEqual([false]);
    expect(marcas([zeta(1, 3333, { parcelaN: null, parcelaTotal: null })], [zetaGravada(2, 3333)])).toEqual([false]);
  });

  it("2/3 não casa com 2/4", () => {
    expect(marcas([zeta(2, 3333)], [{ ...zetaGravada(2, 3333), parcelaTotal: 4 }])).toEqual([false]);
  });

  it("casa o valor exato primeiro, depois o mais próximo", () => {
    const perto = zetaGravada(2, 3334);
    const exato = zetaGravada(2, 3333);
    expect(casarLinhas([zeta(2, 3333)], [perto, exato])).toEqual([exato.id]);
    const longe = zetaGravada(2, 3335);
    expect(casarLinhas([zeta(2, 3333)], [longe, perto])).toEqual([perto.id]);
    expect(casarLinhas([zeta(2, 3334), zeta(2, 3333, { n: 2 })], [exato])).toEqual([null, exato.id]);
  });
});

describe("parcelas geradas pela 1/N (R5)", () => {
  it("banco vazio: nada coberto", () => {
    expect(cobertas([zeta(1, 3334)], [])).toEqual([[]]);
  });

  it("CA13: 2/3 existente não é gerada de novo", () => {
    expect(cobertas([zeta(1, 3334)], [zetaGravada(2, 3333)])).toEqual([[2]]);
  });

  it("CA18: existente que casa com linha ignorada continua cobrindo; ignorada sozinha não cobre", () => {
    const rows = [zeta(1, 3334), zeta(2, 3333, { ignore: true }), zeta(3, 3333, { ignore: true })];
    expect(cobertas(rows, [zetaGravada(2, 3333)])[0]).toEqual([2]);
  });

  it("CA19: linha marcada cobre; desmarcada não", () => {
    expect(cobertas([zeta(1, 3334), zeta(2, 3333), zeta(3, 3333)], [])[0]).toEqual([2, 3]);
    expect(cobertas([zeta(1, 3334), zeta(2, 3333, { ignore: true }), zeta(3, 3333)], [])[0]).toEqual([3]);
  });

  it("duas 1/3 iguais com uma 2/3 existente: só a primeira é coberta", () => {
    expect(cobertas([zeta(1, 3334), zeta(1, 3334, { n: 2 })], [zetaGravada(2, 3333)])).toEqual([[2], []]);
  });

  it("1/3 duplicata usa as suas primeiro, mesmo depois da nova na fatura", () => {
    const completa = [zetaGravada(1, 3334), zetaGravada(2, 3334), zetaGravada(3, 3334)];
    expect(cobertas([zeta(1, 3334), zeta(1, 3334, { n: 2 })], completa)[1]).toEqual([]);
    expect(cobertas([zeta(1, 3333), zeta(1, 3334, { n: 2 })], completa)[0]).toEqual([]);
  });

  it("importar mesmo assim grava como se nada existisse", () => {
    const completa = [zetaGravada(1, 3334), zetaGravada(2, 3334), zetaGravada(3, 3334)];
    expect(cobertas([zeta(1, 3334, { importarDuplicata: true })], completa)).toEqual([[]]);
  });
});

describe("outro cartão com todas as compras (R9)", () => {
  const rows = [linha(), linha({ n: 2, desc: "CINEMA", valCents: 1999 })];
  const emX = [existente(), existente({ descricao: "CINEMA", valorCentavos: 1999 })];

  it("acha o cartão que tem tudo", () => {
    expect(outroCartaoComTudo(rows, emX, "y", ["x", "y"])).toBe("x");
  });

  it("parte das compras, ou compras espalhadas, não avisa", () => {
    expect(outroCartaoComTudo(rows, emX.slice(0, 1), "y", ["x", "y"])).toBeNull();
    expect(outroCartaoComTudo(rows, [emX[0]!, { ...emX[1]!, cartaoId: "z" }], "y", ["x", "y", "z"])).toBeNull();
  });

  it("não avisa se tudo já está no cartão escolhido", () => {
    const emY = emX.map((l, i) => ({ ...l, id: `y${i}`, cartaoId: "y" }));
    expect(outroCartaoComTudo(rows, [...emX, ...emY], "y", ["x", "y"])).toBeNull();
  });

  it("ignorada e estorno não contam; prévia sem compra não avisa", () => {
    const extras = [linha({ n: 3, desc: "IOF", ignore: true }), linha({ n: 4, desc: "VOLTA", estorno: true })];
    expect(outroCartaoComTudo([...rows, ...extras], emX, "y", ["x", "y"])).toBe("x");
    expect(outroCartaoComTudo(extras, emX, "y", ["x", "y"])).toBeNull();
  });

  it("vários cartões servem: vale o primeiro da ordem recebida", () => {
    const emZ = emX.map((l, i) => ({ ...l, id: `z${i}`, cartaoId: "z" }));
    expect(outroCartaoComTudo(rows, [...emX, ...emZ], "y", ["z", "x", "y"])).toBe("z");
  });
});

describe("marcas da prévia (R6)", () => {
  it("duplicata vem desmarcada; marcar é importar mesmo assim; desmarcar volta", () => {
    const [dup] = marcarDuplicatas([linha()], [1]);
    expect(linhaMarcada(dup!)).toBe(false);
    const forcada = alternarLinha(dup!, true);
    expect(linhaMarcada(forcada)).toBe(true);
    expect(linhasParaGravar([forcada], ["l1"], "R")).toEqual([true]);
    expect(linhaMarcada(alternarLinha(forcada, false))).toBe(false);
  });

  it("nova comparação sem a linha tira a marca e o pedido; ela volta marcada", () => {
    const forcada = alternarLinha(marcarDuplicatas([linha()], [1])[0]!, true);
    expect(marcarDuplicatas([forcada], [])).toEqual([linha()]);
  });

  it("linha que a pessoa desmarcou continua desmarcada quando deixa de ser duplicata", () => {
    const ignorada = { ...linha(), ignore: true };
    expect(linhaMarcada(marcarDuplicatas(marcarDuplicatas([ignorada], [1]), [])[0]!)).toBe(false);
  });

  it("marcar uma ignorada que é duplicata já é importar mesmo assim", () => {
    const [dup] = marcarDuplicatas([linha({ ignore: true })], [1]);
    expect(linhasParaGravar([alternarLinha(dup!, true)], ["l1"], "R")).toEqual([true]);
  });

  it("resumo no singular e no plural", () => {
    expect(resumoDuplicatas(1)).toBe("1 compra desta fatura já está neste cartão e veio desmarcada.");
    expect(resumoDuplicatas(7)).toBe("7 compras desta fatura já estão neste cartão e vieram desmarcadas.");
  });
});
