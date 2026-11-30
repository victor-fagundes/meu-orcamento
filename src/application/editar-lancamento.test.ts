import type { PGlite } from "@electric-sql/pglite";
import { eq, sql } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db";
import { cartoes, itens, lancamentos } from "@/db/schema";
import { bancoDeTeste, contaDeTeste } from "@/test/banco";
import { CABECALHO } from "../../e2e/apoio/fatura-f";
import { pdfComPaginas } from "../../e2e/apoio/pdf";
import { commitImportPdf, lerFaturaPdf } from "./import-pdf";
import { createLancamentos, deleteLancamentos, restoreLancamentos, updateLancamento } from "./lancamentos";

/** 057, com lançamentos criados pelos caminhos reais: registro à mão e fatura em PDF. */

type Linha = typeof lancamentos.$inferSelect;

let db: Db;
let client: PGlite;

beforeEach(async () => {
  ({ db, client } = await bancoDeTeste());
  for (const conta of ["a", "b"]) {
    await contaDeTeste(db, conta);
    await db.insert(itens).values([
      { id: `despesa-${conta}`, orcamentoId: conta, tipo: "V", grupo: "Outros", nome: "Outros" },
      { id: `outro-${conta}`, orcamentoId: conta, tipo: "V", grupo: "Casa", nome: "Casa" },
      { id: `arquivado-${conta}`, orcamentoId: conta, tipo: "V", grupo: "Casa", nome: "Velho", arquivado: 1 },
    ]);
  }
  await db.insert(cartoes).values([
    { id: "c20", orcamentoId: "a", apelido: "C20", diaFechamento: 20 },
    { id: "c5", orcamentoId: "a", apelido: "C5", diaFechamento: 5 },
    { id: "c25", orcamentoId: "a", apelido: "C25", diaFechamento: 25 },
    { id: "cs", orcamentoId: "a", apelido: "CS", diaFechamento: null },
    { id: "inativo", orcamentoId: "a", apelido: "Inativo", diaFechamento: 20, ativo: 0 },
    { id: "b20", orcamentoId: "b", apelido: "B20", diaFechamento: 20 },
  ]);
});

afterEach(async () => {
  await client.close();
});

async function todas(conta = "a"): Promise<Linha[]> {
  const linhas = await db.select().from(lancamentos).where(eq(lancamentos.orcamentoId, conta));
  return linhas.sort((x, y) => (x.parcelaN ?? 0) - (y.parcelaN ?? 0));
}

async function criar(extra: Partial<Parameters<typeof createLancamentos>[2]> = {}, conta = "a"): Promise<Linha[]> {
  const res = await createLancamentos(db, conta, {
    itemId: `despesa-${conta}`,
    descricao: "ZETA",
    valorBRL: "100,00",
    dataISO: "2026-05-10",
    pagamento: "c20",
    parcelas: 3,
    ...extra,
  });
  if (!res.ok) throw new Error(res.error);
  return todas(conta);
}
const criarZ = () => criar();
const avista = async (extra: Partial<Parameters<typeof createLancamentos>[2]> = {}) =>
  (await criar({ parcelas: 1, ...extra }))[0]!;

/** Importa a fatura e devolve as linhas da LOJA ZETA. */
async function importar(linhasDaFatura: string[], cartaoId = "c20"): Promise<Linha[]> {
  const leitura = await lerFaturaPdf(new Uint8Array(pdfComPaginas([[CABECALHO, ...linhasDaFatura]])).buffer);
  if (!leitura.ok) throw new Error(leitura.error);
  await commitImportPdf(db, "a", { cartaoId, rows: leitura.preview, estornoMode: "ignore" });
  return (await todas()).filter((l) => l.descricao === "LOJA ZETA");
}
const MERCADO = "10/06/2026 MERCADO ALFA 150,90";
async function criarP(cartaoId = "c20", data = "10/05/2026"): Promise<Linha> {
  const [p] = await importar([MERCADO, `${data} LOJA ZETA 02/03 33,33`], cartaoId);
  if (!p) throw new Error("sem P");
  return p;
}

