import { listItensAtivosParaLancamento } from "@/application/itens";
import { lerPlanos, updateItemPlano } from "@/application/plano";
import { anoCivilDeBrasilia, ensurePlano12, lerAnoDoPlano } from "@/domain/plano";
import { isApiError, requireApiSession } from "@/lib/api-session";
import { centavosToBrlString, jsonError, jsonOk, parseCompetenciaParam } from "@/lib/api-v1";
import { competenciaAtual } from "@/application/lancamentos";
import { anoDaCompetencia, planoDoMes } from "@/lib/competencia-nav";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const ctx = await requireApiSession(request);
  if (isApiError(ctx)) return ctx;

  const url = new URL(request.url);
  const competencia =
    parseCompetenciaParam(url.searchParams.get("competencia")) ?? competenciaAtual();
  const planosDoAno = await lerPlanos(ctx.db, ctx.orcamento.id, anoDaCompetencia(competencia));
  const itens = await listItensAtivosParaLancamento(ctx.db, ctx.orcamento.id);

  return jsonOk({
    competencia,
    itens: itens.map((i) => ({
      id: i.id,
      tipo: i.tipo,
      grupo: i.grupo,
      nome: i.nome,
      planoCentavos: ensurePlano12(planosDoAno.get(i.id)),
      planoMesCentavos: planoDoMes(planosDoAno.get(i.id), competencia),
    })),
  });
}

export async function PUT(request: Request) {
  const ctx = await requireApiSession(request);
  if (isApiError(ctx)) return ctx;

  let body: { itemId?: string; mesesCentavos?: number[]; ano?: unknown };
  try {
    body = await request.json();
  } catch {
    return jsonError(400, "JSON inválido");
  }

  if (!body.itemId || !Array.isArray(body.mesesCentavos) || body.mesesCentavos.length !== 12) {
    return jsonError(400, "Informe itemId e mesesCentavos[12]");
  }

  // Aplicativo antigo não envia o ano: vale o atual (059, R10).
  const ano = body.ano === undefined ? anoCivilDeBrasilia() : lerAnoDoPlano(body.ano);
  if (ano === null) return jsonError(400, "Ano inválido");

  let mesesBRL: string[];
  try {
    mesesBRL = body.mesesCentavos.map((c) => centavosToBrlString(c));
  } catch (e) {
    return jsonError(400, e instanceof Error ? e.message : "mesesCentavos inválidos");
  }

  const res = await updateItemPlano(ctx.db, ctx.orcamento.id, body.itemId, ano, mesesBRL);
  if (!res.ok) return jsonError(res.code === "nao_encontrado" ? 404 : 400, res.error);
  return jsonOk(res);
}
