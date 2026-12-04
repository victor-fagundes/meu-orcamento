import { ContaTela } from "@/components/conta-tela";
import { ehModoTema, MODO_TEMA_PADRAO } from "@/domain/tema";
import { requireSessionOrcamento } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function ContaPage() {
  const { session } = await requireSessionOrcamento();
  const tema: unknown = session.user.tema;
  return (
    <ContaTela
      nome={session.user.name}
      email={session.user.email}
      tema={ehModoTema(tema) ? tema : MODO_TEMA_PADRAO}
    />
  );
}
