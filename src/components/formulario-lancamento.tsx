"use client";

import { useState, type ReactNode } from "react";
import { Campo, CampoData, CampoMoeda, LinhaCampos, Select, Switch } from "@meu-orcamento/design-system";
import { buildLancamentoDraft, ERRO_PARCELA_ZERADA, ERRO_PARCELAS, erroParcelaInicial } from "@/domain/lancamentos";
import { textoPrevia } from "@/domain/lancamentos-lista";

/** Campos de "Registrar lançamento" e "Editar lançamento" (045, 060), usados por Lançamentos e pela casca (067, R3). */

const ORDEM_ITENS = [
  { tipo: "R", rotulo: "Receitas" },
  { tipo: "F", rotulo: "Fixas" },
  { tipo: "V", rotulo: "Variáveis" },
  { tipo: "E", rotulo: "Anuais" },
] as const;

const PAGAMENTOS = [
  { valor: "deb", rotulo: "Débito" },
  { valor: "pix", rotulo: "Pix" },
  { valor: "din", rotulo: "Dinheiro" },
  { valor: "credito", rotulo: "Crédito" },
] as const;

export type PagamentoForm = (typeof PAGAMENTOS)[number]["valor"];

export type ItemTela = {
  id: string;
  tipo: string;
  grupo: string;
  nome: string;
};

export type CartaoTela = {
  id: string;
  apelido: string;
  diaFechamento: number | null;
};

export type ErrosLancamento = {
  item?: string;
  valor?: string;
  data?: string;
  cartao?: string;
  parcelas?: string;
  parcelaInicial?: string;
  acao?: string;
};

export type ValoresIniciais = {
  itemId: string | null;
  valor: number | null;
  data: string;
  descricao: string;
  pagamento: PagamentoForm;
  cartaoId: string | null;
};

export function dataValida(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [ano, mes, dia] = iso.split("-").map(Number);
  if (ano === undefined || mes === undefined || dia === undefined) return false;
  const data = new Date(ano, mes - 1, dia);
  return data.getFullYear() === ano && data.getMonth() === mes - 1 && data.getDate() === dia;
}

export function centavosParaEntrada(centavos: number): string {
  const inteiro = Math.trunc(centavos);
  const absoluto = Math.abs(inteiro);
  const reais = Math.trunc(absoluto / 100);
  const cent = absoluto % 100;
  return `${inteiro < 0 ? "-" : ""}${reais},${String(cent).padStart(2, "0")}`;
}

export function pagamentoDaLinha(meio: string): PagamentoForm {
  if (meio === "pix" || meio === "din") return meio;
  if (meio === "cartao") return "credito";
  return "deb";
}

function gruposDeItens(itens: readonly ItemTela[]) {
  return ORDEM_ITENS.map((grupo) => ({
    rotulo: grupo.rotulo,
    opcoes: itens
      .filter((item) => item.tipo === grupo.tipo)
      .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"))
      .map((item) => ({ valor: item.id, rotulo: `${item.nome} · ${item.grupo}` })),
  })).filter((grupo) => grupo.opcoes.length > 0);
}

/** Só dígitos. Vazio, sinal, vírgula ou letra: NaN. */
function lerInteiro(texto: string): number {
  return /^\d+$/.test(texto.trim()) ? Number(texto) : Number.NaN;
}

