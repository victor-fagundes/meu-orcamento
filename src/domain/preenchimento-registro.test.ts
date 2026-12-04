import { describe, expect, it } from "vitest";
import { preenchimentoDoFiltro } from "./preenchimento-registro";

const itens = ["mercado", "aluguel"];

describe("preenchimentoDoFiltro (070, R7)", () => {
  it("sem filtro: sem item, Débito, sem cartão", () => {
    expect(preenchimentoDoFiltro(null, itens, ["c1"])).toEqual({ itemId: null, pagamento: "deb", cartaoId: null });
    expect(preenchimentoDoFiltro({ itemId: "", pagamento: "" }, itens, ["c1"])).toEqual({ itemId: null, pagamento: "deb", cartaoId: null });
  });

  it("filtro de item ativo e Pix vêm marcados (CA8)", () => {
    expect(preenchimentoDoFiltro({ itemId: "mercado", pagamento: "pix" }, itens, [])).toEqual({
      itemId: "mercado",
      pagamento: "pix",
      cartaoId: null,
    });
  });

  it("Débito e Dinheiro vêm marcados", () => {
    expect(preenchimentoDoFiltro({ itemId: "", pagamento: "din" }, itens, []).pagamento).toBe("din");
    expect(preenchimentoDoFiltro({ itemId: "", pagamento: "deb" }, itens, []).pagamento).toBe("deb");
  });

  it("item arquivado (fora dos ativos) não vem marcado (CA9)", () => {
    expect(preenchimentoDoFiltro({ itemId: "academia", pagamento: "" }, itens, []).itemId).toBeNull();
  });

  it("Crédito com um só cartão ativo marca o cartão", () => {
    expect(preenchimentoDoFiltro({ itemId: "", pagamento: "cartao" }, itens, ["c1"])).toEqual({
      itemId: null,
      pagamento: "credito",
      cartaoId: "c1",
    });
  });

  it("Crédito com mais de um cartão deixa o cartão em branco", () => {
    expect(preenchimentoDoFiltro({ itemId: "", pagamento: "cartao" }, itens, ["c1", "c2"])).toEqual({
      itemId: null,
      pagamento: "credito",
      cartaoId: null,
    });
  });

  it("Crédito sem cartão ativo fica em Débito", () => {
    expect(preenchimentoDoFiltro({ itemId: "", pagamento: "cartao" }, itens, []).pagamento).toBe("deb");
  });

  it("pagamento desconhecido fica em Débito", () => {
    expect(preenchimentoDoFiltro({ itemId: "", pagamento: "boleto" }, itens, []).pagamento).toBe("deb");
  });
});
