import { readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import type { Db } from "@/db";
import * as schema from "@/db/schema";

export const MIGRACOES = ["0000_deep_malice.sql", "0001_categorias.sql", "0002_planos.sql", "0003_tema.sql"];

/** Banco em memória com as migrações do projeto. Só para testes. */
export async function bancoDeTeste(): Promise<{ db: Db; client: PGlite }> {
  const client = new PGlite();
  for (const arquivo of MIGRACOES) {
    const sql = readFileSync(path.join(process.cwd(), "drizzle", arquivo), "utf8");
    await client.exec(sql);
  }
  return { db: drizzle({ client, schema }) as unknown as Db, client };
}

export async function contaDeTeste(db: Db, id: string): Promise<void> {
  await db.insert(schema.user).values({
    id: `user-${id}`,
    name: id,
    email: `${id}@test.local`,
    emailVerified: true,
  });
  await db.insert(schema.orcamentos).values({ id, userId: `user-${id}` });
}
