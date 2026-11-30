# Plano · 050 Correções pequenas

Aprovado pelo PM em 29/11/2026, com as garantias T5a e T5b.

## Resumo para o PM
O valor da fatura em PDF passa a ser digitado em reais, com erro claro e sem gravar valor errado.
Os alertas usam só o limite global; quem usa o site fica conectado por 30 dias desde o último uso.
O site passa a montar sem banco, e os avisos do código somem.

## Arquivos que mudam
- `src/domain/import-pdf-valor.ts` (novo): ler o valor, aplicar valor e data à linha.
- `src/domain/import-pdf.ts`, `src/components/import-pdf-panel.tsx`: usam o arquivo acima.
- `src/domain/money.ts`, `src/lib/money-format.ts`, `alertas.ts`, `resumo-mes.ts`, `resumo-filtro.ts`, `import-planilha-panel.tsx` e testes: `formatarBRL`.
- `src/domain/alertas.ts`, `src/application/{limites,categorias,alertas-mes}.ts`, `src/app/actions/limites.ts`, `src/app/api/v1/limites/route.ts`, `orcamento-tela.tsx`: só o global.
- `src/lib/{auth,session}.ts`, `src/components/renova-sessao.tsx` (novo), `src/app/app/layout.tsx`, `src/app/page.tsx`, `login` e `cadastro`: sessão e montagem.
- `import-planilha-panel.tsx`, `resumo-mes.ts`: lint.
- `e2e/`: testes, gerador de PDF e relógio de teste.

## Banco
Sem migração. `cats_json` fica sem uso.

## Os 9 itens da conferência
1. **Cookie:** ao abrir direto, a biblioteca hoje renova o banco e não consegue gravar o cookie. As páginas passam a só ler (`disableRefresh`). `RenovaSessao`, em `/app`, chama `/api/auth/get-session` ao abrir e a cada troca de endereço: banco e cookie mudam juntos. Ações do site e API continuam renovando sozinhas.
2. **24 horas:** `e2e/apoio/relogio.mjs`, carregado só no servidor de teste, adianta o relógio. O teste recua 24 h o prazo do cookie no navegador e confere que ele avança. Roda em configuração própria, com o site local fechado. Nada disso entra em `src`.
3. **Montagem:** conferir numa cópia limpa do repositório, com `npm ci`, sem tocar nos `.env` deste computador. A prévia se confere no PR; ela monta, mas não abre sem banco (GAP-011).
4. **Data:** `ok` = data válida e valor válido, guardados à parte. Trocar a data não reativa valor inválido.
5. **Desmarcada:** `ignore` passa a ser só escolha da pessoa. Linha que vem inválida nasce com `ignore: false` e `ok: false`; corrigida, entra. Desmarcada continua desmarcada.
6. **Parcelada:** valor da linha vezes as parcelas, como hoje.
7. **Status:** mesmo `formatarBRL` com sinal do campo.
8. **Teste antigo:** o de `categorias.test.ts` passa a exigir `cats_json` igual após renomear; saem os de `limiteDaCategoria` e `fromCents`.
9. **Formatação no domínio:** importar `packages/design-system/src/core/formatters.ts`, como `orcamento-lista.ts`. Sem React.

## Testes escritos antes
- CA1 a CA4: `import-pdf-valor.test.ts`; gravação em `import-pdf.test.ts` (aplicação); digitar, sair e confirmar em `e2e/importar-fatura.spec.ts`, com casos dos itens 4 a 7.
- CA5: varredura do código, `formatarBRL`, rota da API e registrar/editar em `e2e/lancamentos.spec.ts`.
- CA6: `alertas.test.ts` e `orcamento-lista.test.ts`.
- CA7: `categorias.test.ts`, `limites.test.ts` e rota.
- CA8: `e2e/ajustes.spec.ts`; contas A e B em `limites.test.ts`.
- CA9: `auth.test.ts`, com relógio falso e banco em memória.
- CA10: `e2e/sessao.spec.ts`, por link e direto.
- CA11: montagem na cópia limpa e prévia do PR.
- CA12: lint, tipos, testes e reimportação em `e2e/importar-planilha.spec.ts`.

## Tarefas
- [x] T1. Leitura do valor e regras da linha (R1; CA1–CA4).
- [x] T2. Campo e Status da prévia (R1; CA1–CA4).
- [x] T3. `formatarBRL` em tudo; remover os antigos (R2; CA5).
- [x] T4. Limite global no cálculo, Orçamento, renomear, ação e API (R3; CA6–CA8).
- [x] T5. Sessão: 30 dias, 24 h, páginas só leem, `RenovaSessao` (R4; CA9, CA10).
- [x] T5a. Garantia do PM: a chamada de renovação só grava no banco e no cookie quando já passaram 24 h da última renovação; nas outras, só lê. Teste (`auth.test.ts`): duas chamadas seguidas fazem no máximo uma gravação (R4; CA9).
- [x] T5b. Garantia do PM: o relógio adiantado só vale no servidor de teste; com `NODE_ENV=production` é ignorado, mesmo com a variável definida. Teste (`relogio.test.ts`): variável definida e `NODE_ENV=production`, relógio real (R4; CA10).
- [x] T6. `force-dynamic` em `/`, `/login`, `/cadastro` e no layout de `/app` (R5; CA11).
- [x] T7. Lint: depender de `fileHash`; tirar campos sem criar variáveis (R6; CA12).
- [ ] T8. Rodar tudo, atualizar spec e inventário para `implemented`, abrir o PR.

## Riscos
- Sessão: uma chamada leve a mais por navegação; com falha de rede, só deixa de renovar daquela vez.
- Remover `cats` pode quebrar quem lê a API; o Android atual não lê.
- Valores negativos passam a usar "−" em todo o site.
- 051 mexe no endereço de Ajustes e pode tocar `orcamento-tela.tsx`: fazer a 050 antes.

## O que depende do PM
Aprovar este plano; conferir a prévia no PR; testar e marcar `verified`. Sem conta, chave ou artboard novo.
