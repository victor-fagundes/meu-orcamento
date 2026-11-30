import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";
import { avaliarPublicacoes } from "../../scripts/plano-059.mjs";

/** Guardas da 059: a coluna antiga fica sem uso, e a conferência da publicação acusa o que não confirma. */

function arquivos(pasta: string): string[] {
  return readdirSync(pasta, { withFileTypes: true }).flatMap((e) => {
    const caminho = path.join(pasta, e.name);
    if (e.isDirectory()) return arquivos(caminho);
    return /\.tsx?$/.test(e.name) && !/\.test\.ts$/.test(e.name) ? [caminho] : [];
  });
}

it("nenhum código lê nem grava o plano sem ano", () => {
  const raiz = path.join(process.cwd(), "src");
  const usam = arquivos(raiz).filter((arquivo) => /planoSemAno|plano_centavos_json/.test(readFileSync(arquivo, "utf8")));
  // schema.ts declara a coluna; pglite.ts cria a tabela local.
  expect(usam.map((a) => path.relative(raiz, a).replace(/\\/g, "/")).sort()).toEqual(["db/pglite.ts", "db/schema.ts"]);
});

it("garantia 2: só confirma se todo merge virou publicação de produção", () => {
  const ok = { pr: 10, merge: "09d2cf2", publicacao: "x", alvo: "production" };
  expect(avaliarPublicacoes([ok, { ...ok, pr: 9 }])).toEqual([]);
  expect(avaliarPublicacoes([ok, { ...ok, pr: 9, alvo: null }])).toEqual([
    "PR 9: o merge 09d2cf2 não virou publicação de produção",
  ]);
  expect(avaliarPublicacoes([{ ...ok, alvo: "preview" }])).toHaveLength(1);
  expect(avaliarPublicacoes([{ ...ok, publicacao: null, alvo: null }])).toHaveLength(1);
  expect(avaliarPublicacoes([])).toEqual(["nenhum PR juntado foi encontrado"]);
});
