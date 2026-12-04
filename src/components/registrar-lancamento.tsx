"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { FormularioContainer, Snackbar } from "@meu-orcamento/design-system";
import { criarLancamentoAction } from "@/app/actions/lancamentos";
import { CamposLancamento, useCamposLancamento, type CartaoTela, type ItemTela } from "@/components/formulario-lancamento";
import { hojeDeBrasilia } from "@/domain/hoje";
import { preenchimentoDoFiltro, type FiltroRegistro } from "@/domain/preenchimento-registro";
import { dataInicialRegistro } from "@/domain/registro-data";

/** "Registrar lançamento" de qualquer tela (067, D-28): o botão da lateral, o flutuante e o vazio de Lançamentos abrem o mesmo formulário. */

export type OrigemRegistro = "lateral" | "flutuante" | "vazio";

export const ID_REGISTRAR_LATERAL = "registrar-lateral";
export const ID_REGISTRAR_FLUTUANTE = "registrar-flutuante";

type Carga = "carregando" | "erro" | "pronto";

/** Ação própria da tela, a segunda opção do "+ Novo" (070, R2): ex. "Item em Variáveis". */
export type AcaoTela = { rotulo: string; abrir: () => void };

type Contexto = {
  abrir: (origem: OrigemRegistro) => void;
  acaoTela: AcaoTela | null;
  definirAcaoTela: (acao: AcaoTela | null) => void;
  /** Filtros ativos de Lançamentos, que preenchem o formulário (070, R7). */
  definirFiltro: (filtro: FiltroRegistro | null) => void;
  /** Lançamentos mostra o próprio aviso: o "salvo" da casca sai, para não haver dois no mesmo lugar. */
  limparSalvo: () => void;
  /** Com Desfazer na tela, o "salvo" da casca não aparece por cima (051, CA6). */
  marcarDesfazer: (ativo: boolean) => void;
};

const nada = () => undefined;
const ContextoRegistrar = createContext<Contexto>({
  abrir: nada,
  acaoTela: null,
  definirAcaoTela: nada,
  definirFiltro: nada,
  limparSalvo: nada,
  marcarDesfazer: nada,
});

export function useRegistrar(): (origem: OrigemRegistro) => void {
  return useContext(ContextoRegistrar).abrir;
}

/** A ação da tela, para a casca montar o "+ Novo" (070, R2). */
export function useAcaoTelaAtual(): AcaoTela | null {
  return useContext(ContextoRegistrar).acaoTela;
}

/** A tela declara a sua ação própria enquanto está aberta; null, nenhuma (070, R1, R2). */
export function useAcaoDaTela(rotulo: string | null, abrir: () => void): void {
  const { definirAcaoTela } = useContext(ContextoRegistrar);
  const funcao = useRef(abrir);
  funcao.current = abrir;
  useEffect(() => {
    definirAcaoTela(rotulo === null ? null : { rotulo, abrir: () => funcao.current() });
    return () => definirAcaoTela(null);
  }, [rotulo, definirAcaoTela]);
}

/** Lançamentos informa os filtros ativos de item e pagamento (070, R7). */
export function useFiltroRegistro(itemId: string, pagamento: string): void {
  const { definirFiltro } = useContext(ContextoRegistrar);
  useEffect(() => {
    definirFiltro({ itemId, pagamento });
    return () => definirFiltro(null);
  }, [itemId, pagamento, definirFiltro]);
}

export function useAvisoRegistrar(): Pick<Contexto, "limparSalvo" | "marcarDesfazer"> {
  const { limparSalvo, marcarDesfazer } = useContext(ContextoRegistrar);
  return { limparSalvo, marcarDesfazer };
}

function visivel(elemento: HTMLElement | null): elemento is HTMLElement {
  return elemento !== null && elemento.getClientRects().length > 0;
}

