import type { PGlite } from "@electric-sql/pglite";
import { and, eq } from "drizzle-orm";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { Db } from "@/db";
import { itens, lancamentos, orcamentos, planos, user } from "@/db/schema";
import { bancoDeTeste, contaDeTeste } from "@/test/banco";
import { loadAlertasMes } from "./alertas-mes";
import { lerAno } from "./ano";
import { applyExamplePlans } from "./catalog";
import { exportOrcamentoCsv, exportOrcamentoJson } from "./export-orcamento";
import { importVfPlano } from "./import-planilha";
import { reconcileTabNameDuplicates } from "./item-unico";
import { createItem } from "./itens";
import { copiarAnoDeTodos, copiarAnoDoItem, lerPlanos, updateItemPlano } from "./plano";

/** Plano por ano e cópia do ano anterior (059). */

const ALUGUEL = [...Array<number>(11).fill(180000), 190000];
const SALARIO = Array<number>(12).fill(650000);
const ZEROS = Array<number>(12).fill(0);
const JANEIRO = [200000, ...ZEROS.slice(1)];
const HOJE = "2027-01-15";
const soma = (plano: readonly number[] | undefined) => (plano ?? []).reduce((s, v) => s + v, 0);
const reais = (plano: readonly number[]) =>
  plano.map((c) => `${Math.trunc(c / 100)},${String(c % 100).padStart(2, "0")}`);

let db: Db;
let client: PGlite;

async function item(id: string, tipo = "F", orcamentoId = "a", extra: Partial<typeof itens.$inferInsert> = {}) {
  await db.insert(itens).values({ id, orcamentoId, tipo, grupo: "Moradia", nome: id, ...extra });
}

async function gravar(itemId: string, ano: number, plano: number[]) {
  await db.insert(planos).values({ itemId, ano, valoresJson: JSON.stringify(plano) });
}

async function ler(itemId: string, ano: number, orcamentoId = "a"): Promise<number[]> {
  return (await lerPlanos(db, orcamentoId, ano)).get(itemId) ?? ZEROS;
}

async function gasto(id: string, itemId: string, competencia: string, valorCentavos: number) {
  await db.insert(lancamentos).values({
    id,
    orcamentoId: "a",
    itemId,
    descricao: "x",
    valorCentavos,
    dataTransacao: `${competencia}-10`,
    competencia,
    meio: "pix",
  });
}

async function falharEm(itemId: string) {
  await client.exec(`
    CREATE FUNCTION falha() RETURNS trigger AS $corpo$
    BEGIN IF NEW.item_id = '${itemId}' THEN RAISE EXCEPTION 'falha'; END IF; RETURN NEW; END $corpo$ LANGUAGE plpgsql;
    CREATE TRIGGER falha BEFORE INSERT OR UPDATE ON planos FOR EACH ROW EXECUTE FUNCTION falha();
  `);
}

beforeAll(async () => {
  ({ db, client } = await bancoDeTeste());
});

beforeEach(async () => {
  vi.useFakeTimers({ now: new Date("2027-01-15T12:00:00Z"), toFake: ["Date"] });
  await db.delete(lancamentos);
  await db.delete(user);
  await contaDeTeste(db, "a");
  await contaDeTeste(db, "b");
  await item("aluguel", "F", "a", { nome: "Aluguel" });
  await item("salario", "R", "a", { nome: "Salário" });
  await item("mercado", "V", "a", { nome: "Mercado" });
  await gravar("aluguel", 2026, ALUGUEL);
  await gravar("salario", 2026, SALARIO);
});

afterEach(async () => {
  vi.useRealTimers();
  await client.exec("DROP TRIGGER IF EXISTS falha ON planos; DROP FUNCTION IF EXISTS falha();");
});

