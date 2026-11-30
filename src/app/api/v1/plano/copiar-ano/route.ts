import { copiarAnoDeTodos, copiarAnoDoItem } from "@/application/plano";
import { lerAnoDoPlano } from "@/domain/plano";
import { isApiError, requireApiSession } from "@/lib/api-session";
import { jsonError, jsonOk } from "@/lib/api-v1";

export const dynamic = "force-dynamic";

const STATUS = { nao_encontrado: 404, nada: 400, confirmar: 409 } as const;

/** Copia o ano anterior para `ano`: um item, ou todos os ativos sem plano no ano (059, R10). */
export async function POST(request: Request) {
  const ctx = await requireApiSession(request);
  if (isApiError(ctx)) return ctx;

  let body: { ano?: unknown; itemId?: unknown; confirmar?: unknown };
  try {
    body = await request.json();
  } catch {
    return jsonError(400, "JSON inválido");
  }

  const ano = lerAnoDoPlano(body.ano);
  if (ano === null) return jsonError(400, "Ano inválido");
  if (body.itemId === undefined) return jsonOk(await copiarAnoDeTodos(ctx.db, ctx.orcamento.id, ano));
  if (typeof body.itemId !== "string" || !body.itemId) return jsonError(400, "Informe itemId");

  const res = await copiarAnoDoItem(ctx.db, ctx.orcamento.id, body.itemId, ano, body.confirmar === true);
  if (!res.ok) return jsonError(STATUS[res.code], res.error);
  return jsonOk({ planoCentavos: res.plano });
}