/** Estado dos campos. `novo` liga o parcelamento, que só existe ao registrar. */
export function useCamposLancamento(itens: readonly ItemTela[], cartoes: readonly CartaoTela[], novo: boolean) {
  const [itemId, setItemId] = useState<string | null>(null);
  const [valor, setValor] = useState<number | null>(null);
  const [data, setData] = useState("");
  const [descricao, setDescricao] = useState("");
  const [pagamento, setPagamento] = useState<PagamentoForm>("deb");
  const [cartaoId, setCartaoId] = useState<string | null>(null);
  const [parcelar, setParcelar] = useState(false);
  const [parcelasTexto, setParcelasTexto] = useState("2");
  const [inicialTexto, setInicialTexto] = useState("1");
  const [erros, setErros] = useState<ErrosLancamento>({});

  const itemSelecionado = itens.find((item) => item.id === itemId) ?? null;
  const cartaoSelecionado = cartoes.find((cartao) => cartao.id === cartaoId) ?? null;
  const parcelando = novo && pagamento === "credito" && parcelar;
  const quantidadeParcelas = parcelando ? lerInteiro(parcelasTexto) : 1;
  const parcelaInicial = parcelando ? lerInteiro(inicialTexto) : 1;
  const parcelasValidas = quantidadeParcelas >= 1 && quantidadeParcelas <= 60;
  const inicialValida = parcelaInicial >= 1 && parcelaInicial <= quantidadeParcelas;
  const draft = novo && itemSelecionado && valor != null && valor > 0 && dataValida(data) && parcelasValidas && inicialValida && (pagamento !== "credito" || cartaoId)
    ? buildLancamentoDraft({
        itemId: itemSelecionado.id,
        itemNome: itemSelecionado.nome,
        itemTipo: itemSelecionado.tipo,
        descricao,
        valorBRL: centavosParaEntrada(valor),
        dataISO: data,
        pagamento: pagamento === "credito" ? (cartaoId ?? "") : pagamento,
        parcelas: quantidadeParcelas,
        parcelaInicial,
        diaFechamentoCartao: cartaoSelecionado?.diaFechamento ?? null,
      })
    : null;
  const previa = draft && draft.ok
    ? textoPrevia(draft.parcelas, {
        cartao: pagamento === "credito",
        diaFechamento: cartaoSelecionado?.diaFechamento ?? null,
      })
    : null;

  function preencher(inicio: ValoresIniciais) {
    setItemId(inicio.itemId);
    setValor(inicio.valor);
    setData(inicio.data);
    setDescricao(inicio.descricao);
    setPagamento(inicio.pagamento);
    setCartaoId(inicio.cartaoId);
    setParcelar(false);
    setParcelasTexto("2");
    setInicialTexto("1");
    setErros({});
  }

  function validar(): ErrosLancamento | null {
    const achados: ErrosLancamento = {};
    if (!itemId) achados.item = "Selecione o item.";
    if (valor == null || valor <= 0) achados.valor = "Informe um valor maior que zero.";
    if (!dataValida(data)) achados.data = "Data inválida.";
    if (pagamento === "credito" && !cartaoId) achados.cartao = "Selecione o cartão.";
    if (parcelando) {
      if (!parcelasValidas) achados.parcelas = ERRO_PARCELAS;
      else if (!inicialValida) achados.parcelaInicial = erroParcelaInicial(quantidadeParcelas);
      if (parcelasValidas && valor != null && valor > 0 && valor < quantidadeParcelas) achados.valor = ERRO_PARCELA_ZERADA;
    }
    return Object.keys(achados).length > 0 ? achados : null;
  }

  /** O que vai para a ação de gravar, com o valor em reais como o servidor lê (centavos inteiros na origem). */
  function envio() {
    return {
      itemId: itemId ?? "",
      descricao: descricao.trim() ? descricao : undefined,
      valorBRL: centavosParaEntrada(valor ?? 0),
      dataISO: data,
      pagamento: pagamento === "credito" ? (cartaoId ?? "") : pagamento,
      parcelas: quantidadeParcelas,
      parcelaInicial,
    };
  }

  return {
    novo,
    itens,
    cartoes,
    itemId, setItemId,
    valor, setValor,
    data, setData,
    descricao, setDescricao,
    pagamento, setPagamento,
    cartaoId, setCartaoId,
    parcelar, setParcelar,
    parcelasTexto, setParcelasTexto,
    inicialTexto, setInicialTexto,
    erros, setErros,
    itemSelecionado,
    parcelando,
    parcelaInicial,
    inicialValida,
    previa,
    preencher,
    validar,
    envio,
  };
}

export type CamposLancamentoEstado = ReturnType<typeof useCamposLancamento>;

