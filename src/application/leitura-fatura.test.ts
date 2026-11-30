import { describe, expect, it } from "vitest";
import type { PdfPreviewRow } from "@/domain/import-pdf";
import { aplicarValor } from "@/domain/import-pdf-valor";
import {
  CABECALHO,
  COMPRAS_PAGINA_2,
  FATURA_F,
  LINHAS_F,
  PAGINA_1,
  PAGINA_2,
} from "../../e2e/apoio/fatura-f";
import { colunaDeTextos, pdfComPaginas, pdfComTextos, type TextoNoPdf } from "../../e2e/apoio/pdf";
import { lerFaturaPdf } from "./import-pdf";

const X_DIREITA = 320;

function bytes(pdf: Buffer): ArrayBuffer {
  return new Uint8Array(pdf).buffer;
}

async function ler(pdf: Buffer) {
  const res = await lerFaturaPdf(bytes(pdf));
  if (!res.ok) throw new Error(res.error);
  return res;
}

const resumo = (rows: PdfPreviewRow[]) => rows.map((r) => [r.dt, r.desc, r.valCents]);
const ativas = (rows: PdfPreviewRow[]) => rows.filter((r) => r.ok && !r.ignore);
const soma = (rows: PdfPreviewRow[]) => rows.reduce((total, r) => total + r.valCents, 0);

function emColunas(linhas: readonly string[], linhaInicial = 0): TextoNoPdf[] {
  return linhas.flatMap((linha, i) => {
    const m = /^(\S+) (.+) (\S+)$/.exec(linha);
    const y = colunaDeTextos([""], 0, linhaInicial + i)[0]!.y;
    if (!m || !/^\d/.test(linha)) return [{ x: 40, y, texto: linha }];
    return [
      { x: 450, y, texto: m[3]! },
      { x: 40, y, texto: m[1]! },
      { x: 130, y, texto: m[2]! },
    ];
  });
}

