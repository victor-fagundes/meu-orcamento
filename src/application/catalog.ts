import { count, eq } from "drizzle-orm";
import { garantirCategoriaAtiva } from "@/application/categorias";
import type { Db } from "@/db";
import { itens } from "@/db/schema";
import {
  buildCatalogSeeds,
  EXAMPLE_PLANS_BRL,
  planoJsonFromBRL,
} from "@/domain/catalog";
import { validarNomeCategoria } from "@/domain/categorias";
import { anoDeBrasilia } from "@/domain/hoje";
import { parsePlanoFromJson } from "@/domain/plano";
import { gravarPlanoDoItem } from "./plano";

export async function seedCatalog(db: Db, orcamentoId: string): Promise<number> {
  const seeds = buildCatalogSeeds();
  const grupos = new Map<string, { tipo: (typeof seeds)[number]["tipo"]; grupo: string }>();
  for (const seed of seeds) {
    grupos.set(`${seed.tipo}|${seed.grupo}`, { tipo: seed.tipo, grupo: seed.grupo });
  }
  for (const grupo of grupos.values()) {
    const nome = validarNomeCategoria(grupo.grupo);
    if (!nome.ok) throw new Error(nome.error);
    const categoria = await garantirCategoriaAtiva(db, orcamentoId, grupo.tipo, nome.nome);
    if (!categoria.ok) throw new Error(categoria.error);
  }
  const rows = seeds.map((s) => ({
    id: crypto.randomUUID(),
    orcamentoId,
    tipo: s.tipo,
    grupo: s.grupo,
    nome: s.nome,
    arquivado: 0,
    divida: s.divida ? 1 : 0,
  }));
  // insert em lotes para PGlite
  const chunk = 40;
  for (let i = 0; i < rows.length; i += chunk) {
    await db.insert(itens).values(rows.slice(i, i + chunk));
  }
  return rows.length;
}

/** Garante catálogo se orçamento ficou sem itens (signup antigo / falha). */
export async function ensureCatalog(db: Db, orcamentoId: string): Promise<void> {
  const [row] = await db
    .select({ n: count() })
    .from(itens)
    .where(eq(itens.orcamentoId, orcamentoId));
  if ((row?.n ?? 0) === 0) {
    await seedCatalog(db, orcamentoId);
  }
}

export async function applyExamplePlans(db: Db, orcamentoId: string): Promise<number> {
  await ensureCatalog(db, orcamentoId);
  const all = await db.select().from(itens).where(eq(itens.orcamentoId, orcamentoId));
  const ano = anoDeBrasilia();
  let updated = 0;
  for (const item of all) {
    const key = `${item.tipo}|${item.grupo}|${item.nome}`;
    const brl = EXAMPLE_PLANS_BRL[key];
    if (brl == null) continue;
    await gravarPlanoDoItem(db, item.id, ano, parsePlanoFromJson(planoJsonFromBRL(brl)));
    updated += 1;
  }
  return updated;
}