describe("plano por ano", () => {
  it("CA2: salvar janeiro de 2027 não muda 2026", async () => {
    const alertasAntes = await loadAlertasMes(db, "a", "2026-01");
    const anoAntes = await lerAno(db, "a", "2026", HOJE);
    expect(await updateItemPlano(db, "a", "aluguel", 2027, reais(JANEIRO))).toEqual({ ok: true });
    expect(await ler("aluguel", 2026)).toEqual(ALUGUEL);
    expect(await ler("aluguel", 2027)).toEqual(JANEIRO);
    expect(await loadAlertasMes(db, "a", "2026-01")).toEqual(alertasAntes);
    expect(await lerAno(db, "a", "2026", HOJE)).toEqual(anoAntes);
  });

  it("CA2: o alerta usa o plano do ano do mês aberto", async () => {
    await gasto("l1", "aluguel", "2026-01", 190000);
    await gasto("l2", "aluguel", "2027-01", 190000);
    await updateItemPlano(db, "a", "aluguel", 2027, reais(Array<number>(12).fill(1000000)));
    expect((await loadAlertasMes(db, "a", "2026-01")).alertas.length).toBeGreaterThan(0);
    expect((await loadAlertasMes(db, "a", "2027-01")).alertas).toEqual([]);
  });

  it("CA4: o planejado do Ano é o do ano aberto; arquivado só onde tem plano", async () => {
    const linha = async (ano: string) =>
      (await lerAno(db, "a", ano, HOJE)).planejado.find((l) => l.id === "item:aluguel");
    expect(soma((await linha("2026"))?.valores)).toBe(2170000);
    expect((await linha("2027"))?.valores).toEqual(ZEROS);
    await db.update(itens).set({ arquivado: 1 }).where(eq(itens.id, "aluguel"));
    expect(soma((await linha("2026"))?.valores)).toBe(2170000);
    expect(await linha("2027")).toBeUndefined();
  });
});

describe("copiar no item", () => {
  it("CA5: copia os 12 valores e não muda 2026 nem outro item", async () => {
    expect(await copiarAnoDoItem(db, "a", "aluguel", 2027)).toEqual({ ok: true, plano: ALUGUEL });
    expect(soma(await ler("aluguel", 2027))).toBe(2170000);
    expect(await ler("aluguel", 2026)).toEqual(ALUGUEL);
    expect(await ler("salario", 2027)).toEqual(ZEROS);
  });

  it("CA6: sem plano no ano anterior, nada muda; não busca ano mais antigo", async () => {
    expect(await copiarAnoDoItem(db, "a", "mercado", 2027)).toMatchObject({ ok: false, code: "nada" });
    expect(await copiarAnoDoItem(db, "a", "aluguel", 2028)).toMatchObject({ ok: false, code: "nada" });
    expect(await ler("mercado", 2027)).toEqual(ZEROS);
    expect(await ler("aluguel", 2028)).toEqual(ZEROS);
  });

  it("CA7: pede confirmação; confirmado copia; copiar de novo não pergunta", async () => {
    await gravar("aluguel", 2027, JANEIRO);
    expect(await copiarAnoDoItem(db, "a", "aluguel", 2027)).toMatchObject({ ok: false, code: "confirmar" });
    expect(await ler("aluguel", 2027)).toEqual(JANEIRO);
    expect(await copiarAnoDoItem(db, "a", "aluguel", 2027, true)).toEqual({ ok: true, plano: ALUGUEL });
    expect(await copiarAnoDoItem(db, "a", "aluguel", 2027)).toEqual({ ok: true, plano: ALUGUEL });
    expect(soma(await ler("aluguel", 2027))).toBe(2170000);
  });

  it("CA9: falha ao gravar não muda nada", async () => {
    await falharEm("aluguel");
    await expect(copiarAnoDoItem(db, "a", "aluguel", 2027)).rejects.toThrow();
    expect(await ler("aluguel", 2027)).toEqual(ZEROS);
  });

  it("CA17: item de outra conta ou arquivado não é encontrado", async () => {
    const naoEncontrado = { ok: false, code: "nao_encontrado", error: "Item não encontrado." };
    expect(await copiarAnoDoItem(db, "b", "aluguel", 2027)).toEqual(naoEncontrado);
    expect(await updateItemPlano(db, "b", "aluguel", 2027, reais(SALARIO))).toEqual(naoEncontrado);
    await db.update(itens).set({ arquivado: 1 }).where(eq(itens.id, "aluguel"));
    expect(await copiarAnoDoItem(db, "a", "aluguel", 2027)).toEqual(naoEncontrado);
    expect(await ler("aluguel", 2027)).toEqual(ZEROS);
  });
});

