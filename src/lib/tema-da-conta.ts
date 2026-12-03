import { headers } from "next/headers";
import { ehModoTema, type ModoTemaConta } from "@/domain/tema";
import { CABECALHO_AREA_LOGADA } from "@/lib/area-logada";
import { lerSessao } from "@/lib/session";

/**
 * Tema da conta para o layout raiz (068, R4 e R6). Fora da área logada não consulta a sessão
 * e devolve null: vale a cópia do navegador.
 */
export async function lerTemaDaConta(): Promise<ModoTemaConta | null> {
  const cabecalhos = await headers();
  if (cabecalhos.get(CABECALHO_AREA_LOGADA) !== "1") return null;
  try {
    const sessao = await lerSessao();
    const tema: unknown = sessao?.user.tema;
    return ehModoTema(tema) ? tema : null;
  } catch {
    return null;
  }
}
