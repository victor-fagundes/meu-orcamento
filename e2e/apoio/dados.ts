import { expect, type Page } from "@playwright/test";

/** Conta sem plano de despesa neste mês recebe o plano de exemplo. Plano que já existe não muda. */
export async function garantirPlano(page: Page): Promise<void> {
  const resumo = await page.request.get("/api/v1/resumo");
  expect(resumo.ok()).toBeTruthy();
  const { totais } = (await resumo.json()) as { totais: { totalOrcadoDespesasCentavos: number } };
  if (totais.totalOrcadoDespesasCentavos > 0) return;
  const exemplo = await page.request.post("/api/v1/catalogo/exemplo");
  expect(exemplo.ok()).toBeTruthy();
}

/** Apaga os lançamentos do mês com essa descrição, com todas as parcelas do grupo. */
export async function apagarLancamentos(page: Page, competencia: string, descricao: string): Promise<void> {
  const url = `/api/v1/lancamentos?competencia=${competencia}`;
  const { lancamentos } = (await (await page.request.get(url)).json()) as {
    lancamentos: { id: string; descricao: string }[];
  };
  for (const linha of lancamentos.filter((l) => l.descricao === descricao)) {
    const resposta = await page.request.delete(`/api/v1/lancamentos/${linha.id}?scope=all`);
    expect(resposta.ok()).toBeTruthy();
  }
}

/** Cartão não tem exclusão no produto: desativar é o que a pessoa pode fazer. */
export async function desativarCartao(page: Page, apelido: string): Promise<void> {
  const { cartoes } = (await (await page.request.get("/api/v1/cartoes")).json()) as {
    cartoes: { id: string; apelido: string }[];
  };
  const cartao = cartoes.find((c) => c.apelido === apelido);
  if (!cartao) return;
  const resposta = await page.request.patch("/api/v1/cartoes", { data: { id: cartao.id, inativar: true } });
  expect(resposta.ok()).toBeTruthy();
}