describe("copiar tudo", () => {
  it("CA10: soma 9970000; arquivado e zerado ficam fora, mesmo com parcela em 2027", async () => {
    await item("velho", "F", "a", { arquivado: 1 });
    await gravar("velho", 2026, SALARIO);
    await gasto("p", "mercado", "2027-01", 100);
    expect((await lerAno(db, "a", "2027", HOJE)).podeCopiar).toBe(true);
    expect(await copiarAnoDeTodos(db, "a", 2027)).toEqual({ itens: 2 });
    expect(soma(await ler("aluguel", 2027)) + soma(await ler("salario", 2027))).toBe(9970000);
    expect(await ler("mercado", 2027)).toEqual(ZEROS);
    expect(await ler("velho", 2027)).toEqual(ZEROS);
    expect((await lerAno(db, "a", "2027", HOJE)).podeCopiar).toBe(false);
  });

  it("CA10: plano gravado em zero no ano também recebe a cópia", async () => {
    await gravar("aluguel", 2027, ZEROS);
    expect(await copiarAnoDeTodos(db, "a", 2027)).toEqual({ itens: 2 });
    expect(await ler("aluguel", 2027)).toEqual(ALUGUEL);
  });

  it("CA11: sem botão com plano no ano ou sem plano no anterior; item já com plano não é tocado", async () => {
    await gravar("aluguel", 2027, JANEIRO);
    expect((await lerAno(db, "a", "2027", HOJE)).podeCopiar).toBe(false);
    expect((await lerAno(db, "a", "2026", HOJE)).podeCopiar).toBe(false);
    expect((await lerAno(db, "a", "2030", HOJE)).podeCopiar).toBe(false);
    expect(await copiarAnoDeTodos(db, "a", 2027)).toEqual({ itens: 1 });
    expect(await ler("aluguel", 2027)).toEqual(JANEIRO);
    expect(await ler("salario", 2027)).toEqual(SALARIO);
  });

  it("CA12: falha no meio não grava nenhum item", async () => {
    await falharEm("salario");
    await expect(copiarAnoDeTodos(db, "a", 2027)).rejects.toThrow();
    expect((await lerPlanos(db, "a", 2027)).size).toBe(0);
  });

  it("CA17: copiar tudo em B não toca A; excluir a conta apaga os planos dela", async () => {
    expect(await copiarAnoDeTodos(db, "b", 2027)).toEqual({ itens: 0 });
    expect((await lerPlanos(db, "a", 2027)).size).toBe(0);
    await db.delete(user).where(eq(user.id, "user-a"));
    expect(await db.select().from(planos)).toEqual([]);
    expect(await db.select().from(orcamentos).where(eq(orcamentos.id, "a"))).toEqual([]);
  });
});

