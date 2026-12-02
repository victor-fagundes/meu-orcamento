# Plano · 062 Causas raiz no design system (lote 2)

Aprovado pelo PM em 01/12/2026. No fim: capturas de antes e depois (Ano, Ajustes e Entrada idênticas) e lado a lado; PR sem juntar.

## Resumo para o PM
No computador, Resumo, Orçamento e Lançamentos passam a usar a largura da tela, e os valores das tabelas ficam alinhados.
O alerta e o medidor passam a dizer a mesma coisa, com as frases novas, e o nome da categoria aparece uma vez só.
O gráfico de semanas vira um cartão com barras, e o menu de ações ganha uma pergunta clara antes de arquivar.

## Arquivos que mudam
Regras (`src`):
- `domain/alertas.ts`: estado em centavos, frases, nível "in" (no limite), tipo no nome repetido, ordem do banner, função da segunda frase (R4, R5, R7).
- `application/alertas-mes.ts`: agrupa por tipo e categoria (R7).
- `domain/resumo-semana.ts`, `components/resumo-filtro.ts`: estado do saldo, dias da média, qual frase no lugar do gráfico (R6, R10, R11).

Telas (`src`):
- `app/app/resumo/page.tsx`, `components/resumo-tela.tsx`: limite da conta, banner de info, gráfico ou frase (R5, R6, R10, R11).
- `components/orcamento-tela.tsx`: banner de info, segunda frase, sem a grade antiga (R3, R5).
- `components/import-planilha-panel.tsx`, `import-pdf-panel.tsx`, `app/globals.css`: coluna de valor (R9).

Design system (`packages/design-system/src`):
- `web/base.css`: R1 a R3, R9, R10, cor de erro no menu (R12).
- `base/contratos.ts`: Medidor sem rótulo visível, estado no BlocoSaldo, dias no gráfico, textos obrigatórios na ação destrutiva.
- `web/medidor.tsx`, `native/medidor.tsx`, `grupo-com-medidor.tsx` (os dois): nome uma vez (R8).
- `web/modulos/bloco-saldo.tsx`, `native/modulos/bloco-saldo.tsx`: recebem o estado (R6).
- `web/modulos/grafico-semanas.tsx` (R10), `web/menu-acoes.tsx` (R12).
- `core/tokens.ts` e `tokens.css` gerado: altura do gráfico e o que faltar.

## Banco
Sem migração.

## Notas da conferência
1. **Resumo em 960 px:** o saldo fica em uma linha; se as duas colunas não couberem, o bloco de totais desce.
2. **Semana negativa:** sem barra, com o valor. Só o zero vira "—".
3. **Foco do menu:** hoje o diálogo guarda o foco de um botão que some; volta para o botão do menu.
4. **Nome repetido:** conta categoria de despesa ativa, com ou sem alerta. Receita não conta.
5. **API e Android antigo:** `/api/v1/resumo` e `/limites` passam a mandar o nível "in" e as frases novas. No Android, o nível é texto livre, e não achei uso na tela (busca no código, sem rodar).
6. **Testes antigos a trocar:** `alertas.test.ts`, `reconciliacao.test.ts`, `modulos.test.tsx`, `componentes-5.test.tsx`, `e2e/resumo.spec.ts`, `e2e/mes-de-brasilia.spec.ts` ("Média diária"). A lista vai no PR.
7. **Dados:** testes e capturas só com contas e valores inventados.

## Testes escritos antes
- `domain/alertas.test.ts`: CA5, CA7, CA9, ordem no empate, plural do total, limite 100.
- `application/alertas-mes` (teste novo): CA9 e CA16 com duas contas.
- `resumo-filtro.test.ts`, `resumo-semana.test.ts`: CA8, CA14, dias da média (CA13), 481180 ÷ 17 = 28305, semana negativa.
- `tests/web/` do design system: CA10, CA13 (nome do botão, oculto), CA15 com cor e foco. Checagem de tipos: ação destrutiva sem textos falha.
- Componente do app: CA10 só por tipos e leitura, porque `tests/native` está vazio.
- `e2e/lote-2.spec.ts` (novo), claro e escuro: CA1 a CA4, CA6, CA7, CA11 a CA14.

## Tarefas
T1 a T10 feitas (01/12/2026).
- **T1.** Testes e domínio dos alertas, com o tipo no nome repetido (R4, R5, R7; CA5, CA7, CA9).
- **T2.** Alertas do mês por tipo e categoria (R7; CA9, CA16).
- **T3.** Banner e segunda frase no Resumo e no Orçamento (R5; CA6, CA7).
- **T4.** Saldo com a R4 e o limite da conta (R6; CA8).
- **T5.** Regras soltas e grade antiga do `base.css` (R1 a R3; CA1 a CA4).
- **T6.** Nome uma vez, web e app (R8; CA10).
- **T7.** Coluna de valor nas três tabelas (R9; CA11).
- **T8.** Gráfico e frase de mês sem gasto (R10, R11; CA12 a CA14).
- **T9.** MenuAcoes (R12; CA15).
- **T10.** Testes antigos, rodada completa, capturas ao lado dos artboards, registro das substituições no inventário, PR.

## Riscos
- `base.css` vale para todas as telas: conferir também Ano, Ajustes e Entrada em 390, 720 e 1280 px.
- Sino: quem está no limite já contava; muda a cor e a ordem. Com nomes repetidos, a contagem pode mudar.
- Semana inteira como botão: o foco volta para ela ao fechar (043).
- `imp-tbl` é da fatura e da planilha: rodar os testes de importação.

## O que depende do PM
- Aprovar este plano.
- Conferir as capturas antes de `verified`. Nenhuma conta, chave ou artboard novo.
