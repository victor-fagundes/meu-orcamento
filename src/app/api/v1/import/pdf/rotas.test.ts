import type { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Db } from "@/db";
import { cartoes, itens, lancamentos } from "@/db/schema";
import { lerFaturaPdf } from "@/application/import-pdf";
import { bancoDeTeste, contaDeTeste } from "@/test/banco";
import { CABECALHO, FATURA_F } from "../../../../../../e2e/apoio/fatura-f";
import { pdfComPaginas } from "../../../../../../e2e/apoio/pdf";

const sessao = vi.hoisted(() => ({ requireApiSession: vi.fn() }));
vi.mock("@/lib/api-session", () => ({
  requireApiSession: sessao.requireApiSession,
  isApiError: (r: unknown) => r instanceof Response,
}));

import { POST as comparar } from "./comparar/route";
import { POST as confirmar } from "./confirm/route";
import { POST as ler } from "./parse/route";

let db: Db;
let client: PGlite;

function entrarComo(id: string) {
  sessao.requireApiSession.mockResolvedValue({ db, orcamento: { id }, userId: `user-${id}` });
}

function envio(pdf: Buffer) {
  const form = new FormData();
  form.set("file", new File([new Uint8Array(pdf)], "fatura.pdf", { type: "application/pdf" }));
  return new Request("http://localhost/api/v1/import/pdf/parse", { method: "POST", body: form });
}

function confirmacao(corpo: object) {
  return new Request("http://localhost/api/v1/import/pdf/confirm", { method: "POST", body: JSON.stringify(corpo) });
}

beforeEach(async () => {
  ({ db, client } = await bancoDeTeste());
  await contaDeTeste(db, "a");
  await contaDeTeste(db, "b");
  await db.insert(cartoes).values({ id: "cartao", orcamentoId: "a", apelido: "Nubank", diaFechamento: 2 });
  await db.insert(itens).values({ id: "despesa", orcamentoId: "a", tipo: "V", grupo: "Outros", nome: "Outros" });
  entrarComo("a");
});

afterEach(async () => {
  await client.close();
});

describe("API da fatura (052)", () => {
  it("CA13: devolve as mesmas linhas que o site", async () => {
    const pdf = pdfComPaginas(FATURA_F);
    const site = await lerFaturaPdf(new Uint8Array(pdf).buffer);
    if (!site.ok) throw new Error(site.error);
    const resposta = await ler(envio(pdf));
    expect(resposta.status).toBe(200);
    const corpo = await resposta.json();
    expect(corpo.preview).toEqual(JSON.parse(JSON.stringify(site.preview)));
    expect(corpo.confidence).toBe(100);
  });

  it("CA10: sem compras responde 400 com a mensagem e não grava", async () => {
    const resposta = await ler(envio(pdfComPaginas([[CABECALHO, "Total da fatura 1.524,71"]])));
    expect(resposta.status).toBe(400);
    expect(await resposta.json()).toEqual({
      error: "Nenhuma compra encontrada neste PDF. Confira o arquivo ou lance manualmente.",
    });
    expect(await db.select().from(lancamentos)).toHaveLength(0);
  });

  it("CA12: grava F no cartão escolhido, com a competência da 006; a conta B responde 404", async () => {
    const { preview } = await (await ler(envio(pdfComPaginas(FATURA_F)))).json();
    entrarComo("b");
    expect((await confirmar(confirmacao({ cartaoId: "cartao", preview }))).status).toBe(404);
    expect(await db.select().from(lancamentos)).toHaveLength(0);

    entrarComo("a");
    const resposta = await confirmar(confirmacao({ cartaoId: "cartao", preview }));
    expect(await resposta.json()).toEqual({ imported: 7, skipped: 1, rejected: 0, duplicates: 0 });
    const gravados = await db.select().from(lancamentos);
    expect(gravados).toHaveLength(7);
    expect(gravados.reduce((total, l) => total + l.valorCentavos, 0)).toBe(152471);
    expect(new Set(gravados.map((l) => `${l.orcamentoId}/${l.cartaoId}/${l.competencia}`))).toEqual(
      new Set(["a/cartao/2026-06"]),
    );
  });
});

describe("API da fatura (054)", () => {
  async function previa() {
    return (await (await ler(envio(pdfComPaginas(FATURA_F)))).json()).preview;
  }

  it("compara e devolve as duplicatas sem gravar", async () => {
    const preview = await previa();
    await confirmar(confirmacao({ cartaoId: "cartao", preview }));
    const resposta = await comparar(confirmacao({ cartaoId: "cartao", preview }));
    expect(resposta.status).toBe(200);
    expect(await resposta.json()).toEqual({ duplicatas: [1, 2, 3, 4, 5, 6, 7], outroCartao: null });
    expect(await db.select().from(lancamentos)).toHaveLength(7);
  });

  it("CA16: prévia sem marcas (aplicativo antigo) não grava e informa 7 duplicatas", async () => {
    const preview = await previa();
    await confirmar(confirmacao({ cartaoId: "cartao", preview }));
    const resposta = await confirmar(confirmacao({ cartaoId: "cartao", preview }));
    expect(await resposta.json()).toEqual({ imported: 0, skipped: 1, rejected: 0, duplicates: 7 });
    expect(await db.select().from(lancamentos)).toHaveLength(7);
  });

  it("CA15: a conta B recebe 404 na comparação e na confirmação, sem marca nem contagem", async () => {
    const preview = await previa();
    await confirmar(confirmacao({ cartaoId: "cartao", preview }));
    entrarComo("b");
    for (const rota of [comparar, confirmar]) {
      const resposta = await rota(confirmacao({ cartaoId: "cartao", preview }));
      expect(resposta.status).toBe(404);
      expect(await resposta.json()).toEqual({ error: "Cartão inválido ou inativo." });
    }
    const inexistente = await comparar(confirmacao({ cartaoId: "nao-existe", preview }));
    expect(await inexistente.json()).toEqual({ error: "Cartão inválido ou inativo." });
    expect(await db.select().from(lancamentos)).toHaveLength(7);
  });

  it("cartão inativo responde 400 na comparação", async () => {
    const preview = await previa();
    await db.update(cartoes).set({ ativo: 0 });
    expect((await comparar(confirmacao({ cartaoId: "cartao", preview }))).status).toBe(400);
  });
});
