import { describe, expect, it } from "vitest";
import { planEditLancamento, type LancamentoRow } from "./edit-lancamento";

/** 057: meses da ZETA 3× de 10/05/2026 no cartão que fecha dia 20. */

const FECHAMENTOS = new Map<string, number | null>([
  ["c20", 20],
  ["c5", 5],
  ["c25", 25],
  ["cs", null],
  ["ruim", 40],
]);

const parcela = (n: number, extra: Partial<LancamentoRow> = {}): LancamentoRow => ({
  id: `z${n}`,
  itemId: "item-1",
  cartaoId: "c20",
  descricao: "ZETA",
  valorCentavos: n === 1 ? 3334 : 3333,
  dataTransacao: "2026-05-10",
  competencia: `2026-0${4 + n}`,
  meio: "cartao",
  parcelaN: n,
  parcelaTotal: 3,
  grupoParcelaId: "z",
  ...extra,
});
const Z = () => [parcela(1), parcela(2), parcela(3)] as const;
const P = (extra: Partial<LancamentoRow> = {}) => parcela(2, { id: "p", grupoParcelaId: null, ...extra });
const avista = (extra: Partial<LancamentoRow> = {}) =>
  parcela(1, { id: "v", parcelaN: null, parcelaTotal: null, grupoParcelaId: null, ...extra });

type Mudanca = {
  data?: string;
  pagamento?: string;
  valor?: string;
  item?: string;
  descricao?: string;
  scope?: "one" | "future";
  fechamentos?: ReadonlyMap<string, number | null>;
};

function editar(alvo: LancamentoRow, grupo: readonly LancamentoRow[], m: Mudanca = {}) {
  const fechamentos = m.fechamentos ?? FECHAMENTOS;
  const pagamento = m.pagamento ?? (alvo.meio === "cartao" ? (alvo.cartaoId ?? "") : alvo.meio);
  return planEditLancamento(
    alvo,
    [...grupo],
    {
      itemId: m.item ?? alvo.itemId,
      itemNome: "Item",
      descricao: m.descricao ?? alvo.descricao,
      valorBRL: m.valor ?? "33,33",
      dataISO: m.data ?? alvo.dataTransacao,
      pagamento,
      diaFechamentoCartao: fechamentos.get(pagamento) ?? null,
      fechamentosAtuais: fechamentos,
    },
    m.scope ?? "one",
  );
}

/** [id, mês, data] de cada linha alterada. */
function linhas(alvo: LancamentoRow, grupo: readonly LancamentoRow[], m: Mudanca = {}) {
  const r = editar(alvo, grupo, m);
  if (!r.ok) throw new Error(r.error);
  return r.updates.map((u) => [u.id, u.competencia, u.dataTransacao]);
}
const meses = (alvo: LancamentoRow, grupo: readonly LancamentoRow[], m: Mudanca = {}) =>
  linhas(alvo, grupo, m).map((linha) => linha[1]);
const mes = (alvo: LancamentoRow, m: Mudanca = {}) => meses(alvo, [alvo], m)[0];

describe("sem mudar data nem pagamento", () => {
  it.each([
    ["c20", "2026-06", "2026-05-10"],
    ["c5", "2026-07", "2026-05-10"],
    ["cs", "2026-06", "2026-05-10"],
    ["c20", "2026-06", "2026-06-10"],
  ])("CA1: %s em %s, data %s, mantém mês e data", (cartaoId, competencia, dataTransacao) => {
    const p = P({ cartaoId, competencia, dataTransacao });
    for (const m of [{ descricao: "OUTRA" }, { item: "item-2" }, { valor: "40,00" }]) {
      expect(linhas(p, [p], m)).toEqual([["p", competencia, dataTransacao]]);
    }
  });

  it("CA2: 05/06 de 18/05 mantém 2026-06", () => {
    const p = P({ parcelaN: 5, parcelaTotal: 6, dataTransacao: "2026-05-18", valorCentavos: 2000 });
    expect(mes(p, { valor: "25,00" })).toBe("2026-06");
  });

  it("CA3: só esta altera uma linha", () => {
    const z = Z();
    expect(linhas(z[1], z, { valor: "40,00" })).toEqual([["z2", "2026-06", "2026-05-10"]]);
  });

  it("CA4: esta e as próximas mantém o mês e a data de cada uma", () => {
    const z = Z();
    const r = editar(z[1], z, { valor: "40,00", scope: "future" });
    expect(r.ok && r.updates.map((u) => [u.id, u.valorCentavos, u.competencia, u.dataTransacao])).toEqual([
      ["z2", 4000, "2026-06", "2026-05-10"],
      ["z3", 4000, "2026-07", "2026-05-10"],
    ]);
    expect(meses(z[0], z, { valor: "40,00", scope: "future" })).toEqual(["2026-05", "2026-06", "2026-07"]);
  });

  it("CA5: grupo importado, a partir da 1/3 e da 2/3", () => {
    const z = Z();
    expect(meses(z[0], z, { item: "item-2", scope: "future" })).toEqual(["2026-05", "2026-06", "2026-07"]);
    expect(meses(z[1], z, { item: "item-2", scope: "future" })).toEqual(["2026-06", "2026-07"]);
  });

  it("CA6: parcela com data própria não é puxada", () => {
    const z = [parcela(1), parcela(2, { dataTransacao: "2026-08-15", competencia: "2026-08" }), parcela(3)] as const;
    expect(linhas(z[0], z, { item: "item-2", scope: "future" })).toEqual([
      ["z1", "2026-05", "2026-05-10"],
      ["z2", "2026-08", "2026-08-15"],
      ["z3", "2026-07", "2026-05-10"],
    ]);
  });

  it("CA7: fechamento mudado depois não move", () => {
    const fechamentos = new Map(FECHAMENTOS).set("c20", 5);
    const z = Z();
    expect(meses(z[1], z, { descricao: "X", fechamentos })).toEqual(["2026-06"]);
    expect(mes(avista(), { descricao: "X", fechamentos })).toBe("2026-05");
  });
});

