import type { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Db } from "@/db";
import { cartoes, itens, lancamentos } from "@/db/schema";
import type { PdfPreviewRow } from "@/domain/import-pdf";
import { lerFaturaPdf } from "@/application/import-pdf";
import { bancoDeTeste, contaDeTeste } from "@/test/banco";
import { CABECALHO, FATURA_F } from "../../../../../../e2e/apoio/fatura-f";
import { FATURA_I, LINHAS_I, PAGINA_BOLETO, TITULO_BOLETO } from "../../../../../../e2e/apoio/fatura-i";
import { FATURA_J, FATURA_J_SEM_CABECALHO, LINHAS_J } from "../../../../../../e2e/apoio/fatura-j";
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

describe("API da fatura (055)", () => {
  const SO_PARCELA = ["10/05/2026 LOJA ZETA 02/03 33,33"];
  const COM_REFERENCIA = ["10/06/2026 MERCADO ALFA 150,90", ...SO_PARCELA];

  beforeEach(async () => {
    await db.insert(cartoes).values({ id: "c20", orcamentoId: "a", apelido: "Cartão 20", diaFechamento: 20 });
  });

  async function previa(linhas: string[]) {
    return (await (await ler(envio(pdfComPaginas([[CABECALHO, ...linhas]])))).json()).preview;
  }

  const zeta = async () =>
    (await db.select().from(lancamentos)).filter((l) => l.descricao === "LOJA ZETA").map((l) => [l.valorCentavos, l.competencia]);

  it("CA11: só parcela, sem mês ou com mês inválido responde 400 e não grava", async () => {
    const preview = await previa(SO_PARCELA);
    for (const mesFatura of [undefined, null, "2026-13", 202606, { mes: 6 }]) {
      const resposta = await confirmar(confirmacao({ cartaoId: "c20", preview, mesFatura }));
      expect(resposta.status).toBe(400);
      expect(await resposta.json()).toEqual({ error: "Escolha o mês desta fatura." });
    }
    expect(await db.select().from(lancamentos)).toHaveLength(0);
    expect((await confirmar(confirmacao({ cartaoId: "c20", preview, mesFatura: "2026-06" }))).status).toBe(200);
    expect(await zeta()).toEqual([[3333, "2026-06"]]);
  });

  it("CA24 e CA28: com referência grava no mês da fatura e despreza o mês enviado", async () => {
    const preview = await previa(COM_REFERENCIA);
    const resposta = await confirmar(confirmacao({ cartaoId: "c20", preview, mesFatura: "2026-12" }));
    expect(await resposta.json()).toEqual({ imported: 2, skipped: 0, rejected: 0, duplicates: 0 });
    expect(await zeta()).toEqual([[3333, "2026-06"]]);
  });

  it("comparar usa o mês; mês inválido compara só pela data", async () => {
    await confirmar(confirmacao({ cartaoId: "c20", preview: await previa(COM_REFERENCIA) }));
    const preview = await previa(["10/06/2026 LOJA ZETA 02/03 33,33"]);
    const duplicatas = async (mesFatura?: string) =>
      (await (await comparar(confirmacao({ cartaoId: "c20", preview, mesFatura }))).json()).duplicatas;
    expect(await duplicatas("2026-06")).toEqual([1]);
    expect(await duplicatas("2026-07")).toEqual([]);
    expect(await duplicatas("2026-13")).toEqual([]);
    expect(await duplicatas()).toEqual([]);
  });

  it("CA23: a conta B recebe 404 no cartão de A, com ou sem mês, e nada é gravado", async () => {
    const preview = await previa(SO_PARCELA);
    entrarComo("b");
    for (const mesFatura of [undefined, "2026-06"]) {
      for (const rota of [comparar, confirmar]) {
        expect((await rota(confirmacao({ cartaoId: "c20", preview, mesFatura }))).status).toBe(404);
      }
    }
    expect(await db.select().from(lancamentos)).toHaveLength(0);
  });

  it("aplicativo antigo: prévia sem a marca da leitura grava no mês da fatura", async () => {
    const preview = (await previa(["Vencimento 28/07/2026 Valor 558,30", ...COM_REFERENCIA])).map(
      (row: Record<string, unknown>) => ({ ...row, leitura: undefined }),
    );
    await confirmar(confirmacao({ cartaoId: "c20", preview }));
    expect(await zeta()).toEqual([[3333, "2026-06"]]);
  });
});

