"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Banner,
  Botao,
  CampoMoeda,
  Cartao,
  CartaoVazio,
  SeletorSegmentado,
  Dialogo,
  FormularioContainer,
  GrupoComMedidor,
  LinhaItem,
  Switch,
  historicoAssentado,
} from "@meu-orcamento/design-system";
import { arquivarItemAction, criarItemAction } from "@/app/actions/itens";
import { copiarAnoAction, salvarPlanoAction } from "@/app/actions/plano";
import {
  ROTULO_TIPO,
  TIPOS_ORCAMENTO,
  hrefAlternarCategoria,
  hrefDoTipo,
  type TipoOrcamentoLista,
} from "@/components/orcamento-query";
import { indiceMesAberto } from "@/components/arquivar-rotulo";
import { bannerFromAlertas, fraseDoBannerDoOrcamento, tipoDoBanner, type AlertaMes, type LimitesConfig } from "@/domain/alertas";
import { AcoesNoCabecalho } from "@/components/slot-cabecalho";
import { validarNomeCategoria } from "@/domain/categorias";
import { textoMes } from "@/domain/lancamentos-lista";
import { anoDaCompetencia } from "@/lib/competencia-nav";
import { categoriasDoTipo, textoDemaisAlertas, totalDoTipo } from "@/domain/orcamento-lista";
import {
  aplicarATodos,
  aplicarValorAoMes,
  aplicarValorAoMesESeguintes,
  copiarMesAnterior,
  lerValorDoPlano,
} from "@/domain/plano";

const FALHA = "Não foi possível salvar. Os campos continuam preenchidos.";
const ITEM_NAO_ENCONTRADO = "Item não encontrado.";
const ERROS_CONHECIDOS = new Set([
  "Informe o nome da categoria.",
  "Use no máximo 40 caracteres.",
  "Use o nome em uma linha só.",
  "Escolha outro nome. Já existe uma categoria com esse nome neste tipo.",
  "Informe o nome do item.",
  "Categoria ou nome muito longo.",
]);

export type ItemTela = {
  id: string;
  tipo: string;
  grupo: string;
  nome: string;
  planoMes: number;
  realizadoMes: number;
  plano: number[];
};

type Painel = "item" | "plano" | null;

function textoDeErro(error: string): string {
  return ERROS_CONHECIDOS.has(error) ? error : FALHA;
}

function entradasDoPlano(plano: number[]): string[] {
  return plano.map((centavos) => {
    const valor = Math.max(0, Math.trunc(centavos));
    const reais = Math.trunc(valor / 100);
    const cent = valor % 100;
    return `${reais},${String(cent).padStart(2, "0")}`;
  });
}

function CampoNome({ id, valor, onMudar }: { id: string; valor: string; onMudar: (valor: string) => void }) {
  return (
    <div className="mo-campo">
      <label className="mo-campo__rotulo" htmlFor={id}>
        Nome
      </label>
      <input id={id} className="mo-campo__entrada" value={valor} onChange={(evento) => onMudar(evento.target.value)} />
    </div>
  );
}