describe("data nova", () => {
  it.each([
    ["c20", "2026-06", "2026-05-11", "2026-05"],
    ["c20", "2026-06", "2026-05-20", "2026-06"],
    ["c20", "2026-06", "2026-06-10", "2026-06"],
    ["c20", "2026-06", "2026-12-25", "2027-01"],
    ["c5", "2026-07", "2026-05-11", "2026-06"],
    ["cs", "2026-06", "2026-05-11", "2026-05"],
  ])("CA8: %s de %s com data %s vai para %s", (cartaoId, competencia, data, esperado) => {
    expect(mes(P({ cartaoId, competencia }), { data })).toBe(esperado);
  });

  it("CA9: só esta", () => {
    const z = Z();
    expect(linhas(z[1], z, { data: "2026-06-20" })).toEqual([["z2", "2026-07", "2026-06-20"]]);
  });

  it("CA10: esta e as próximas avança um mês por parcela", () => {
    const z = Z();
    expect(linhas(z[1], z, { data: "2027-01-31", scope: "future" })).toEqual([
      ["z2", "2027-02", "2027-01-31"],
      ["z3", "2027-03", "2027-02-28"],
    ]);
  });

  it("CA11: data e cartão novos na mesma edição", () => {
    expect(mes(P(), { data: "2026-06-10", pagamento: "c5" })).toBe("2026-07");
  });
});

describe("só o pagamento novo", () => {
  it.each([
    ["c5", "2026-07"],
    ["c25", "2026-06"],
    ["cs", "2026-06"],
    ["pix", "2026-06"],
  ])("CA12: 2/3 para %s vai para %s", (pagamento, esperado) => {
    const z = Z();
    expect(linhas(z[1], z, { pagamento })).toEqual([["z2", esperado, "2026-05-10"]]);
    expect(linhas(P(), [P()], { pagamento })).toEqual([["p", esperado, "2026-05-10"]]);
  });

  it("CA12: a de data do mês vai para 2026-07 no C5", () => {
    expect(mes(P({ dataTransacao: "2026-06-10" }), { pagamento: "c5" })).toBe("2026-07");
  });

  it.each(["c25", "pix"])("CA13: 2/3 de 22/05 para %s vai para 2026-06", (pagamento) => {
    expect(mes(P({ dataTransacao: "2026-05-22", competencia: "2026-07" }), { pagamento })).toBe("2026-06");
  });

  it("CA14: ida e volta de cartão em esta e as próximas", () => {
    const z = Z();
    expect(meses(z[1], z, { pagamento: "c5", scope: "future" })).toEqual(["2026-07", "2026-08"]);
    const depois = [
      z[0],
      parcela(2, { cartaoId: "c5", competencia: "2026-07" }),
      parcela(3, { cartaoId: "c5", competencia: "2026-08" }),
    ] as const;
    expect(meses(depois[1], depois, { pagamento: "c20", scope: "future" })).toEqual(["2026-06", "2026-07"]);
  });

  it("CA15: parcela que já está no cartão novo não anda de novo", () => {
    const z = [parcela(1), parcela(2), parcela(3, { cartaoId: "c5", competencia: "2026-08" })] as const;
    expect(meses(z[1], z, { pagamento: "c5", scope: "future" })).toEqual(["2026-07", "2026-08"]);
  });

  it("CA16: à vista segue o pagamento novo", () => {
    expect(mes(avista(), { pagamento: "c5" })).toBe("2026-06");
    expect(mes(avista({ dataTransacao: "2026-05-25", competencia: "2026-06" }), { pagamento: "pix" })).toBe("2026-05");
  });

  it("vira o ano ao andar um mês", () => {
    const p = P({ dataTransacao: "2026-11-10", competencia: "2026-12" });
    expect(mes(p, { pagamento: "c5" })).toBe("2027-01");
  });
});

it("CA17: à vista como hoje", () => {
  const debito = avista({ meio: "deb", cartaoId: null, dataTransacao: "2026-11-12", competencia: "2026-11" });
  expect(mes(debito, { descricao: "X" })).toBe("2026-11");
  expect(mes(debito, { data: "2026-12-05" })).toBe("2026-12");
  expect(mes(avista({ dataTransacao: "2026-05-19" }), { data: "2026-05-20" })).toBe("2026-06");
});

it("linha de cartão sem cartão gravado conta como cartão sem fechamento", () => {
  expect(mes(P({ cartaoId: null }), { pagamento: "c5" })).toBe("2026-07");
});

it("fechamento inválido só impede quando há conta a fazer", () => {
  const p = P({ cartaoId: "ruim" });
  expect(mes(p, { valor: "40,00" })).toBe("2026-06");
  const erro = { ok: false, error: "Não foi possível calcular a competência." };
  expect(editar(p, [p], { data: "2026-05-11" })).toEqual(erro);
  expect(editar(p, [p], { pagamento: "c5" })).toEqual(erro);
  expect(editar(P(), [P()], { pagamento: "ruim" })).toEqual(erro);
});