describe("API da fatura (058)", () => {
  async function previa() {
    const resposta = await ler(envio(pdfComPaginas(FATURA_I)));
    expect(resposta.status).toBe(200);
    return (await resposta.json()) as { preview: PdfPreviewRow[]; confidence: number };
  }

  it("CA18: lê e grava I como o site; a conta B recebe 404", async () => {
    const { preview, confidence } = await previa();
    expect(confidence).toBe(100);
    expect(preview.map((r) => [r.dt, r.desc, r.valCents, r.estorno, r.ignore])).toEqual(LINHAS_I);

    entrarComo("b");
    expect((await confirmar(confirmacao({ cartaoId: "cartao", preview }))).status).toBe(404);
    expect(await db.select().from(lancamentos)).toHaveLength(0);

    entrarComo("a");
    const resposta = await confirmar(confirmacao({ cartaoId: "cartao", preview }));
    expect(await resposta.json()).toEqual({ imported: 6, skipped: 7, rejected: 0, duplicates: 0 });
    const gravados = await db.select().from(lancamentos);
    expect(gravados.reduce((total, l) => total + l.valorCentavos, 0)).toBe(28928);
    expect(gravados.some((l) => /manual|parcela/i.test(l.descricao))).toBe(false);
  });

  it("CA7: só o boleto abre ignorado; sem nenhuma data responde 400", async () => {
    const boleto = await (await ler(envio(pdfComPaginas([PAGINA_BOLETO])))).json();
    expect(boleto.preview.map((r: PdfPreviewRow) => r.ignore)).toEqual([true, true, true]);
    const titulo = [CABECALHO, "Banco Inter", TITULO_BOLETO];
    expect((await ler(envio(pdfComPaginas([titulo])))).status).toBe(400);
    expect(await db.select().from(lancamentos)).toHaveLength(0);
  });
});

describe("API da fatura (056)", () => {
  beforeEach(async () => {
    await db.insert(cartoes).values({ id: "c20", orcamentoId: "a", apelido: "Cartão 20", diaFechamento: 20 });
  });

  async function previa(paginas: string[][]) {
    return (await (await ler(envio(pdfComPaginas(paginas)))).json()) as { preview: PdfPreviewRow[]; confidence: number };
  }

  async function total() {
    const todos = await db.select().from(lancamentos);
    return [todos.length, todos.reduce((soma, l) => soma + l.valorCentavos, 0)];
  }

  it("CA19 e CA18: lê e grava J; a conta B recebe 404", async () => {
    const { preview, confidence } = await previa(FATURA_J);
    expect(confidence).toBe(100);
    expect(preview.map((r) => [r.dt, r.desc, r.valCents, r.estorno, r.ignore])).toEqual(LINHAS_J);
    entrarComo("b");
    for (const rota of [comparar, confirmar]) {
      expect((await rota(confirmacao({ cartaoId: "c20", preview }))).status).toBe(404);
    }
    expect(await total()).toEqual([0, 0]);
    entrarComo("a");
    expect((await confirmar(confirmacao({ cartaoId: "c20", preview }))).status).toBe(200);
    expect(await total()).toEqual([6, 28928]);
  });

  it("CA4: sem mês ou com mês malformado responde 400 e não grava; com janeiro, grava e compara", async () => {
    const { preview } = await previa(FATURA_J_SEM_CABECALHO);
    for (const mesFatura of [undefined, null, "2026-13", 202701]) {
      const resposta = await confirmar(confirmacao({ cartaoId: "c20", preview, mesFatura }));
      expect(resposta.status).toBe(400);
      expect(await resposta.json()).toEqual({ error: "Escolha o mês desta fatura." });
    }
    expect(await total()).toEqual([0, 0]);
    expect((await confirmar(confirmacao({ cartaoId: "c20", preview, mesFatura: "2027-01" }))).status).toBe(200);
    expect(await total()).toEqual([6, 28928]);
    const duplicatas = async (mesFatura?: string) =>
      (await (await comparar(confirmacao({ cartaoId: "c20", preview, mesFatura }))).json()).duplicatas;
    expect(await duplicatas()).toEqual([]);
    expect(await duplicatas("2027-01")).toEqual([1, 3, 4, 5]);
  });
});
