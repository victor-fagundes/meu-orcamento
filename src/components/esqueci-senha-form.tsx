"use client";

import { useRouter } from "next/navigation";
import { Banner, Botao } from "@meu-orcamento/design-system";
import { FRASE_LINK_INDISPONIVEL } from "@/domain/entrada";
import { EntradaMoldura } from "@/components/entrada-moldura";

/** Até a spec 026 não há envio: a página só avisa e volta para Entrar (D-12). */
export function EsqueciSenhaForm() {
  const router = useRouter();

  return (
    <EntradaMoldura titulo="Esqueci a senha" voltar>
      <Banner tipo="atencao">{FRASE_LINK_INDISPONIVEL}</Banner>
      <Botao variante="primario" largura="total" onPress={() => router.push("/login")}>
        Voltar para entrar
      </Botao>
    </EntradaMoldura>
  );
}