/** Os campos, na ordem do artboard web-lanc-registrar. `children` vem depois do erro (ex.: "Excluir lançamento"). */
export function CamposLancamento({ campos, chave, children }: { campos: CamposLancamentoEstado; chave: string; children?: ReactNode }) {
  const { erros, setErros } = campos;
  return (
    <div key={chave} className="mo-formulario__campos">
      <Select
        id="item"
        rotulo="Item"
        valor={campos.itemId}
        placeholder="Escolha"
        erro={erros.item}
        grupos={gruposDeItens(campos.itens)}
        onMudar={(valorEscolhido) => {
          campos.setItemId(valorEscolhido);
          setErros((atual) => ({ ...atual, item: undefined, acao: undefined }));
        }}
      />
      <LinhaCampos>
        <CampoMoeda
          id="valor"
          rotulo="Valor (R$)"
          valor={campos.valor}
          erro={erros.valor}
          ajuda={campos.parcelando && campos.inicialValida && campos.parcelaInicial > 1 ? "Valor total da compra, com as parcelas anteriores." : undefined}
          onMudar={(centavos) => {
            campos.setValor(centavos);
            setErros((atual) => ({ ...atual, valor: undefined, acao: undefined }));
          }}
        />
        <CampoData
          id="data"
          rotulo="Data"
          valor={campos.data}
          erro={erros.data}
          onMudar={(valorEscolhido) => {
            campos.setData(valorEscolhido);
            setErros((atual) => ({ ...atual, data: undefined, acao: undefined }));
          }}
        />
      </LinhaCampos>
      <Campo
        id="descricao"
        rotulo="Descrição"
        valor={campos.descricao}
        onMudar={(valorEscolhido) => {
          campos.setDescricao(valorEscolhido);
          setErros((atual) => ({ ...atual, acao: undefined }));
        }}
      />
      <Select
        id="pagamento"
        rotulo="Pagamento"
        valor={campos.pagamento}
        grupos={[{ rotulo: "Formas", opcoes: [...PAGAMENTOS] }]}
        onMudar={(valorEscolhido) => {
          const proximo = valorEscolhido === "pix" || valorEscolhido === "din" || valorEscolhido === "credito" ? valorEscolhido : "deb";
          campos.setPagamento(proximo);
          if (proximo !== "credito") {
            campos.setCartaoId(null);
            campos.setParcelar(false);
          }
          setErros((atual) => ({ ...atual, cartao: undefined, parcelas: undefined, parcelaInicial: undefined, acao: undefined }));
        }}
      />
      {campos.pagamento === "credito" ? (
        campos.cartoes.length === 0 ? (
          <p>Nenhum cartão ativo.</p>
        ) : (
          <Select
            id="cartao"
            rotulo="Cartão"
            valor={campos.cartaoId}
            placeholder="Escolha"
            erro={erros.cartao}
            grupos={[{
              rotulo: "Cartões",
              opcoes: campos.cartoes.map((cartao) => ({ valor: cartao.id, rotulo: cartao.apelido })),
            }]}
            onMudar={(valorEscolhido) => {
              campos.setCartaoId(valorEscolhido);
              setErros((atual) => ({ ...atual, cartao: undefined, acao: undefined }));
            }}
          />
        )
      ) : null}
      {campos.novo && campos.pagamento === "credito" ? (
        <Switch id="parcelar" rotulo="Parcelar" marcado={campos.parcelar} onMudar={(marcado) => {
          campos.setParcelar(marcado);
          campos.setParcelasTexto("2");
          campos.setInicialTexto("1");
          setErros((atual) => ({ ...atual, parcelas: undefined, parcelaInicial: undefined, acao: undefined }));
        }} />
      ) : null}
      {campos.parcelando ? (
        <Campo
          id="parcelas"
          rotulo="Parcelas"
          valor={campos.parcelasTexto}
          teclado="numerico"
          erro={erros.parcelas}
          onMudar={(valorEscolhido) => {
            campos.setParcelasTexto(valorEscolhido);
            setErros((atual) => ({ ...atual, valor: undefined, parcelas: undefined, parcelaInicial: undefined, acao: undefined }));
          }}
        />
      ) : null}
      {campos.parcelando ? (
        <Campo
          id="parcela-inicial"
          rotulo="Começa na parcela"
          valor={campos.inicialTexto}
          teclado="numerico"
          erro={erros.parcelaInicial}
          onMudar={(valorEscolhido) => {
            campos.setInicialTexto(valorEscolhido);
            setErros((atual) => ({ ...atual, parcelaInicial: undefined, acao: undefined }));
          }}
        />
      ) : null}
      {campos.previa ? (
        <div className="mo-lancamentos__previa">
          {campos.previa.titulo ? <p>{campos.previa.titulo}</p> : null}
          {campos.previa.linhas.map((linha) => <p key={linha}>{linha}</p>)}
          {campos.previa.aviso ? <p>{campos.previa.aviso}</p> : null}
        </div>
      ) : null}
      {erros.acao ? <p role="alert">{erros.acao}</p> : null}
      {children}
    </div>
  );
}
