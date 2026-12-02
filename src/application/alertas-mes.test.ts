import type { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { formatarBRL } from "@meu-orcamento/design-system";
import type { Db } from "@/db";
import { itens, lancamentos, planos } from "@/db/schema";
import { bancoDeTeste, contaDeTeste } from "@/test/banco";
import { loadAlertasMes } from "./alertas-mes";

let db: Db;
let client: PGlite;

async function categoria(conta: string, tipo: string, grupo: string, plano: number, gasto: number) {
  const id = `${conta}-${tipo}-${grupo}`;
  await db.insert(itens).values({ id, orcamentoId: conta, tipo, grupo, nome: "Item" });
  await db.insert(planos).values({ itemId: id, ano: 2026, valoresJson: JSON.stringify(Array.from({ length: 12 }, () => plano)) });
  if (gasto === 0) return;
  await db.insert(lancamentos).values({
    id: `l-${id}`,
    orcamentoId: conta,
    itemId: id,
    descricao: "Teste",
    valorCentavos: gasto,
    dataTransacao: "2026-11-10",
    competencia: "2026-11",
    meio: "pix",
  });
}

beforeEach(async () => {
  ({ db, client } = await bancoDeTeste());
  await contaDeTeste(db, "a");
  await contaDeTeste(db, "b");
});

afterEach(async () => {
  await client.close();
});

describe("alertas do mês (062)", () => {
  it("CA9: soma por tipo e categoria; só uma Lazer em alerta, sem o tipo", async () => {
    await categoria("a", "F", "Lazer", 10000, 10100);
    await categoria("a", "V", "Lazer", 50000, 100);
    await categoria("a", "V", "Mercado", 10000, 8500);
    const { alertas } = await loadAlertasMes(db, "a", "2026-11");
    expect(alertas.map((a) => a.msg)).toEqual([
      `Lazer estourou em ${formatarBRL(100)}.`,
      "Mercado passou de 80% do planejado.",
    ]);
  });

  it("CA9: duas Lazer em alerta, cada uma com o seu tipo", async () => {
    await categoria("a", "F", "Lazer", 10000, 10100);
    await categoria("a", "V", "Lazer", 10000, 9000);
    const { alertas } = await loadAlertasMes(db, "a", "2026-11");
    expect(alertas.map((a) => a.msg)).toEqual([
      "As despesas do mês passaram de 80% do planejado.",
      `Lazer (Fixas) estourou em ${formatarBRL(100)}.`,
      "Lazer (Variáveis) passou de 80% do planejado.",
    ]);
  });

  it("receita com o mesmo nome não conta como repetição nem alerta", async () => {
    await categoria("a", "R", "Aluguel", 10000, 20000);
    await categoria("a", "F", "Aluguel", 10000, 9000);
    await categoria("a", "V", "Folga", 90000, 0);
    const { alertas } = await loadAlertasMes(db, "a", "2026-11");
    expect(alertas.map((a) => a.msg)).toEqual(["Aluguel passou de 80% do planejado."]);
  });

  it("CA16: não traz categoria nem gasto de outra conta", async () => {
    await categoria("a", "V", "Lazer", 10000, 100);
    await categoria("b", "F", "Lazer", 10000, 20000);
    expect((await loadAlertasMes(db, "a", "2026-11")).alertas).toEqual([]);
    expect((await loadAlertasMes(db, "b", "2026-11")).alertas.map((a) => a.msg)).toEqual([
      `As despesas do mês estouraram em ${formatarBRL(10000)}.`,
      `Lazer estourou em ${formatarBRL(10000)}.`,
    ]);
  });
});