describe("outras entradas", () => {
  it("CA13: a planilha muda só o ano atual", async () => {
    const r = await importVfPlano(db, "a", [
      ["Tipo", "Categoria", "Item", "Janeiro", "Fevereiro", "Março", "Abril"],
      ["Despesas Fixas", "Moradia", "Aluguel", "1.000,50", "", "", ""],
    ]);
    expect(r.imported).toBe(1);
    expect(await ler("aluguel", 2027)).toEqual([100050, ...ZEROS.slice(1)]);
    expect(await ler("aluguel", 2026)).toEqual(ALUGUEL);
  });

  it("CA13: item novo da planilha nasce no ano atual", async () => {
    const r = await importVfPlano(
      db,
      "a",
      [
        ["Tipo", "Categoria", "Item", "Janeiro", "Fevereiro", "Março", "Abril"],
        ["Despesas Fixas", "Moradia", "Condomínio", "500,00", "", "", ""],
      ],
      { createItems: true },
    );
    expect(r.itemsCreated).toBe(1);
    const [novo] = await db.select().from(itens).where(eq(itens.nome, "Condomínio"));
    expect(await ler(novo!.id, 2027)).toEqual([50000, ...ZEROS.slice(1)]);
    expect(await ler(novo!.id, 2026)).toEqual(ZEROS);
  });

  it("CA13: item novo com plano e dados de exemplo gravam no ano atual", async () => {
    const novo = await createItem(db, "a", { tipo: "F", grupo: "Moradia", nome: "Luz", planoMensalBRL: 49.9 });
    if (!novo.ok) throw new Error(novo.error);
    expect(await ler(novo.id, 2027)).toEqual(Array<number>(12).fill(4990));
    expect(await ler(novo.id, 2026)).toEqual(ZEROS);

    const antes = await db.select().from(planos).where(eq(planos.ano, 2026));
    expect(await applyExamplePlans(db, "b")).toBe(12);
    expect((await lerPlanos(db, "b", 2027)).size).toBe(12);
    expect(await db.select().from(planos).where(eq(planos.ano, 2026))).toEqual(antes);
  });

  it("CA13: na virada, o ano atual é o de Brasília", async () => {
    vi.setSystemTime(new Date("2027-01-01T01:00:00Z"));
    const novo = await createItem(db, "a", { tipo: "F", grupo: "Moradia", nome: "Gás", planoMensalBRL: 10 });
    if (!novo.ok) throw new Error(novo.error);
    expect(soma(await ler(novo.id, 2026))).toBe(12000);
    expect(await ler(novo.id, 2027)).toEqual(ZEROS);
  });

  it("CA14: a fusão da 022 funde ano a ano", async () => {
    const mensal = (valor: number) => Array<number>(12).fill(valor);
    await db.delete(planos).where(and(eq(planos.itemId, "aluguel"), eq(planos.ano, 2026)));
    await gravar("aluguel", 2026, mensal(180000));
    await item("extra", "F", "a", { grupo: "Despesas Fixas", nome: "Aluguel" });
    await gravar("extra", 2027, mensal(100000));
    await gravar("extra", 2026, mensal(1));
    await reconcileTabNameDuplicates(db, "a");
    expect(await ler("aluguel", 2026)).toEqual(mensal(180000));
    expect(await ler("aluguel", 2027)).toEqual(mensal(100000));
    const [extra] = await db.select().from(itens).where(eq(itens.id, "extra"));
    expect(extra!.arquivado).toBe(1);
  });

  it("CA15: exportar traz o ano atual e todos os anos, em centavos", async () => {
    await copiarAnoDoItem(db, "a", "aluguel", 2027);
    const json = await exportOrcamentoJson(db, "a");
    if (!json.ok) throw new Error(json.error);
    const dados = JSON.parse(json.content) as {
      itens: { id: string; planoCentavos: number[]; planosPorAno: Record<string, number[]> }[];
    };
    const aluguel = dados.itens.find((i) => i.id === "aluguel")!;
    expect(soma(aluguel.planoCentavos)).toBe(2170000);
    expect(aluguel.planosPorAno).toEqual({ "2026": ALUGUEL, "2027": ALUGUEL });
    const csv = await exportOrcamentoCsv(db, "a");
    if (!csv.ok) throw new Error(csv.error);
    expect(csv.content).toContain("id,tipo,grupo,nome,planoCentavos,arquivado,divida,planosPorAno");
    expect(csv.content).toContain(`2026:${ALUGUEL.join("|")};2027:${ALUGUEL.join("|")}`);
  });

  it("CA15: plano só em 2026 já é movimento", async () => {
    expect((await exportOrcamentoJson(db, "a")).ok).toBe(true);
    expect((await exportOrcamentoJson(db, "b")).ok).toBe(false);
  });
});
