import { eq } from "drizzle-orm";
import { user } from "@/db/schema";
import { ehModoTema } from "@/domain/tema";
import { isApiError, requireApiSession } from "@/lib/api-session";
import { jsonError, jsonOk } from "@/lib/api-v1";

export const dynamic = "force-dynamic";

/** Tema da conta da sessão (068). */
export async function GET(request: Request) {
  const ctx = await requireApiSession(request);
  if (isApiError(ctx)) return ctx;
  const [linha] = await ctx.db.select({ tema: user.tema }).from(user).where(eq(user.id, ctx.userId));
  return jsonOk({ tema: linha?.tema ?? "light" });
}

/** Grava o tema só na conta da sessão (068, R3). Valor fora dos três: 400. */
export async function PUT(request: Request) {
  const ctx = await requireApiSession(request);
  if (isApiError(ctx)) return ctx;

  let corpo: unknown;
  try {
    corpo = await request.json();
  } catch {
    return jsonError(400, "JSON inválido");
  }
  const tema = typeof corpo === "object" && corpo !== null ? (corpo as { tema?: unknown }).tema : undefined;
  if (!ehModoTema(tema)) return jsonError(400, "Tema inválido.");

  await ctx.db.update(user).set({ tema, updatedAt: new Date() }).where(eq(user.id, ctx.userId));
  return jsonOk({ tema });
}
