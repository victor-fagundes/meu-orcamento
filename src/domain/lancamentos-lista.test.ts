import { describe, expect, it } from "vitest";
import { buildLancamentoDraft } from "@/domain/lancamentos";
import {
  filtrarLancamentos,
  itemDoFiltro,
  marcaParcela,
  opcoesDoFiltroDeItem,
  rodapeLista,
  textoFatura,
  textoFaturaSe,
  textoParcela,
  textoPrevia,
  vazioDaLista,
  type LinhaFiltro,
} from "@/domain/lancamentos-lista";

const LINHAS: LinhaFiltro[] = [
  { id: "1", descricao: "Uber", itemNome: "Transporte", itemId: "taxi", meio: "deb" },
  { id: "2", descricao: "Feira", itemNome: "açúcar", itemId: "feira", meio: "pix" },
  { id: "3", descricao: "Notebook", itemNome: "Eletrônicos", itemId: "abc", meio: "cartao" },
  { id: "4", descricao: "Mercado", itemNome: "Eletrônicos", itemId: "abc", meio: "deb" },
  { id: "5", descricao: "Posto", itemNome: "Combustível", itemId: "comb", meio: "cartao" },
];

describe("textos da lista", () => {
  it("escreve a parcela e omite a vista", () => {
    expect(textoParcela(2, 6)).toBe("Parcela 2 de 6 · restam 4");
    expect(textoParcela(3, 3)).toBe("Parcela 3 de 3 · restam 0");
    expect(textoParcela(null, null)).toBeNull();
    expect(textoParcela(1, 1)).toBeNull();
  });

  it("escreve a fatura só no cartão com fechamento de 1 a 28", () => {
    expect(textoFatura("2026-06")).toBe("Fatura 06/2026");
    expect(textoFaturaSe("cartao", null, "2026-06")).toBeNull();
    expect(textoFaturaSe("cartao", 0, "2026-06")).toBeNull();
    expect(textoFaturaSe("cartao", 29, "2026-06")).toBeNull();
    expect(textoFaturaSe("deb", 25, "2026-06")).toBeNull();
    expect(textoFaturaSe("cartao", 25, "2026-06")).toBe("Fatura 06/2026");
  });
});

describe("marca de parcela e rodapé (066)", () => {
  it("parcela vira marca curta com texto para leitor de tela (R1)", () => {
    expect(marcaParcela(1, 3)).toEqual({ texto: "1/3", leitor: "parcela 1 de 3" });
    expect(marcaParcela(4, 10)).toEqual({ texto: "4/10", leitor: "parcela 4 de 10" });
  });

  it("à vista não tem marca (R1)", () => {
    expect(marcaParcela(null, null)).toBeNull();
    expect(marcaParcela(1, 1)).toBeNull();
  });

  it("rodapé mostra quantos aparecem do total do mês (R4)", () => {
    expect(rodapeLista(12, 14)).toBe("Mostrando 12 de 14 lançamentos do mês.");
    expect(rodapeLista(14, 14)).toBe("Mostrando 14 de 14 lançamentos do mês.");
    expect(rodapeLista(1, 1)).toBe("Mostrando 1 de 1 lançamento do mês.");
  });

  it("sem lançamento visível não há rodapé (R4)", () => {
    expect(rodapeLista(0, 14)).toBeNull();
  });
});

describe("filtrarLancamentos", () => {
  it("compara descrição e item sem tirar o acento e conserva a ordem", () => {
    expect(filtrarLancamentos(LINHAS, "uber", "", "").map((linha) => linha.id)).toEqual(["1"]);
    expect(filtrarLancamentos(LINHAS, "UBER", "", "").map((linha) => linha.id)).toEqual(["1"]);
    expect(filtrarLancamentos(LINHAS, "acucar", "", "")).toEqual([]);
    expect(filtrarLancamentos(LINHAS, "açúcar", "", "").map((linha) => linha.id)).toEqual(["2"]);
    expect(filtrarLancamentos(LINHAS, "", "", "").map((linha) => linha.id)).toEqual(["1", "2", "3", "4", "5"]);
  });

  it("cruza item e crédito e o crédito reúne os cartões", () => {
    expect(filtrarLancamentos(LINHAS, "", "abc", "cartao").map((linha) => linha.id)).toEqual(["3"]);
    expect(filtrarLancamentos(LINHAS, "", "", "cartao").map((linha) => linha.id)).toEqual(["3", "5"]);
    expect(filtrarLancamentos(LINHAS, "", "", "deb").map((linha) => linha.id)).toEqual(["1", "4"]);
  });
});

