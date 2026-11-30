import { lerFaturaPdf } from "@/application/import-pdf";
import { isApiError, requireApiSession } from "@/lib/api-session";
import { jsonError, jsonOk } from "@/lib/api-v1";
import { MAX_PDF_BYTES } from "@/lib/parse-pdf";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ctx = await requireApiSession(request);
  if (isApiError(ctx)) return ctx;

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return jsonError(400, "Selecione um PDF.");
  if (file.size > MAX_PDF_BYTES) return jsonError(400, "PDF maior que 4 MB.");
  if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
    return jsonError(400, "Envie um arquivo PDF.");
  }

  const buf = await file.arrayBuffer();
  const leitura = await lerFaturaPdf(buf);
  if (!leitura.ok) return jsonError(400, leitura.error);

  const { issuer, confidence, pages, preview } = leitura;
  return jsonOk({ issuer, confidence, pages, preview, meta: { pages, issuer, lineCount: preview.length } });
}
