"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Avatar, Banner, Botao, SeletorSegmentado, useTema } from "@meu-orcamento/design-system";
import { DialogoSair } from "@/components/dialogo-sair";
import { iniciaisDaConta } from "@/domain/iniciais";
import { OPCOES_TEMA, type ModoTemaConta } from "@/domain/tema";

export function ContaTela({ nome, email, tema }: { nome: string; email: string; tema: ModoTemaConta }) {
  const router = useRouter();
  const [sair, setSair] = useState(false);
  const { definirModo } = useTema();
  const [escolhido, setEscolhido] = useState<ModoTemaConta>(tema);
  const [erroTema, setErroTema] = useState(false);

  // 068: muda a tela na hora e grava na conta; se falhar, volta à escolha anterior (R3, R7).
  async function escolherTema(proximo: ModoTemaConta) {
    if (proximo === escolhido) return;
    const anterior = escolhido;
    setErroTema(false);
    setEscolhido(proximo);
    definirModo(proximo);
    let gravou = false;
    try {
      const resposta = await fetch("/api/v1/conta/tema", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ tema: proximo }),
      });
      gravou = resposta.ok;
    } catch {
      gravou = false;
    }
    if (!gravou) {
      setEscolhido(anterior);
      definirModo(anterior);
      setErroTema(true);
    }
  }

  return (
    <section>
      <h1>Conta</h1>
      <Avatar iniciais={iniciaisDaConta(nome)} nome={nome} comNome />
      <p className="mo-ajustes__apoio">{email}</p>
      <p>
        <a className="mo-botao mo-botao--texto" href="/esqueci-senha">
          Esqueci a senha
        </a>
      </p>
      <p className="mo-ajustes__apoio">Dados da sua conta neste aparelho.</p>
      <p>Esta conta está ativa neste navegador.</p>
      <Botao variante="texto" onPress={() => setSair(true)}>
        Sair da conta
      </Botao>
      <p>Excluir a conta remove o orçamento, lançamentos, cartões e limites. Não há como desfazer.</p>
      <Botao variante="destrutivo" onPress={() => router.push("/app/ajustes/excluir")}>
        Excluir conta
      </Botao>
      <section className="mo-ajustes__secao" aria-labelledby="titulo-tema">
        <h2 id="titulo-tema">Tema</h2>
        <SeletorSegmentado rotuloGrupo="Tema" opcoes={OPCOES_TEMA} selecionado={escolhido} onSelecionar={escolherTema} />
        {erroTema ? <Banner tipo="erro">Não foi possível salvar o tema. Tente de novo.</Banner> : null}
      </section>
      <DialogoSair aberto={sair} onCancelar={() => setSair(false)} />
    </section>
  );
}
