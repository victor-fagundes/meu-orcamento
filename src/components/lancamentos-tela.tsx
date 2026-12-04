"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  CampoBusca,
  Cartao,
  CartaoVazio,
  Dialogo,
  FiltroLista,
  FormularioContainer,
  OpcaoUnica,
  Snackbar,
  Tabela,
} from "@meu-orcamento/design-system";
import {
  desfazerExclusaoAction,
  editarLancamentoAction,
  excluirLancamentoAction,
  type RemovedLancamentoDTO,
} from "@/app/actions/lancamentos";
import {
  CamposLancamento,
  pagamentoDaLinha,
  useCamposLancamento,
  type CartaoTela,
  type ItemTela,
} from "@/components/formulario-lancamento";
import { focarBotaoRegistrar, useAvisoRegistrar, useFiltroRegistro, useRegistrar } from "@/components/registrar-lancamento";
import { planDeleteLancamento, type DeleteScope } from "@/domain/delete-lancamento";
import type { LancamentoRow } from "@/domain/edit-lancamento";
import {
  filtrarLancamentos,
  itemDoFiltro,
  marcaParcela,
  opcoesDoFiltroDeItem,
  rodapeLista,
  textoData,
  textoFaturaSe,
  textoMes,
  textoMesAno,
  textoParcela,
  textoValor,
  vazioDaLista,
  type ItemFiltro,
} from "@/domain/lancamentos-lista";

const ALCANCE_EDICAO = [
  { valor: "one", rotulo: "Só esta parcela" },
  { valor: "future", rotulo: "Esta e as próximas" },
] as const;
const ALCANCE_EXCLUSAO = [...ALCANCE_EDICAO, { valor: "all", rotulo: "Todas do parcelamento" }] as const;

const CHAVE_OCULTAR = "mo-ocultar-valores";
const MASCARA = "R$ •••••";

/** Grade do artboard web-lanc-lista: 100 px · 1,4fr · 1,2fr · 1fr · 130 px (066, CA1). O valor cresce se "Editar" não couber. */
const COLUNAS = [
  { id: "data", rotulo: "Data", tipo: "texto" as const, largura: "var(--tabela-data-largura)" },
  { id: "descricao", rotulo: "Descrição", tipo: "texto" as const, largura: "1.4fr", destaque: true },
  { id: "item", rotulo: "Item", tipo: "texto" as const, largura: "1.2fr" },
  { id: "pagamento", rotulo: "Pagamento", tipo: "texto" as const, largura: "1fr" },
  { id: "valor", rotulo: "Valor", tipo: "numero" as const, largura: "minmax(var(--tabela-valor-largura), max-content)" },
];

const OPCOES_PAGAMENTO = [
  { valor: "", rotulo: "Todos os pagamentos" },
  { valor: "deb", rotulo: "Débito" },
  { valor: "pix", rotulo: "Pix" },
  { valor: "din", rotulo: "Dinheiro" },
  { valor: "cartao", rotulo: "Crédito" },
];

export type { CartaoTela, ItemTela };

export type LinhaTela = {
  id: string;
  itemId: string;
  cartaoId: string | null;
  descricao: string;
  valorCentavos: number;
  dataTransacao: string;
  competencia: string;
  meio: string;
  parcelaN: number | null;
  parcelaTotal: number | null;
  grupoParcelaId: string | null;
  itemNome: string;
  itemGrupo: string;
  itemTipo: string;
  itemArquivado: boolean;
  cartaoApelido: string | null;
  cartaoFechamento: number | null;
};

/** Registrar abre pela casca (067, R3); aqui o painel é só o de edição. */
type Painel = { modo: "editar"; id: string };

type Aviso =
  | { tipo: "salvo"; ate: number }
  | { tipo: "desfazer"; ate: number; removed: RemovedLancamentoDTO[]; count: number; falha: boolean };

export type LancamentosTelaProps = {
  competencia: string;
  linhas: LinhaTela[];
  irmas: LancamentoRow[];
  itemFiltrado: ItemFiltro | null;
  itens: ItemTela[];
  cartoes: CartaoTela[];
};