type Mudanca = { descricao?: string; itemId?: string; valorBRL?: string; dataISO?: string; pagamento?: string; scope?: "one" | "future" };

function editar(linha: Linha, m: Mudanca = {}, conta = "a") {
  return updateLancamento(db, conta, {
    id: linha.id,
    itemId: linha.itemId,
    descricao: linha.descricao,
    valorBRL: (linha.valorCentavos / 100).toFixed(2),
    dataISO: linha.dataTransacao,
    pagamento: linha.meio === "cartao" ? (linha.cartaoId ?? "") : linha.meio,
    scope: "one",
    ...m,
  });
}

async function editarOk(linha: Linha, m: Mudanca = {}): Promise<void> {
  expect(await editar(linha, m)).toMatchObject({ ok: true });
}

async function atual(linha: Linha): Promise<Linha> {
  const [achada] = await db.select().from(lancamentos).where(eq(lancamentos.id, linha.id));
  if (!achada) throw new Error("linha sumiu");
  return achada;
}
/** [centavos, mês, data] */
const resumo = (l: Linha) => [l.valorCentavos, l.competencia, l.dataTransacao];
const resumos = async () => (await todas()).map(resumo);
const meses = async () => (await todas()).map((l) => l.competencia);

describe("sem mudar data nem pagamento", () => {
  it.each([
    ["c20", "10/05/2026", "2026-06", "2026-05-10"],
    ["c5", "10/05/2026", "2026-07", "2026-05-10"],
    ["cs", "10/05/2026", "2026-06", "2026-05-10"],
    ["c20", "10/06/2026", "2026-06", "2026-06-10"],
  ])("CA1: P no %s com data %s fica em %s", async (cartaoId, data, mes, iso) => {
    const p = await criarP(cartaoId, data);
    expect(resumo(p)).toEqual([3333, mes, iso]);
    await editarOk(p, { descricao: "OUTRA" });
    expect(await atual(p)).toMatchObject({ descricao: "OUTRA", competencia: mes, dataTransacao: iso });
    await editarOk(await atual(p), { itemId: "outro-a" });
    expect(await atual(p)).toMatchObject({ itemId: "outro-a", competencia: mes, dataTransacao: iso });
    await editarOk(await atual(p), { valorBRL: "40,00" });
    expect(resumo(await atual(p))).toEqual([4000, mes, iso]);
  });

  it("CA2: 05/06 de 18/05", async () => {
    const [p] = await importar([MERCADO, "18/05/2026 LOJA ZETA 05/06 20,00"]);
    expect(resumo(p!)).toEqual([2000, "2026-06", "2026-05-18"]);
    await editarOk(p!, { valorBRL: "25,00" });
    expect(resumo(await atual(p!))).toEqual([2500, "2026-06", "2026-05-18"]);
  });

  it("CA3: só esta deixa as outras idênticas", async () => {
    const z = await criarZ();
    await editarOk(z[1]!, { valorBRL: "40,00" });
    const depois = await todas();
    expect(resumo(depois[1]!)).toEqual([4000, "2026-06", "2026-05-10"]);
    expect([depois[0], depois[2]]).toEqual([z[0], z[2]]);
  });

  it("CA4: esta e as próximas mantém mês e data", async () => {
    const z = await criarZ();
    await editarOk(z[1]!, { valorBRL: "40,00", scope: "future" });
    expect(await resumos()).toEqual([
      [3334, "2026-05", "2026-05-10"],
      [4000, "2026-06", "2026-05-10"],
      [4000, "2026-07", "2026-05-10"],
    ]);
    await editarOk(z[0]!, { valorBRL: "40,00", scope: "future" });
    expect(await resumos()).toEqual([
      [4000, "2026-05", "2026-05-10"],
      [4000, "2026-06", "2026-05-10"],
      [4000, "2026-07", "2026-05-10"],
    ]);
  });

  it.each([0, 1])("CA5: 1/3 importada, a partir da posição %i", async (posicao) => {
    const z = await importar(["10/05/2026 MERCADO ALFA 150,90", "10/05/2026 LOJA ZETA 01/03 33,34"]);
    expect(z.map(resumo)).toEqual([
      [3334, "2026-05", "2026-05-10"],
      [3334, "2026-06", "2026-05-10"],
      [3334, "2026-07", "2026-05-10"],
    ]);
    await editarOk(z[posicao]!, { itemId: "outro-a", scope: "future" });
    const depois = (await todas()).filter((l) => l.descricao === "LOJA ZETA");
    expect(depois.map(resumo)).toEqual(z.map(resumo));
    expect(depois.map((l) => l.itemId === "outro-a")).toEqual([0, 1, 2].map((i) => i >= posicao));
  });

  it("CA6: parcela com data própria não é puxada", async () => {
    const z = await criarZ();
    await editarOk(z[1]!, { dataISO: "2026-08-15" });
    await editarOk(z[0]!, { itemId: "outro-a", scope: "future" });
    expect(await resumos()).toEqual([
      [3334, "2026-05", "2026-05-10"],
      [3334, "2026-08", "2026-08-15"],
      [3334, "2026-07", "2026-05-10"],
    ]);
  });

  it("CA7: fechamento mudado depois não move", async () => {
    const z = await criarZ();
    const compra = await avista({ descricao: "À VISTA" });
    await db.update(cartoes).set({ diaFechamento: 5 }).where(eq(cartoes.id, "c20"));
    await editarOk(z[1]!, { descricao: "X" });
    await editarOk(compra, { descricao: "Y" });
    expect((await atual(z[1]!)).competencia).toBe("2026-06");
    expect((await atual(compra)).competencia).toBe("2026-05");
  });
});

