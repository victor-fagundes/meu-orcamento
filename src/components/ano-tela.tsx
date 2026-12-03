"use client";

import { useEffect, useState } from "react";
import { carregarAnoAction, copiarPlanejamentoAction } from "@/app/actions/ano";
import type { GradeAno, LinhaGrade } from "@/domain/ano-grade";
import { Banner, Botao, SeletorSegmentado, EstadoErro, TabelaMeses } from "@meu-orcamento/design-system";

const CHAVE_OCULTAR = "mo-ocultar-valores";
const AVISO_SOBRA =
  'Sobra no ano = receitas − despesas. Não é o mesmo que "Disponível neste mês", que compara o planejado com o gasto do mês.';

type Modo = "realizado" | "planejado";

function paraTabela(linhas: LinhaGrade[]) {
  return linhas.map((linha) => ({
    id: linha.id,
    nivel: linha.nivel,
    rotulo: linha.rotulo,
    valoresPorMes: linha.valores,
    comRegistro: linha.comLancamento,
  }));
}

export function AnoTela({ grade }: { grade: GradeAno }) {
  const [confirmado, setConfirmado] = useState(grade);
  const [modo, setModo] = useState<Modo>("realizado");
  const [erro, setErro] = useState(false);
  const [anoPedido, setAnoPedido] = useState<string | null>(null);
  const [pendente, setPendente] = useState(false);
  const [copiando, setCopiando] = useState(false);
  const [erroCopia, setErroCopia] = useState(false);
  const [copiado, setCopiado] = useState<string | null>(null);
  const [ocultado, setOcultado] = useState(false);

  useEffect(() => {
    setOcultado(window.localStorage.getItem(CHAVE_OCULTAR) === "1");
  }, []);

  // Lançamento registrado de qualquer tela atualiza a página (067, R5): a grade nova do mesmo ano entra no lugar.
  useEffect(() => {
    setConfirmado((atual) => (atual.ano === grade.ano ? grade : atual));
  }, [grade]);

  const linhas = modo === "realizado" ? confirmado.realizado : confirmado.planejado;
  const titulo = confirmado.vazio
    ? `Ano · ${confirmado.ano}`
    : modo === "realizado"
      ? "Ano · realizado"
      : "Ano · planejado";
  const legenda = `${modo === "realizado" ? "Realizado" : "Planejado"} de ${confirmado.ano}`;
  const anoNumero = Number(confirmado.ano);
  const vazio = `Nenhum planejamento nem lançamento em ${confirmado.ano}.`;
  const sugestao = `Copie o planejamento de ${anoNumero - 1} para começar.`;
  const avisoSemPlano = confirmado.vazio
    ? `${vazio} ${sugestao}`
    : `Nenhum planejamento em ${confirmado.ano}. ${sugestao}`;
  const aviso = confirmado.vazio ? vazio : AVISO_SOBRA;

  async function pedir(ano: string) {
    if (pendente || copiando) return;
    setPendente(true);
    setErro(false);
    setErroCopia(false);
    setCopiado(null);
    setAnoPedido(ano);
    const resposta = await carregarAnoAction(ano);
    setPendente(false);
    if (!resposta.ok) {
      setErro(true);
      return;
    }
    setConfirmado(resposta.grade);
    setErro(false);
    window.history.replaceState(null, "", `/app/ano?ano=${resposta.grade.ano}`);
  }

  async function copiarTudo() {
    if (pendente || copiando) return;
    setCopiando(true);
    setErroCopia(false);
    const resposta = await copiarPlanejamentoAction(confirmado.ano).catch(() => ({ ok: false }) as const);
    setCopiando(false);
    if (!resposta.ok) {
      setErroCopia(true);
      return;
    }
    setConfirmado(resposta.grade);
    setCopiado(`Planejamento de ${anoNumero - 1} copiado para ${confirmado.ano}.`);
  }

  return (
    <div className="mo-ano">
      <div className="mo-ano__topo">
        <h1 className="mo-ano__titulo">{titulo}</h1>
        <div className="mo-ano__ano">
          <button type="button" className="mo-cabecalho__seta" aria-label="Ano anterior" onClick={() => void pedir(String(anoNumero - 1))}>
            ‹
          </button>
          <span>{confirmado.ano}</span>
          <button type="button" className="mo-cabecalho__seta" aria-label="Próximo ano" onClick={() => void pedir(String(anoNumero + 1))}>
            ›
          </button>
        </div>
      </div>
      <SeletorSegmentado
        rotuloGrupo="Modo do ano"
        opcoes={[
          { valor: "realizado", rotulo: "Realizado" },
          { valor: "planejado", rotulo: "Planejado" },
        ]}
        selecionado={modo}
        onSelecionar={setModo}
      />
      <p className="mo-ano__dica">Valores em R$. Nível: tipo › grupo › item. Lançamentos ficam em Lançamentos.</p>
      <Banner tipo="info">{confirmado.podeCopiar ? avisoSemPlano : aviso}</Banner>
      {copiado ? <Banner tipo="info">{copiado}</Banner> : null}
      {erroCopia ? <Banner tipo="erro">Não foi possível copiar o planejamento.</Banner> : null}
      {confirmado.podeCopiar ? (
        <div className="mo-ano__copiar">
          <Botao variante="primario" loading={copiando} disabled={pendente} onPress={() => void copiarTudo()}>
            {`Copiar planejamento de ${anoNumero - 1}`}
          </Botao>
        </div>
      ) : null}
      {erro ? (
        <EstadoErro
          mensagem="Não foi possível carregar o ano."
          onTentarNovamente={() => {
            if (anoPedido) void pedir(anoPedido);
          }}
        />
      ) : null}
      <TabelaMeses
        legenda={legenda}
        linhas={paraTabela(linhas)}
        mesAtivo={confirmado.mesAtual}
        ocultado={ocultado}
      />
    </div>
  );
}