function paraRow(linha: LinhaTela): LancamentoRow {
  return {
    id: linha.id,
    itemId: linha.itemId,
    cartaoId: linha.cartaoId,
    descricao: linha.descricao,
    valorCentavos: linha.valorCentavos,
    dataTransacao: linha.dataTransacao,
    competencia: linha.competencia,
    meio: linha.meio,
    parcelaN: linha.parcelaN,
    parcelaTotal: linha.parcelaTotal,
    grupoParcelaId: linha.grupoParcelaId,
  };
}

function grupoDa(linha: LinhaTela, irmas: readonly LancamentoRow[]): LancamentoRow[] {
  if (!linha.grupoParcelaId) return [paraRow(linha)];
  const doGrupo = irmas.filter((irma) => irma.grupoParcelaId === linha.grupoParcelaId);
  if (doGrupo.some((irma) => irma.id === linha.id)) return doGrupo;
  return [paraRow(linha), ...doGrupo];
}

function rotuloPagamento(linha: LinhaTela): string {
  if (linha.meio === "deb") return "Débito";
  if (linha.meio === "pix") return "Pix";
  if (linha.meio === "din") return "Dinheiro";
  const apelido = linha.cartaoApelido?.trim();
  return apelido ? apelido : "Crédito";
}

/** Parcela e fatura só ao abrir o lançamento, abaixo do título do painel (066, R2). */
function textoApoio(linha: LinhaTela): string | undefined {
  const partes: string[] = [];
  const parcela = textoParcela(linha.parcelaN, linha.parcelaTotal);
  if (parcela) partes.push(parcela);
  const fatura = textoFaturaSe(linha.meio, linha.cartaoFechamento, linha.competencia);
  if (fatura) partes.push(fatura);
  return partes.length > 0 ? partes.join(" · ") : undefined;
}

function itensComALinha(ativos: readonly ItemTela[], linha: LinhaTela | null): ItemTela[] {
  if (!linha || ativos.some((item) => item.id === linha.itemId)) return [...ativos];
  return [
    ...ativos,
    { id: linha.itemId, tipo: linha.itemTipo, grupo: linha.itemGrupo, nome: linha.itemNome },
  ];
}

function cartoesComALinha(ativos: readonly CartaoTela[], linha: LinhaTela | null): CartaoTela[] {
  if (!linha?.cartaoId || ativos.some((cartao) => cartao.id === linha.cartaoId)) return [...ativos];
  return [
    ...ativos,
    {
      id: linha.cartaoId,
      apelido: linha.cartaoApelido?.trim() || "Crédito",
      diaFechamento: linha.cartaoFechamento,
    },
  ];
}

function fraseSaem(quantidade: number): string {
  return quantidade === 1 ? "1 lançamento sai da lista." : `${quantidade} lançamentos saem da lista.`;
}

function mensagemDoAviso(aviso: Aviso): string {
  if (aviso.tipo === "salvo") return "Lançamento salvo.";
  if (aviso.falha) return "Não foi possível desfazer. A exclusão continua.";
  return aviso.count === 1 ? "Lançamento excluído." : `${aviso.count} lançamentos excluídos.`;
}

