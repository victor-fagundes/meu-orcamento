import path from "node:path";
import { pathToFileURL } from "node:url";
import type { TextoPdf } from "@/domain/pdf-linhas";

/** Caminho de arquivo. O bundle da Vercel apaga `require.resolve`. */
function pdfWorkerHref() {
  return pathToFileURL(
    path.join(process.cwd(), "node_modules", "pdfjs-dist", "legacy", "build", "pdf.worker.mjs"),
  ).href;
}

export const MAX_PDF_BYTES = 4 * 1024 * 1024;

export type PdfExtractResult =
  | { ok: true; paginas: TextoPdf[][]; pages: number }
  | { ok: false; error: string };

/**
 * Extrai texto de PDF selecionável via pdf.js (em memória; não persiste arquivo).
 */
export async function extractPdfText(buf: ArrayBuffer): Promise<PdfExtractResult> {
  try {
    // Legacy build funciona melhor em Node/server actions
    const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
    pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerHref();
    const loadingTask = pdfjs.getDocument({
      data: new Uint8Array(buf),
      useSystemFonts: true,
      isEvalSupported: false,
    });
    const pdf = await loadingTask.promise;
    const paginas: TextoPdf[][] = [];
    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      const viewport = page.getViewport({ scale: 1 });
      const tc = await page.getTextContent();
      const textos: TextoPdf[] = [];
      for (const item of tc.items) {
        if (!("str" in item) || item.str.trim() === "") continue;
        // Posição já com a rotação da página; y cresce de cima para baixo.
        const [a, b, c, d, x, y] = pdfjs.Util.transform(viewport.transform, item.transform) as number[];
        if (Math.abs(b!) > Math.abs(a!)) continue; // texto de lado, na margem
        textos.push({ texto: item.str, x: x!, y: y!, largura: item.width, altura: Math.hypot(c!, d!) || item.height });
      }
      paginas.push(textos);
    }

    return { ok: true, paginas, pages: pdf.numPages };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Falha ao ler PDF",
    };
  }
}