describe("leitura da fatura (052), do PDF ao resultado", () => {
  it("CA1: página 1 de F", async () => {
    const { preview } = await ler(pdfComPaginas([FATURA_F[0]!]));
    expect(resumo(preview)).toEqual(LINHAS_F.slice(0, 4));
    expect(soma(preview)).toBe(24015);
  });

  it("CA2: F inteira", async () => {
    const { preview, confidence } = await ler(pdfComPaginas(FATURA_F));
    expect(resumo(ativas(preview))).toEqual(LINHAS_F);
    expect(soma(ativas(preview))).toBe(152471);
    expect(preview.filter((r) => r.ignore)).toMatchObject([{ desc: "PAGAMENTO RECEBIDO", valCents: 50000, ok: true }]);
    expect(preview.some((r) => /total/i.test(r.desc))).toBe(false);
    expect(confidence).toBe(100);
  });

  it("CA3: uma compra por página", async () => {
    const { preview } = await ler(
      pdfComPaginas([[CABECALHO], ...[...PAGINA_1, ...COMPRAS_PAGINA_2].map((linha) => [linha])]),
    );
    expect(resumo(preview)).toEqual(LINHAS_F);
  });

  it("CA4: textos separados e fora de ordem", async () => {
    const paginas = FATURA_F.map((linhas) => [...emColunas(linhas)].reverse());
    const { preview, confidence } = await ler(pdfComTextos(paginas));
    expect(resumo(ativas(preview))).toEqual(LINHAS_F);
    expect(preview.filter((r) => r.ignore)).toHaveLength(1);
    expect(preview).toHaveLength(8);
    expect(confidence).toBe(100);
  });

  it("CA5: duas colunas, esquerda antes da direita", async () => {
    const { preview } = await ler(
      pdfComTextos([
        [
          ...colunaDeTextos([CABECALHO]),
          ...colunaDeTextos(PAGINA_1, 40, 2),
          ...colunaDeTextos(COMPRAS_PAGINA_2, X_DIREITA, 2),
        ],
      ]),
    );
    expect(resumo(preview)).toEqual(LINHAS_F);
    expect(soma(ativas(preview))).toBe(152471);
  });

  it("CA5: duas colunas em textos separados e fora de ordem", async () => {
    const esquerda = emColunas(PAGINA_1, 2).map((t) => ({ ...t, x: t.x === 450 ? 250 : t.x === 130 ? 100 : 40 }));
    const direita = emColunas(COMPRAS_PAGINA_2, 2).map((t) => ({
      ...t,
      x: t.x === 450 ? 520 : t.x === 130 ? 380 : X_DIREITA,
    }));
    const { preview } = await ler(pdfComTextos([[...direita, ...esquerda, ...colunaDeTextos([CABECALHO])]]));
    expect(resumo(preview)).toEqual(LINHAS_F);
  });

  it("CA6: parcela na descrição e estorno com R$", async () => {
    const { preview } = await ler(
      pdfComPaginas([[CABECALHO, "11/05/2026 LOJA 03/12 45,00", "12/05/2026 LOJA R$ -20,00"]]),
    );
    expect(preview).toHaveLength(2);
    expect(preview[0]).toMatchObject({ desc: "LOJA", valCents: 4500, parcelaN: 3, parcelaTotal: 12, estorno: false });
    expect(preview[1]).toMatchObject({ desc: "LOJA", valCents: 2000, estorno: true, parcelaN: null });
  });

  it("CA7: 120 e 301 linhas, sem corte", async () => {
    const linha = (i: number) => `10/05/2026 COMPRA ${i} ${(i / 100).toFixed(2).replace(".", ",")}`;
    const paginas = (total: number) =>
      Array.from({ length: Math.ceil(total / 30) }, (_, p) =>
        Array.from({ length: Math.min(30, total - p * 30) }, (__, i) => linha(p * 30 + i + 1)),
      );
    const cento = await ler(pdfComPaginas(paginas(120)));
    expect(cento.preview).toHaveLength(120);
    expect(soma(cento.preview)).toBe(7260);
    expect(cento.preview[119]).toMatchObject({ n: 120, desc: "COMPRA 120", valCents: 120 });
    expect((await ler(pdfComPaginas(paginas(301)))).preview).toHaveLength(301);
  });

  it("CA9: valor sem centavos ou dois valores ficam inválidos; corrigir inclui", async () => {
    const { preview, confidence } = await ler(
      pdfComPaginas([
        [CABECALHO, PAGINA_1[0], PAGINA_1[1], "10/05/2026 LOJA 12345"],
      ]),
    );
    expect(preview[2]).toMatchObject({ ok: false, why: "Valor inválido", ignore: false });
    expect(confidence).toBe(67);
    const dois = await ler(pdfComPaginas([[CABECALHO, "10/05/2026 LOJA 10,00 55,30"]]));
    expect(dois.preview).toMatchObject([{ ok: false, why: "Valor inválido", ignore: false, desc: "LOJA" }]);
    expect(aplicarValor(dois.preview[0]!, "55,30")).toMatchObject({ ok: true, valCents: 5530, ignore: false });
  });

  it("CA10: PDF com texto e sem compras, e PDF sem texto", async () => {
    expect(await lerFaturaPdf(bytes(pdfComPaginas([[CABECALHO, "Total da fatura 1.524,71"]])))).toEqual({
      ok: false,
      error: "Nenhuma compra encontrada neste PDF. Confira o arquivo ou lance manualmente.",
    });
    const imagem = await lerFaturaPdf(bytes(pdfComPaginas([[]])));
    expect(imagem).toMatchObject({ ok: false, error: expect.stringMatching(/^Este PDF parece ser uma imagem\./) });
  });

  it("CA11: total no meio da descrição é compra; IOF vem ignorada", async () => {
    const { preview } = await ler(
      pdfComPaginas([[CABECALHO, "10/05/2026 MERCADO TOTAL 10,00", "11/05/2026 IOF 3,20", "12/05/2026 TOTALMENTE 5,00"]]),
    );
    expect(preview.map((r) => [r.desc, r.ignore])).toEqual([
      ["MERCADO TOTAL", false],
      ["IOF", true],
      ["TOTALMENTE", false],
    ]);
    expect(preview[1]).toMatchObject({ ok: true, valCents: 320 });
  });

  it("CA15: texto antes da data vem ignorado, sem afetar as compras", async () => {
    const { preview } = await ler(
      pdfComPaginas([[CABECALHO, "Vencimento 10/06/2026 Valor 558,30", ...PAGINA_1]]),
    );
    expect(preview).toHaveLength(5);
    expect(preview[0]).toMatchObject({ ignore: true, valCents: 55830 });
    expect(soma(ativas(preview))).toBe(24015);
  });

  it("CA15: em duas colunas, o vencimento no alto não vira compra ativa", async () => {
    const { preview } = await ler(
      pdfComTextos([
        [
          { x: 200, y: 790, texto: "Vencimento" },
          { x: 290, y: 790, texto: "10/06/2026" },
          { x: 400, y: 790, texto: "Valor 558,30" },
          ...colunaDeTextos(PAGINA_1, 40, 2),
          ...colunaDeTextos(COMPRAS_PAGINA_2, X_DIREITA, 2),
        ],
      ]),
    );
    expect(resumo(ativas(preview))).toEqual(LINHAS_F);
    expect(preview.filter((r) => r.ignore)).toMatchObject([{ valCents: 55830 }]);
  });

  it.each(["Compras parceladas - PRÓXIMAS FATURAS", "Compras parceladas - proximas faturas", "Lançamentos futuros"])(
    "CA16: %s ignora até o fim da página",
    async (titulo) => {
      const { preview } = await ler(
        pdfComPaginas([
          [CABECALHO, PAGINA_1[0], PAGINA_1[1], titulo, PAGINA_1[2], PAGINA_1[3]],
          [CABECALHO, COMPRAS_PAGINA_2[0]],
        ]),
      );
      expect(preview).toHaveLength(5);
      expect(preview.filter((r) => r.ignore).map((r) => r.desc)).toEqual(["UBER", "UBER"]);
      expect(ativas(preview)).toHaveLength(3);
      expect(soma(ativas(preview))).toBe(22596);
    },
  );

  it.each([40, 60])("CA16: título na coluna esquerda (x=%i) não ignora a direita", async (x) => {
    const { preview } = await ler(
      pdfComTextos([
        [
          ...colunaDeTextos([CABECALHO]),
          ...colunaDeTextos([PAGINA_1[0], PAGINA_1[1]], 40, 2),
          ...colunaDeTextos(["Próximas faturas"], x, 4),
          ...colunaDeTextos([PAGINA_1[2], PAGINA_1[3]], 40, 5),
          ...colunaDeTextos(COMPRAS_PAGINA_2, X_DIREITA, 2),
        ],
      ]),
    );
    expect(preview.filter((r) => r.ignore).map((r) => r.desc)).toEqual(["UBER", "UBER"]);
    expect(resumo(ativas(preview))).toEqual([...LINHAS_F.slice(0, 2), ...LINHAS_F.slice(4)]);
  });

  it("CA16: título na coluna direita não ignora a esquerda", async () => {
    const { preview } = await ler(
      pdfComTextos([
        [
          ...colunaDeTextos(PAGINA_1, 40, 2),
          ...colunaDeTextos([...COMPRAS_PAGINA_2.slice(0, 2), "Lançamentos futuros", COMPRAS_PAGINA_2[2]], X_DIREITA, 2),
        ],
      ]),
    );
    expect(preview.filter((r) => r.ignore).map((r) => r.desc)).toEqual(["CINEMA EPSILON"]);
    expect(ativas(preview)).toHaveLength(6);
  });

  it("R6: só linhas ignoradas deixam a confiança em 0", async () => {
    const { confidence, preview } = await ler(pdfComPaginas([[CABECALHO, PAGINA_2[3]]]));
    expect(preview).toHaveLength(1);
    expect(confidence).toBe(0);
  });
});