describe("filtro de item (053, R4)", () => {
  const mercado = { id: "mercado", nome: "Mercado" };

  it("usa o nome da linha do mês ou o da conta quando o mês não tem o item", () => {
    expect(itemDoFiltro(LINHAS, "abc", null)).toEqual({ id: "abc", nome: "Eletrônicos" });
    expect(itemDoFiltro(LINHAS, "mercado", mercado)).toEqual(mercado);
  });

  it("ignora vazio, inexistente e de outra conta", () => {
    expect(itemDoFiltro(LINHAS, "", mercado)).toBeNull();
    expect(itemDoFiltro(LINHAS, "alheio", null)).toBeNull();
    expect(itemDoFiltro(LINHAS, "alheio", mercado)).toBeNull();
  });

  it("acrescenta o item filtrado às opções, na ordem alfabética e sem repetir", () => {
    expect(opcoesDoFiltroDeItem(LINHAS, mercado).map((opcao) => opcao.rotulo)).toEqual([
      "açúcar", "Combustível", "Eletrônicos", "Mercado", "Transporte",
    ]);
    expect(opcoesDoFiltroDeItem(LINHAS, { id: "abc", nome: "Eletrônicos" })).toHaveLength(4);
    expect(opcoesDoFiltroDeItem(LINHAS, null)).toHaveLength(4);
  });

  it("diz por que a lista está vazia", () => {
    const vazio = (entrada: Partial<Parameters<typeof vazioDaLista>[0]>) =>
      vazioDaLista({ linhas: LINHAS, visiveis: 0, texto: "", q: "", item: null, ...entrada });
    expect(vazio({ visiveis: 1, item: mercado })).toBeNull();
    expect(vazio({ item: mercado })).toBe("item");
    expect(vazio({ item: mercado, texto: "uber" })).toBe("busca");
    expect(vazio({ item: { id: "abc", nome: "Eletrônicos" } })).toBe("filtro");
    expect(vazio({ item: null })).toBe("filtro");
    expect(vazio({ linhas: [], item: mercado })).toBe("mes");
    expect(vazio({ linhas: [], texto: "uber", q: "uber", item: mercado })).toBe("busca");
  });
});

describe("prévia", () => {
  it("mostra centavos desiguais a partir do rascunho de R$ 100,00 em 3x", () => {
    const draft = buildLancamentoDraft({
      itemId: "item",
      itemNome: "Notebook",
      itemTipo: "V",
      valorBRL: "100,00",
      dataISO: "2026-05-26",
      pagamento: "cartao-1",
      parcelas: 3,
      diaFechamentoCartao: 25,
    });
    expect(draft.ok).toBe(true);
    if (!draft.ok) return;
    expect(draft.parcelas.map((parcela) => parcela.valorCentavos)).toEqual([3334, 3333, 3333]);
    expect(draft.parcelas.map((parcela) => parcela.competencia)).toEqual(["2026-06", "2026-07", "2026-08"]);
    const previa = textoPrevia(draft.parcelas, { cartao: true, diaFechamento: 25 });
    expect(previa.titulo).toBe("Prévia: 3 parcelas");
    expect(previa.linhas).toEqual([
      "Jun/2026 · R$ 33,34",
      "Jul/2026 · R$ 33,33",
      "Ago/2026 · R$ 33,33",
    ]);
    expect(previa.aviso).toBeNull();
  });

  it("junta o valor quando as parcelas são iguais", () => {
    const previa = textoPrevia(
      [
        { competencia: "2026-11", valorCentavos: 100000 },
        { competencia: "2026-12", valorCentavos: 100000 },
        { competencia: "2027-01", valorCentavos: 100000 },
      ],
      { cartao: true, diaFechamento: 25 },
    );
    expect(previa.titulo).toBe("Prévia: 3 parcelas de R$ 1.000,00");
  });

  it("avisa quando o cartão não tem dia de fechamento e não escreve Fatura", () => {
    const draft = buildLancamentoDraft({
      itemId: "item",
      itemNome: "Notebook",
      itemTipo: "V",
      valorBRL: "100,00",
      dataISO: "2026-05-26",
      pagamento: "cartao-1",
      parcelas: 3,
      diaFechamentoCartao: null,
    });
    expect(draft.ok).toBe(true);
    if (!draft.ok) return;
    const previa = textoPrevia(draft.parcelas, { cartao: true, diaFechamento: null });
    expect(previa.aviso).toBe("Sem dia de fechamento, a competência é o mês da compra.");
    expect(previa.linhas.join(" ")).not.toContain("Fatura");
  });

  describe("começando na parcela k (060, CA20)", () => {
    const previa = (valorBRL: string, parcelas: number, parcelaInicial: number) => {
      const draft = buildLancamentoDraft({
        itemId: "item",
        itemNome: "Outros",
        itemTipo: "V",
        valorBRL,
        dataISO: "2026-05-10",
        pagamento: "c20",
        parcelas,
        parcelaInicial,
        diaFechamentoCartao: 20,
      });
      if (!draft.ok) throw new Error(draft.error);
      return textoPrevia(draft.parcelas, { cartao: true, diaFechamento: 20 });
    };

    it("valores iguais: título com o valor e uma linha por mês", () => {
      const { titulo, linhas } = previa("1509.00", 10, 4);
      expect(titulo).toBe("Prévia: 7 parcelas de R$ 150,90");
      expect(linhas).toHaveLength(7);
      expect([linhas[0], linhas[6]]).toEqual(["Ago/2026 · R$ 150,90", "Fev/2027 · R$ 150,90"]);
    });

    it("valores diferentes: cada linha traz o seu", () => {
      expect(previa("100.00", 6, 4)).toMatchObject({
        titulo: "Prévia: 3 parcelas",
        linhas: ["Ago/2026 · R$ 16,67", "Set/2026 · R$ 16,66", "Out/2026 · R$ 16,66"],
      });
    });

    it("só a última: título no singular; à vista continua sem título", () => {
      expect(previa("1000.00", 10, 10)).toMatchObject({
        titulo: "Prévia: 1 parcela de R$ 100,00",
        linhas: ["Fev/2027 · R$ 100,00"],
      });
      expect(previa("1000.00", 1, 1).titulo).toBeNull();
    });
  });
});