export function OrcamentoTela({
  competencia,
  tipo,
  abertas,
  itens,
  alertas,
  limites,
}: {
  competencia: string;
  tipo: TipoOrcamentoLista;
  abertas: string[];
  itens: ItemTela[];
  alertas: AlertaMes[];
  limites: LimitesConfig;
}) {
  const router = useRouter();
  const [ocultado, setOcultado] = useState(false);
  const [painel, setPainel] = useState<Painel>(null);
  const [erro, setErro] = useState("");
  const [gravando, setGravando] = useState(false);
  const [nomeItem, setNomeItem] = useState("");
  const [categoriaItem, setCategoriaItem] = useState("");
  const [planoId, setPlanoId] = useState<string | null>(null);
  const [valorPlano, setValorPlano] = useState<number | null>(0);
  const [revisaoPlano, setRevisaoPlano] = useState(0);
  const [aplicarSeguintes, setAplicarSeguintes] = useState(false);
  // O último plano gravado aqui: a página ainda pode trazer o de antes da gravação.
  const [gravado, setGravado] = useState<{ id: string; ano: number; plano: number[] } | null>(null);
  const [avisoPlano, setAvisoPlano] = useState<string | null>(null);
  const [confirmarCopia, setConfirmarCopia] = useState(false);
  const [arquivar, setArquivar] = useState<ItemTela | null>(null);

  useEffect(() => {
    setOcultado(window.localStorage.getItem("mo-ocultar-valores") === "1");
  }, [competencia]);

  const doTipo = itens.filter((item) => item.tipo === tipo);
  const categorias = categoriasDoTipo(
    doTipo.map((item) => ({
      nome: item.nome,
      grupo: item.grupo,
      realizadoCentavos: item.realizadoMes,
      planejadoCentavos: item.planoMes,
    })),
  );
  const total = totalDoTipo(
    doTipo.map((item) => ({
      nome: item.nome,
      grupo: item.grupo,
      realizadoCentavos: item.realizadoMes,
      planejadoCentavos: item.planoMes,
    })),
  );
  const sugestoes = [...new Set(doTipo.map((item) => item.grupo))].sort((a, b) => a.localeCompare(b, "pt-BR"));
  const banner = bannerFromAlertas(alertas);
  const demais = banner ? textoDemaisAlertas(banner.more) : null;
  const indice = indiceMesAberto(competencia);
  const ano = anoDaCompetencia(competencia);
  const itemPlano = itens.find((item) => item.id === planoId) ?? null;
  const planoAtual =
    gravado !== null && gravado.id === planoId && gravado.ano === ano ? gravado.plano : (itemPlano?.plano ?? []);

  function fecharPainel() {
    setPainel(null);
    setAvisoPlano(null);
    setErro("");
    setGravando(false);
  }

  async function salvarItem() {
    const categoria = validarNomeCategoria(categoriaItem);
    if (!categoria.ok) {
      setErro(categoria.error);
      return;
    }
    setGravando(true);
    const res = await criarItemAction({ tipo, grupo: categoria.nome, nome: nomeItem });
    setGravando(false);
    if (!res.ok) {
      setErro(textoDeErro(res.error));
      return;
    }
    const aberta = abertas.includes(categoria.nome) ? abertas : [...abertas, categoria.nome];
    fecharPainel();
    // O passo do formulário sai do histórico antes de ir para o endereço com a categoria aberta.
    await historicoAssentado();
    const params = new URLSearchParams();
    params.set("mes", competencia);
    params.set("tipo", tipo);
    for (const nome of aberta) params.append("aberta", nome);
    router.push(`/app/orcamento?${params.toString()}`);
    router.refresh();
  }

  function lerCampoDoPlano(): { ok: true; centavos: number } | { ok: false; error: string } {
    const campo = document.getElementById("plano-valor");
    const texto = campo instanceof HTMLInputElement ? campo.value : "";
    return lerValorDoPlano(texto);
  }

  async function gravarPlano(plano: number[], fechar: boolean) {
    if (!itemPlano) return;
    setGravando(true);
    setAvisoPlano(null);
    const res = await salvarPlanoAction({ itemId: itemPlano.id, ano, mesesBRL: entradasDoPlano(plano) });
    setGravando(false);
    if (!res.ok) {
      setErro(res.error === ITEM_NAO_ENCONTRADO ? ITEM_NAO_ENCONTRADO : FALHA);
      return;
    }
    setErro("");
    setGravado({ id: itemPlano.id, ano, plano });
    setValorPlano(plano[indice] ?? 0);
    setRevisaoPlano((atual) => atual + 1);
    if (fechar) setPainel(null);
    router.refresh();
  }

  async function salvarPlano() {
    if (!itemPlano) return;
    const lido = lerCampoDoPlano();
    if (!lido.ok) {
      setErro(lido.error);
      return;
    }
    const proximo = aplicarSeguintes
      ? aplicarValorAoMesESeguintes(planoAtual, indice, lido.centavos)
      : aplicarValorAoMes(planoAtual, indice, lido.centavos);
    await gravarPlano(proximo, true);
  }

  async function copiarMes() {
    if (!itemPlano) return;
    if (indice < 1) {
      setErro("Janeiro não tem mês anterior neste ano.");
      return;
    }
    await gravarPlano(copiarMesAnterior(planoAtual, indice), false);
  }

  async function aplicarTodos() {
    if (!itemPlano) return;
    const lido = lerCampoDoPlano();
    if (!lido.ok) {
      setErro(lido.error);
      return;
    }
    await gravarPlano(aplicarATodos(lido.centavos), false);
  }

  async function copiarAno(confirmar: boolean) {
    if (!itemPlano || gravando) return;
    setConfirmarCopia(false);
    setGravando(true);
    setErro("");
    setAvisoPlano(null);
    const res = await copiarAnoAction({ itemId: itemPlano.id, ano, confirmar }).catch(
      () => ({ ok: false, code: "falha", error: FALHA }) as const,
    );
    setGravando(false);
    if (res.ok) {
      setGravado({ id: itemPlano.id, ano, plano: res.plano });
      setValorPlano(res.plano[indice] ?? 0);
      setRevisaoPlano((atual) => atual + 1);
      setAvisoPlano(`Plano de ${ano - 1} copiado para ${ano}.`);
      router.refresh();
      return;
    }
    if (res.code === "confirmar") setConfirmarCopia(true);
    else if (res.code === "nada") {
      setAvisoPlano(`Não há plano de ${ano - 1} para copiar. Os valores de ${textoMes(competencia)} não mudaram.`);
    } else setErro(res.code === "nao_encontrado" ? ITEM_NAO_ENCONTRADO : FALHA);
  }

  async function confirmarArquivar() {
    if (!arquivar) return;
    setGravando(true);
    const res = await arquivarItemAction(arquivar.id);
    setGravando(false);
    if (!res.ok) {
      setErro(FALHA);
      return;
    }
    setArquivar(null);
    setErro("");
    router.refresh();
  }

  function abrirNovoItem() {
    setNomeItem("");
    setCategoriaItem("");
    setErro("");
    setPainel("item");
  }

  const realizadoVisivel = ocultado ? "R$ •••••" : total.realizado;
  const planejadoVisivel = ocultado ? "de R$ ••••• planejados" : total.planejado;

  return (
    <main id="conteudo">
      <AcoesNoCabecalho>
        <Botao variante="primario" onPress={abrirNovoItem}>
          {`Novo item em ${ROTULO_TIPO[tipo]}`}
        </Botao>
      </AcoesNoCabecalho>
      <SeletorSegmentado
        rotuloGrupo="Tipo"
        opcoes={TIPOS_ORCAMENTO.map((valor) => ({ valor, rotulo: ROTULO_TIPO[valor] }))}
        selecionado={tipo}
        onSelecionar={(valor) => {
          if (valor !== tipo) router.push(hrefDoTipo(competencia, valor));
        }}
      />
      {banner ? <Banner tipo={tipoDoBanner(banner.nivel)}>{fraseDoBannerDoOrcamento(banner)}</Banner> : null}
      {demais ? <p>{demais}</p> : null}
      <div className="mo-orcamento__corpo">
        <div className="mo-orcamento__lista">
          <p>
            {realizadoVisivel} {planejadoVisivel}
          </p>
          {doTipo.length === 0 ? (
            <CartaoVazio
              titulo="Nenhum item neste tipo"
              frase="Crie um item para planejar o mês."
              acao={{
                rotulo: "Criar primeiro item",
                onPress: abrirNovoItem,
              }}
            />
          ) : (
            <Cartao rotulo={ROTULO_TIPO[tipo]}>
            {categorias.map((categoria) => {
              const limite = limites.globalPct;
              return (
                <GrupoComMedidor
                  key={categoria.nome}
                  rotulo={categoria.nome}
                  realizadoCentavos={categoria.realizadoCentavos}
                  planejadoCentavos={categoria.planejadoCentavos}
                  aberto={abertas.includes(categoria.nome)}
                  limiteAtencao={limite}
                  ocultado={ocultado}
                  onAlternar={() => router.push(hrefAlternarCategoria(competencia, tipo, abertas, categoria.nome))}
                >
                  {categoria.itens.map((linha) => {
                    const item = doTipo.find((atual) => atual.nome === linha.nome && atual.grupo === categoria.nome);
                    if (!item) return null;
                    return (
                      <div key={item.id}>
                        <LinhaItem
                          nome={item.nome}
                          realizadoCentavos={item.realizadoMes}
                          planejadoCentavos={item.planoMes}
                          limiteAtencao={limite}
                          ocultado={ocultado}
                          onAbrir={() => {
                            setPlanoId(item.id);
                            setValorPlano(item.plano[indice] ?? 0);
                            setAplicarSeguintes(false);
                            setErro("");
                            setRevisaoPlano((atual) => atual + 1);
                            setAvisoPlano(null);
                            setGravado(null);
                            setPainel("plano");
                          }}
                        />
                        <button
                          type="button"
                          className="mo-botao mo-botao--texto"
                          aria-label={`Arquivar ${item.nome}`}
                          onClick={() => setArquivar(item)}
                        >
                          Arquivar
                        </button>
                      </div>
                    );
                  })}
                </GrupoComMedidor>
              );
            })}
            </Cartao>
          )}
        </div>
        <FormularioContainer
          aberto={painel === "plano" && itemPlano !== null}
          titulo={itemPlano?.nome ?? "Plano"}
          textoSalvar="Salvar plano"
          salvarDesabilitado={gravando}
          onCancelar={fecharPainel}
          onSalvar={() => {
            void salvarPlano();
          }}
        >
          {avisoPlano ? <Banner tipo="info">{avisoPlano}</Banner> : null}
          <CampoMoeda
            key={`${planoId ?? ""}-${revisaoPlano}`}
            id="plano-valor"
            rotulo="Valor do mês"
            valor={valorPlano}
            onMudar={setValorPlano}
            erro={erro || undefined}
          />
          <Switch
            id="aplicar-seguintes"
            rotulo="Aplicar também aos próximos meses"
            marcado={aplicarSeguintes}
            onMudar={setAplicarSeguintes}
          />
          <button type="button" className="mo-botao mo-botao--texto" onClick={() => void copiarMes()}>
            Copiar mês anterior
          </button>
          <button type="button" className="mo-botao mo-botao--texto" onClick={() => void aplicarTodos()}>
            Aplicar a todos os meses
          </button>
          <button type="button" className="mo-botao mo-botao--texto" disabled={gravando} onClick={() => void copiarAno(false)}>
            Copiar ano anterior
          </button>
        </FormularioContainer>
      </div>

      <FormularioContainer
        aberto={painel === "item"}
        titulo="Novo item"
        textoSalvar="Salvar"
        salvarDesabilitado={gravando}
        onCancelar={fecharPainel}
        onSalvar={() => {
          void salvarItem();
        }}
      >
        <CampoNome id="nome-item" valor={nomeItem} onMudar={setNomeItem} />
        <div className="mo-campo">
          <label className="mo-campo__rotulo" htmlFor="categoria-item">
            Categoria
          </label>
          <input
            id="categoria-item"
            className="mo-campo__entrada"
            list="categorias-do-tipo"
            value={categoriaItem}
            onChange={(evento) => setCategoriaItem(evento.target.value)}
          />
          <datalist id="categorias-do-tipo">
            {sugestoes.map((nome) => (
              <option key={nome} value={nome} />
            ))}
          </datalist>
        </div>
        {erro ? <p role="alert">{erro}</p> : null}
      </FormularioContainer>

      <Dialogo
        aberto={confirmarCopia}
        titulo={`Copiar o plano de ${ano - 1}?`}
        descricao={`Os 12 valores de ${ano} deste item serão trocados.`}
        textoConfirmar="Copiar"
        tipoConfirmar="primario"
        onCancelar={() => setConfirmarCopia(false)}
        onConfirmar={() => void copiarAno(true)}
      />

      <Dialogo
        aberto={arquivar !== null}
        titulo={arquivar ? `Arquivar ${arquivar.nome}?` : "Arquivar?"}
        descricao="Ele sai do Orçamento e de novos lançamentos. Os lançamentos antigos continuam."
        textoConfirmar="Arquivar"
        tipoConfirmar="destrutivo"
        onCancelar={() => setArquivar(null)}
        onConfirmar={() => {
          void confirmarArquivar();
        }}
      />
    </main>
  );
}