describe("data nova", () => {
  it.each([
    ["c20", "2026-05-11", "2026-05"],
    ["c20", "2026-05-20", "2026-06"],
    ["c20", "2026-06-10", "2026-06"],
    ["c20", "2026-12-25", "2027-01"],
    ["c5", "2026-05-11", "2026-06"],
    ["cs", "2026-05-11", "2026-05"],
  ])("CA8: P no %s com %s vai para %s", async (cartaoId, dataISO, mes) => {
    const p = await criarP(cartaoId);
    await editarOk(p, { dataISO });
    expect(resumo(await atual(p))).toEqual([3333, mes, dataISO]);
  });

  it("CA9: só esta", async () => {
    const z = await criarZ();
    await editarOk(z[1]!, { dataISO: "2026-06-20" });
    const depois = await todas();
    expect(depois[1]!.competencia).toBe("2026-07");
    expect([depois[0], depois[2]]).toEqual([z[0], z[2]]);
  });

  it("CA10: esta e as próximas", async () => {
    const z = await criarZ();
    await editarOk(z[1]!, { dataISO: "2027-01-31", scope: "future" });
    const depois = await todas();
    expect(depois.slice(1).map((l) => [l.competencia, l.dataTransacao])).toEqual([
      ["2027-02", "2027-01-31"],
      ["2027-03", "2027-02-28"],
    ]);
    expect(depois[0]).toEqual(z[0]);
  });

  it("CA11: data e cartão novos", async () => {
    const p = await criarP();
    await editarOk(p, { dataISO: "2026-06-10", pagamento: "c5" });
    expect((await atual(p)).competencia).toBe("2026-07");
  });
});

