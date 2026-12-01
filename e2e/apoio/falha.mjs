/**
 * Faz falhar a leitura de um mês no banco local. Carregado só por `playwright.mes.config.ts`.
 * FALHA_DE_TESTE aponta para um arquivo com o mês que falha ("2099-12"); vazio, nada falha.
 * Com NODE_ENV=production nada falha, mesmo com a variável definida.
 */
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
// O Next aceita um só --import: o relógio vem junto.
import "./relogio.mjs";

const arquivo = process.env.FALHA_DE_TESTE;

if (arquivo && process.env.NODE_ENV !== "production") {
  const mesQueFalha = () => {
    try {
      return readFileSync(arquivo, "utf8").trim();
    } catch {
      return "";
    }
  };
  const consultar = PGlite.prototype.query;
  PGlite.prototype.query = function query(sql, params, opcoes) {
    const mes = process.env.NODE_ENV === "production" ? "" : mesQueFalha();
    if (mes && Array.isArray(params) && params.includes(mes)) return Promise.reject(new Error("falha de teste"));
    return consultar.call(this, sql, params, opcoes);
  };
}