export function LancamentosTela({ competencia, linhas, irmas, itemFiltrado, itens, cartoes }: LancamentosTelaProps) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const itemAtivo = itemDoFiltro(linhas, params.get("item") ?? "", itemFiltrado);
  const itemFiltro = itemAtivo?.id ?? "";
  const pagamentoFiltro = params.get("pagamento") ?? "";
  // "+ Registrar" abre com o item e o pagamento dos filtros (070, R7).
  useFiltroRegistro(itemFiltro, pagamentoFiltro);
  const [textoBusca, setTextoBusca] = useState(q);

  const [ocultar, setOcultar] = useState(false);
  const [painel, setPainel] = useState<Painel | null>(null);
  const [dialogo, setDialogo] = useState<null | "corrigir" | "excluir">(null);
  const [gravando, setGravando] = useState(false);
  const [escopoEditar, setEscopoEditar] = useState<"one" | "future" | null>(null);
  const [escopoExcluir, setEscopoExcluir] = useState<DeleteScope | null>(null);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const focoPendente = useRef<string | null>(null);
  const registrar = useRegistrar();
  const { limparSalvo, marcarDesfazer } = useAvisoRegistrar();

  const linhaEdit = painel ? linhas.find((linha) => linha.id === painel.id) ?? null : null;
  const campos = useCamposLancamento(itensComALinha(itens, linhaEdit), cartoesComALinha(cartoes, linhaEdit), false);
  const { erros, setErros } = campos;

  useEffect(() => {
    setOcultar(window.localStorage.getItem(CHAVE_OCULTAR) === "1");
  }, []);

  useEffect(() => {
    setTextoBusca(q);
  }, [q]);

  // Um aviso por vez: o desta tela tira o "salvo" da casca, e o Desfazer impede que ele volte (067, R7).
  useEffect(() => {
    marcarDesfazer(aviso?.tipo === "desfazer");
    if (aviso) limparSalvo();
  }, [aviso, limparSalvo, marcarDesfazer]);

  useEffect(() => () => marcarDesfazer(false), [marcarDesfazer]);

  useEffect(() => {
    if (!aviso) return undefined;
    const espera = aviso.ate - Date.now();
    const timer = window.setTimeout(() => setAviso(null), Math.max(0, espera));
    return () => window.clearTimeout(timer);
  }, [aviso]);

  useEffect(() => {
    if (painel) return;
    const id = focoPendente.current;
    if (!id) return;
    // A linha saiu do mês (ou foi excluída): o foco vai ao botão de registrar da casca (067, R6).
    const elemento = id === "registrar" ? null : document.getElementById(id);
    if (elemento) elemento.focus();
    else if (!focarBotaoRegistrar()) return;
    focoPendente.current = null;
  }, [painel, linhas]);

  const grupo = linhaEdit ? grupoDa(linhaEdit, irmas) : [];

  function escreverQuery(parcial: Partial<Record<"q" | "item" | "pagamento", string>>) {
    const proximo = new URLSearchParams(params.toString());
    for (const chave of ["q", "item", "pagamento"] as const) {
      if (!(chave in parcial)) continue;
      const valorChave = parcial[chave];
      if (!valorChave) proximo.delete(chave);
      else proximo.set(chave, valorChave);
    }
    const texto = proximo.toString();
    router.replace(texto ? `${pathname}?${texto}` : pathname);
  }

  function limparItem() {
    escreverQuery({ item: "" });
    document.getElementById("filtro-item")?.focus();
  }

  function mostrarSalvo() {
    setAviso((atual) => (atual?.tipo === "desfazer" ? atual : { tipo: "salvo", ate: Date.now() + 5000 }));
  }

  function abrirEdicao(id: string) {
    const linha = linhas.find((atual) => atual.id === id);
    if (!linha) return;
    setPainel({ modo: "editar", id });
    setDialogo(null);
    campos.preencher({
      itemId: linha.itemId,
      valor: linha.valorCentavos,
      data: linha.dataTransacao.slice(0, 10),
      descricao: linha.descricao,
      pagamento: pagamentoDaLinha(linha.meio),
      cartaoId: linha.cartaoId,
    });
  }

  function fecharPainel() {
    focoPendente.current = painel ? `lancamento-${painel.id}` : null;
    setDialogo(null);
    setPainel(null);
  }

  async function gravar(scope: "one" | "future") {
    const achados = campos.validar();
    if (achados || !linhaEdit || campos.valor == null || !campos.itemId) {
      if (achados) setErros(achados);
      setDialogo(null);
      return;
    }
    setGravando(true);
    const { itemId, descricao, valorBRL, dataISO, pagamento } = campos.envio();
    const res = await editarLancamentoAction({ id: linhaEdit.id, itemId, descricao, valorBRL, dataISO, pagamento, scope });
    setGravando(false);
    if (!res.ok) {
      // Com a pergunta aberta, ela fica: a pessoa tenta de novo sem escolher outra vez (051, R3).
      setErros({ acao: "Não foi possível salvar. Os campos continuam preenchidos." });
      return;
    }
    focoPendente.current = res.competencia === competencia ? `lancamento-${linhaEdit.id}` : "registrar";
    setDialogo(null);
    setPainel(null);
    mostrarSalvo();
    router.refresh();
  }

  function aoSalvar() {
    const achados = campos.validar();
    if (achados) {
      setErros(achados);
      return;
    }
    if (grupo.length > 1) {
      setErros({});
      setEscopoEditar(null);
      setDialogo("corrigir");
      return;
    }
    void gravar("one");
  }

  async function confirmarExclusao() {
    if (!linhaEdit) return;
    if (grupo.length > 1 && !escopoExcluir) return;
    const scope: DeleteScope = grupo.length > 1 ? (escopoExcluir ?? "one") : "one";
    setGravando(true);
    const res = await excluirLancamentoAction({ id: linhaEdit.id, scope });
    setGravando(false);
    if (!res.ok) {
      setErros({ acao: "Não foi possível excluir. O lançamento continua na lista." });
      setDialogo(null);
      window.requestAnimationFrame(() => document.getElementById("excluir-lancamento")?.focus());
      return;
    }
    focoPendente.current = "registrar";
    setDialogo(null);
    setPainel(null);
    setAviso({
      tipo: "desfazer",
      ate: Date.now() + 10000,
      removed: res.removed,
      count: res.count,
      falha: false,
    });
    router.refresh();
  }

  async function desfazer() {
    if (!aviso || aviso.tipo !== "desfazer") return;
    const res = await desfazerExclusaoAction(aviso.removed);
    if (!res.ok) {
      setAviso((atual) => (atual && atual.tipo === "desfazer" ? { ...atual, falha: true } : atual));
      return;
    }
    setAviso(null);
    setDialogo(null);
    setPainel(null);
    router.refresh();
  }

  const visiveis = filtrarLancamentos(linhas, textoBusca, itemFiltro, pagamentoFiltro);
  const vazio = vazioDaLista({ linhas, visiveis: visiveis.length, texto: textoBusca, q, item: itemAtivo });
  const itensFiltro = opcoesDoFiltroDeItem(linhas, itemAtivo);
  const rodape = vazio === "mes" ? null : rodapeLista(visiveis.length, linhas.length);

  const descricaoDialogo = campos.descricao.trim() || campos.itemSelecionado?.nome || linhaEdit?.descricao || "";
  const planoExclusao = linhaEdit && escopoExcluir
    ? planDeleteLancamento(paraRow(linhaEdit), grupo, escopoExcluir)
    : null;

  return (
    <div className="mo-lancamentos">
      {vazio === "mes" ? (
        <CartaoVazio
          titulo={`Nenhum lançamento em ${textoMes(competencia)}`}
          frase="Registre cada gasto ou receita para acompanhar o que já foi usado no mês."
          acao={{ rotulo: "Registrar lançamento", onPress: () => registrar("vazio") }}
        />
      ) : (
        <div className="mo-lancamentos__filtros">
          <CampoBusca
            id="busca-lancamentos"
            rotulo="Buscar por descrição"
            valor={textoBusca}
            rotuloLimpar="Limpar busca"
            controlesId="tabela-lancamentos"
            onMudar={(texto) => {
              setTextoBusca(texto);
              escreverQuery({ q: texto });
            }}
          />
          <div className="mo-lancamentos__botoes">
            <FiltroLista
              id="filtro-item"
              rotulo="Item"
              valor={itemFiltro}
              opcoes={[{ valor: "", rotulo: "Todos os itens" }, ...itensFiltro]}
              onMudar={(valorEscolhido) => escreverQuery({ item: valorEscolhido })}
            />
            <FiltroLista
              id="filtro-pagamento"
              rotulo="Pagamento"
              valor={pagamentoFiltro}
              opcoes={OPCOES_PAGAMENTO}
              onMudar={(valorEscolhido) => escreverQuery({ pagamento: valorEscolhido })}
            />
          </div>
        </div>
      )}

      <div id="tabela-lancamentos" className="mo-lancamentos__resultado">
        {vazio === "mes" ? null : (
        <Cartao rotulo="Lançamentos">
        {visiveis.length > 0 ? (
          <Tabela
            caption={`Lançamentos de ${textoMesAno(competencia)}`}
            colunas={COLUNAS}
            idPrefixo="lancamento-"
            linhas={visiveis.map((linha) => ({
              id: linha.id,
              nomeAcao: `Editar ${linha.descricao}`,
              marca: marcaParcela(linha.parcelaN, linha.parcelaTotal) ?? undefined,
              celulas: {
                data: textoData(linha.dataTransacao),
                descricao: linha.descricao,
                item: linha.itemNome,
                pagamento: rotuloPagamento(linha),
                valor: ocultar ? MASCARA : textoValor(linha.valorCentavos),
              },
            }))}
            onSelecionar={abrirEdicao}
          />
        ) : null}
        {vazio === "busca" ? (
          <>
            <p>{`Nenhum resultado para "${textoBusca.trim()}"`}</p>
            <p>Confira a descrição ou limpe a busca para ver todos os lançamentos.</p>
          </>
        ) : null}
        {vazio === "item" && itemAtivo ? (
          <CartaoVazio
            titulo={`Nenhum lançamento de ${itemAtivo.nome} neste mês.`}
            frase="Limpe o filtro de item para ver os outros lançamentos."
            acao={{ rotulo: "Limpar filtro", variante: "secundario", onPress: limparItem }}
          />
        ) : null}
        {vazio === "filtro" ? <p>Nenhum lançamento com esses filtros.</p> : null}
        </Cartao>
        )}
        {rodape ? <p className="mo-lancamentos__rodape">{rodape}</p> : null}
      </div>

      <FormularioContainer
        aberto={painel !== null}
        titulo="Editar lançamento"
        apoio={linhaEdit ? textoApoio(linhaEdit) : undefined}
        textoSalvar="Salvar"
        salvarDesabilitado={gravando}
        onCancelar={fecharPainel}
        onSalvar={aoSalvar}
        pergunta={dialogo === "corrigir" && linhaEdit ? {
          titulo: "Corrigir parcelamento",
          descricao: `${descricaoDialogo} · parcela ${linhaEdit.parcelaN} de ${linhaEdit.parcelaTotal}. Escolha o alcance da correção.`,
          textoConfirmar: "Salvar",
          confirmarDesabilitado: escopoEditar === null || gravando,
          erro: erros.acao,
          onCancelar: () => setDialogo(null),
          onConfirmar: () => {
            if (escopoEditar) void gravar(escopoEditar);
          },
          children: (
            <OpcaoUnica
              nome="alcance-edicao"
              rotuloGrupo="Alcance da correção"
              opcoes={ALCANCE_EDICAO}
              selecionado={escopoEditar}
              onSelecionar={setEscopoEditar}
            />
          ),
        } : undefined}
      >
        <CamposLancamento campos={campos} chave={painel ? painel.id : "fechado"}>
          {painel ? (
            <button
              id="excluir-lancamento"
              type="button"
              className="mo-botao mo-botao--destrutivo"
              onClick={() => {
                setEscopoExcluir(null);
                setDialogo("excluir");
              }}
            >
              Excluir lançamento
            </button>
          ) : null}
        </CamposLancamento>
      </FormularioContainer>

      {dialogo === "excluir" && linhaEdit ? (
        <Dialogo
          aberto
          titulo={grupo.length > 1 ? "Excluir parcela?" : "Excluir lançamento?"}
          descricao={grupo.length > 1
            ? `${linhaEdit.descricao} · parcela ${linhaEdit.parcelaN} de ${linhaEdit.parcelaTotal}. Escolha o alcance da exclusão.`
            : "1 lançamento sai da lista. Você pode desfazer por 10 segundos."}
          textoConfirmar="Excluir lançamento"
          tipoConfirmar="destrutivo"
          confirmarDesabilitado={gravando || (grupo.length > 1 && escopoExcluir === null)}
          onCancelar={() => setDialogo(null)}
          onConfirmar={() => void confirmarExclusao()}
        >
          {grupo.length > 1 ? (
            <div className="mo-lancamentos__opcoes">
              <OpcaoUnica
                nome="alcance-exclusao"
                rotuloGrupo="Alcance da exclusão"
                opcoes={ALCANCE_EXCLUSAO}
                selecionado={escopoExcluir}
                onSelecionar={setEscopoExcluir}
              />
              {planoExclusao && planoExclusao.ok ? <p>{fraseSaem(planoExclusao.count)}</p> : null}
              <p>Você pode desfazer por 10 segundos.</p>
            </div>
          ) : null}
        </Dialogo>
      ) : null}

      {aviso ? (
        <Snackbar
          mensagem={mensagemDoAviso(aviso)}
          onDesfazer={aviso.tipo === "desfazer" ? () => void desfazer() : undefined}
        />
      ) : null}
    </div>
  );
}