describe("só o pagamento novo", () => {
  it.each([
    ["c5", "2026-07"],
    ["c25", "2026-06"],
    ["cs", "2026-06"],
    ["pix", "2026-06"],
  ])("CA12: para %s vai para %s", async (pagamento, mes) => {
    const p = await criarP();
    await editarOk(p, { pagamento });
    expect(resumo(await atual(p))).toEqual([3333, mes, "2026-05-10"]);
    await db.delete(lancamentos);
    const z = await criarZ();
    await editarOk(z[1]!, { pagamento });
    expect(resumo(await atual(z[1]!))).toEqual([3333, mes, "2026-05-10"]);
  });

  it("CA12: a de data do mês no C5", async () => {
    const p = await criarP("c20", "10/06/2026");
    await editarOk(p, { pagamento: "c5" });
    expect((await atual(p)).competencia).toBe("2026-07");
  });

  it.each(["c25", "pix"])("CA13: 2/3 de 22/05 para %s", async (pagamento) => {
    const z = await criar({ dataISO: "2026-05-22" });
    expect(await meses()).toEqual(["2026-06", "2026-07", "2026-08"]);
    await editarOk(z[1]!, { pagamento });
    expect((await atual(z[1]!)).competencia).toBe("2026-06");
  });

  it("CA14: ida e volta", async () => {
    const z = await criarZ();
    await editarOk(z[1]!, { pagamento: "c5", scope: "future" });
    expect(await meses()).toEqual(["2026-05", "2026-07", "2026-08"]);
    await editarOk(await atual(z[1]!), { pagamento: "c20", scope: "future" });
    expect(await meses()).toEqual(["2026-05", "2026-06", "2026-07"]);
  });

  it("CA15: a 3/3 que já está no C5 não anda de novo", async () => {
    const z = await criarZ();
    await editarOk(z[2]!, { pagamento: "c5" });
    expect(await meses()).toEqual(["2026-05", "2026-06", "2026-08"]);
    await editarOk(z[1]!, { pagamento: "c5", scope: "future" });
    expect(await meses()).toEqual(["2026-05", "2026-07", "2026-08"]);
  });

  it("CA16: à vista", async () => {
    const compra = await avista();
    await editarOk(compra, { pagamento: "c5" });
    expect((await atual(compra)).competencia).toBe("2026-06");
    await db.delete(lancamentos);
    const outra = await avista({ dataISO: "2026-05-25" });
    expect(outra.competencia).toBe("2026-06");
    await editarOk(outra, { pagamento: "pix" });
    expect((await atual(outra)).competencia).toBe("2026-05");
  });
});

describe("à vista e criação, como hoje", () => {
  it("CA17: débito e cartão", async () => {
    const debito = await avista({ pagamento: "deb", valorBRL: "186,40", dataISO: "2026-11-12" });
    await editarOk(debito, { descricao: "X" });
    expect(resumo(await atual(debito))).toEqual([18640, "2026-11", "2026-11-12"]);
    await editarOk(debito, { dataISO: "2026-12-05" });
    expect((await atual(debito)).competencia).toBe("2026-12");
    await db.delete(lancamentos);
    const compra = await avista({ dataISO: "2026-05-19" });
    expect(compra.competencia).toBe("2026-05");
    await editarOk(compra, { dataISO: "2026-05-20" });
    expect((await atual(compra)).competencia).toBe("2026-06");
  });

  it("CA18: criar Z", async () => {
    expect((await criarZ()).map(resumo)).toEqual([
      [3334, "2026-05", "2026-05-10"],
      [3333, "2026-06", "2026-05-10"],
      [3333, "2026-07", "2026-05-10"],
    ]);
  });
});

describe("recusas", () => {
  it.each(["one", "future"] as const)("CA19: lançamento de outra conta, %s", async (scope) => {
    const antes = await criar({ pagamento: "b20" }, "b");
    const recusa = await editar(antes[1]!, { itemId: "despesa-a", pagamento: "c20", valorBRL: "1,00", scope });
    expect(recusa).toMatchObject({ ok: false, code: "nao_encontrado" });
    expect(recusa).toEqual(await editar({ ...antes[1]!, id: "nao-existe" }, { itemId: "despesa-a", pagamento: "c20", scope }));
    expect(await todas("b")).toEqual(antes);
  });

  it("CA20: item ou cartão de outra conta não é encontrado", async () => {
    const z = await criarZ();
    expect(await editar(z[1]!, { itemId: "despesa-b" })).toMatchObject({ ok: false, code: "nao_encontrado" });
    expect(await editar(z[1]!, { pagamento: "b20" })).toMatchObject({ ok: false, code: "nao_encontrado" });
    expect(await editar(z[1]!, { pagamento: "b20", itemId: "arquivado-a" })).toMatchObject({ ok: false, code: "nao_encontrado" });
    expect(await todas()).toEqual(z);
  });

  it("CA20: arquivado ou inativo diferente do que a linha tem", async () => {
    const z = await criarZ();
    const porItem = await editar(z[1]!, { itemId: "arquivado-a" });
    const porCartao = await editar(z[1]!, { pagamento: "inativo" });
    for (const recusa of [porItem, porCartao]) {
      expect(recusa.ok).toBe(false);
      expect(recusa).not.toHaveProperty("code", "nao_encontrado");
    }
    expect(await todas()).toEqual(z);
  });

  it("CA20: manter o item arquivado e o cartão inativo da linha é permitido", async () => {
    const p = await criarP();
    await db.update(itens).set({ arquivado: 1 }).where(eq(itens.id, p.itemId));
    await db.update(cartoes).set({ ativo: 0 }).where(eq(cartoes.id, "c20"));
    await editarOk(p, { valorBRL: "40,00" });
    expect(await atual(p)).toMatchObject({ valorCentavos: 4000, competencia: "2026-06", itemId: p.itemId, cartaoId: "c20" });
  });

  it("CA20: o mesmo em esta e as próximas", async () => {
    const z = await criarZ();
    await db.update(itens).set({ arquivado: 1 }).where(eq(itens.id, "despesa-a"));
    await db.update(cartoes).set({ ativo: 0 }).where(eq(cartoes.id, "c20"));
    await editarOk(z[1]!, { valorBRL: "40,00", scope: "future" });
    expect((await resumos()).slice(1)).toEqual([
      [4000, "2026-06", "2026-05-10"],
      [4000, "2026-07", "2026-05-10"],
    ]);
  });
});