/** Foco no botão de registrar que está na tela: a lateral a partir de 720 px, o flutuante abaixo (067, R6). */
export function focarBotaoRegistrar(): boolean {
  for (const id of [ID_REGISTRAR_LATERAL, ID_REGISTRAR_FLUTUANTE]) {
    const botao = document.getElementById(id);
    if (visivel(botao)) {
      botao.focus();
      return true;
    }
  }
  return false;
}

function focarOrigem(origem: OrigemRegistro) {
  if (origem === "vazio") {
    const vazio = document.querySelector<HTMLElement>(".mo-cartao-vazio button");
    if (visivel(vazio)) {
      vazio.focus();
      return;
    }
  }
  focarBotaoRegistrar();
}

export function ProvedorRegistrar({ mesDaTela, children }: { mesDaTela: string | null; children: ReactNode }) {
  const router = useRouter();
  const [aberto, setAberto] = useState(false);
  const [carga, setCarga] = useState<Carga>("carregando");
  const [itens, setItens] = useState<ItemTela[]>([]);
  const [cartoes, setCartoes] = useState<CartaoTela[]>([]);
  const [gravando, setGravando] = useState(false);
  const [salvoAte, setSalvoAte] = useState<number | null>(null);
  const [abertura, setAbertura] = useState(0);
  const [acaoTela, setAcaoTela] = useState<AcaoTela | null>(null);
  const filtro = useRef<FiltroRegistro | null>(null);
  /** Abriu antes de os itens chegarem: o preenchimento pelo filtro entra quando chegam (070, R7). */
  const filtroPendente = useRef(false);
  const origem = useRef<OrigemRegistro>("lateral");
  const focoPendente = useRef(false);
  const focoNoCampo = useRef(false);
  const desfazerAtivo = useRef(false);
  const campos = useCamposLancamento(itens, cartoes, true);
  const mes = useRef(mesDaTela);
  mes.current = mesDaTela;
  const preencher = useRef(campos.preencher);
  preencher.current = campos.preencher;

  /** Com a lista já carregada, ela continua na tela enquanto a nova chega: sem piscar "Carregando". */
  const carregar = useCallback(async () => {
    setCarga((atual) => (atual === "pronto" ? atual : "carregando"));
    // Pela API e não por ação do servidor: a ação passa pelo roteador do Next, que quebra quando a página falhou ao carregar.
    try {
      const [respItens, respCartoes] = await Promise.all([
        fetch("/api/v1/itens", { cache: "no-store" }),
        fetch("/api/v1/cartoes", { cache: "no-store" }),
      ]);
      if (!respItens.ok || !respCartoes.ok) {
        setCarga("erro");
        return;
      }
      const corpoItens = (await respItens.json()) as { itens: ItemTela[] };
      const corpoCartoes = (await respCartoes.json()) as { cartoes: (CartaoTela & { ativo: boolean })[] };
      setItens(corpoItens.itens.map(({ id, tipo, grupo, nome }) => ({ id, tipo, grupo, nome })));
      setCartoes(corpoCartoes.cartoes.filter((c) => c.ativo).map(({ id, apelido, diaFechamento }) => ({ id, apelido, diaFechamento })));
      setCarga("pronto");
    } catch {
      setCarga("erro");
    }
  }, []);

  const listas = useRef({ itens, cartoes, carga });
  listas.current = { itens, cartoes, carga };

  const preencherPeloContexto = useCallback(() => {
    const { itens: ativos, cartoes: ativosCartao } = listas.current;
    const inicio = preenchimentoDoFiltro(filtro.current, ativos.map((i) => i.id), ativosCartao.map((c) => c.id));
    preencher.current({
      itemId: inicio.itemId,
      valor: null,
      data: dataInicialRegistro(mes.current, hojeDeBrasilia()),
      descricao: "",
      pagamento: inicio.pagamento,
      cartaoId: inicio.cartaoId,
    });
  }, []);

  const abrir = useCallback((de: OrigemRegistro) => {
    origem.current = de;
    preencherPeloContexto();
    filtroPendente.current = filtro.current !== null && listas.current.carga !== "pronto";
    focoNoCampo.current = true;
    setAbertura((n) => n + 1);
    setAberto(true);
    void carregar();
  }, [carregar, preencherPeloContexto]);

  useEffect(() => {
    if (!aberto || carga !== "pronto" || !filtroPendente.current) return;
    filtroPendente.current = false;
    preencherPeloContexto();
  }, [aberto, carga, itens, cartoes, preencherPeloContexto]);

  // Montado no navegador, o botão de registrar já responde: a página fica marcada (os testes esperam por isso).
  useEffect(() => {
    void carregar();
    document.body.dataset.registrar = "pronto";
    return () => {
      delete document.body.dataset.registrar;
    };
  }, [carregar]);

  /** Ao abrir, o foco vai ao primeiro campo assim que os itens estão na tela (045: foco em Item). */
  useEffect(() => {
    if (!aberto || carga !== "pronto" || !focoNoCampo.current) return;
    focoNoCampo.current = false;
    document.getElementById("item")?.focus();
  }, [aberto, carga, abertura]);

  useEffect(() => {
    if (aberto || !focoPendente.current) return;
    focoPendente.current = false;
    focarOrigem(origem.current);
  }, [aberto]);

  useEffect(() => {
    if (salvoAte === null) return undefined;
    const timer = window.setTimeout(() => setSalvoAte(null), Math.max(0, salvoAte - Date.now()));
    return () => window.clearTimeout(timer);
  }, [salvoAte]);

  function fechar() {
    focoPendente.current = true;
    setAberto(false);
  }

  async function salvar() {
    const achados = campos.validar();
    if (achados) {
      campos.setErros(achados);
      return;
    }
    setGravando(true);
    // Sem conexão a ação lança em vez de responder: conta como falha, e o formulário continua aberto (R5).
    const res = await criarLancamentoAction(campos.envio()).catch(() => ({ ok: false as const }));
    setGravando(false);
    if (!res.ok) {
      campos.setErros({ acao: "Não foi possível salvar. Os campos continuam preenchidos." });
      return;
    }
    fechar();
    if (!desfazerAtivo.current) setSalvoAte(Date.now() + 5000);
    router.refresh();
  }

  function irParaOrcamento() {
    setAberto(false);
    router.push(mes.current ? `/app/orcamento?mes=${mes.current}` : "/app/orcamento");
  }

  const contexto = useMemo<Contexto>(() => ({
    abrir,
    acaoTela,
    definirAcaoTela: setAcaoTela,
    definirFiltro: (novo) => {
      filtro.current = novo;
    },
    limparSalvo: () => setSalvoAte(null),
    marcarDesfazer: (ativo) => {
      desfazerAtivo.current = ativo;
    },
  }), [abrir, acaoTela]);

  const semItens = carga === "pronto" && itens.length === 0;

  return (
    <ContextoRegistrar.Provider value={contexto}>
      {children}
      <FormularioContainer
        aberto={aberto}
        titulo="Registrar lançamento"
        textoSalvar="Salvar"
        salvarDesabilitado={gravando || carga !== "pronto" || semItens}
        onCancelar={fechar}
        onSalvar={() => void salvar()}
      >
        {carga === "carregando" ? <p className="mo-registrar__estado" aria-live="polite">Carregando itens…</p> : null}
        {carga === "erro" ? (
          <p className="mo-registrar__estado" role="alert">Não foi possível carregar os itens. Feche e tente de novo.</p>
        ) : null}
        {semItens ? (
          <div className="mo-registrar__estado">
            <p>Para registrar, crie um item no Orçamento.</p>
            <button type="button" className="mo-botao mo-botao--secundario" onClick={irParaOrcamento}>
              Ir para o Orçamento
            </button>
          </div>
        ) : null}
        {carga === "pronto" && !semItens ? <CamposLancamento campos={campos} chave={`novo-${abertura}`} /> : null}
      </FormularioContainer>
      {salvoAte !== null ? <Snackbar mensagem="Lançamento salvo." /> : null}
    </ContextoRegistrar.Provider>
  );
}