it("a edição devolve o mês da parcela aberta (R8)", async () => {
  const z = await criarZ();
  expect(await editar(z[1]!, { valorBRL: "40,00", scope: "future" })).toEqual({ ok: true, affected: 2, competencia: "2026-06" });
  expect(await editar(z[1]!, { dataISO: "2026-05-11" })).toEqual({ ok: true, affected: 1, competencia: "2026-05" });
});

it("CA23: falha na segunda parcela não grava nenhuma", async () => {
  const z = await criarZ();
  await db.execute(sql`
    CREATE FUNCTION falha() RETURNS trigger AS $$
    BEGIN
      IF NEW.parcela_n = 3 THEN RAISE EXCEPTION 'falha forçada'; END IF;
      RETURN NEW;
    END $$ LANGUAGE plpgsql`);
  await db.execute(sql`CREATE TRIGGER falha BEFORE UPDATE ON lancamentos FOR EACH ROW EXECUTE FUNCTION falha()`);
  await expect(editar(z[1]!, { valorBRL: "40,00", scope: "future" })).rejects.toThrow();
  expect(await todas()).toEqual(z);
  await db.execute(sql`DROP TRIGGER falha ON lancamentos`);
  await editarOk(z[1]!, { valorBRL: "40,00", scope: "future" });
  expect((await todas()).map((l) => l.valorCentavos)).toEqual([3334, 4000, 4000]);
});

describe("excluir", () => {
  it.each(["one", "future", "all"] as const)("CA24: lançamento de outra conta, %s", async (scope) => {
    const antes = await criar({ pagamento: "b20" }, "b");
    const recusa = await deleteLancamentos(db, "a", { id: antes[1]!.id, scope });
    expect(recusa).toMatchObject({ ok: false, code: "nao_encontrado" });
    expect(recusa).toEqual(await deleteLancamentos(db, "a", { id: "nao-existe", scope }));
    expect(await todas("b")).toEqual(antes);
  });

  it.each([
    ["one", 1],
    ["future", 2],
    ["all", 3],
  ] as const)("CA24: o próprio, %s, sai e volta igual ao desfazer", async (scope, quantidade) => {
    const z = await criarZ();
    const res = await deleteLancamentos(db, "a", { id: z[1]!.id, scope });
    if (!res.ok) throw new Error(res.error);
    expect(res.count).toBe(quantidade);
    expect(await todas()).toHaveLength(3 - quantidade);
    expect(await restoreLancamentos(db, "a", res.removed)).toEqual({ ok: true, count: quantidade });
    const semAtualizacao = (l: Linha) => ({ ...l, updatedAt: null });
    expect((await todas()).map(semAtualizacao)).toEqual(z.map(semAtualizacao));
  });
});
