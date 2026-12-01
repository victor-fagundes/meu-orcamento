# Plano · 060 Compra parcelada em andamento

Aprovado pelo PM em 30/11/2026.

## Resumo para o PM
Ao parcelar, você escolhe em qual parcela o lançamento começa; as anteriores não são criadas.
A prévia mostra o valor e o mês de cada parcela antes de salvar, e nenhuma parcela pode ficar em R$ 0,00.
Usar item ou cartão de outra conta responde "não encontrado".

## Arquivos que mudam
- `src/domain/lancamentos.ts`: `parcelaInicial` no rascunho; recusa k inválido e total menor que N; divide por N e calcula os N meses, como hoje, e fica só com k a N (R1 a R6, R10). Cada recusa diz de que campo é, para a tela.
- `src/domain/lancamentos-lista.ts`: título da prévia com uma parcela e N maior que 1 (R9).
- `src/application/lancamentos.ts`: recebe `parcelaInicial`; grava grupo e número pelo total N, não pela quantidade gravada; `nao_encontrado` para item ou cartão alheio ou inexistente (R6, R8).
- `src/app/api/v1/lancamentos/route.ts`: `parcelaInicial` e 404 (R7, R8).
- `src/app/actions/lancamentos.ts`: repassa o campo e o código.
- `src/components/lancamentos-tela.tsx`: campo, ajuda, erros e prévia.
- `packages/design-system` (web e nativo): ajuda opcional no `CampoMoeda`; frase de erro de `Campo` e `CampoMoeda` com `role="alert"`, que falta no web.
- `src/domain/CLAUDE.md`: regra da D-22.

## Banco
Sem migração: número, total e grupo da parcela já existem.

## Pontos da conferência
1. **1× começando na 2:** "Em 1 parcela, comece na 1." (spec).
2. **Parcela inválida:** sem prévia; com erro em "Parcelas", o de "Começa na parcela" não aparece.
3. **CA10:** um comando só grava o grupo. Gatilho no banco recusa a 6/10; nos testes, PGlite e PostgreSQL.
4. **Parcela de R$ 0,00:** bloqueada com qualquer k (R10, CA21). Corrigir lançamento gravado não muda.
5. **CA15:** "ZETA" igual nos dois e item de despesa.
6. **390 px:** vale o painel atual; registrar no inventário que a 051 roda o CA18 de novo.

## Decisões do plano
- O rascunho do domínio faz a conta para a prévia e para a gravação: o que se vê é o que se grava.
- k = N com N maior que 1: grupo próprio, com uma linha. Editar e excluir já tratam grupo de uma linha sem perguntar alcance.
- API: ausente vale 1; só número inteiro é aceito. Fora do cartão, k não é validado.
- Ordem das recusas: campos obrigatórios (400), item e cartão não encontrados (404), arquivado ou inativo (400), valor e parcelas (400).
- Ligar ou desligar "Parcelar" e abrir o painel voltam a 2 e 1.

## Testes escritos antes
- `src/domain/lancamentos.test.ts`: CA1 a CA6, CA8, CA9, CA20 e CA21 (contas).
- `src/domain/lancamentos-lista.test.ts`: CA20 (textos da prévia).
- `src/application/criar-lancamento.test.ts` (novo, com banco): CA1 a CA7, CA9, CA10, CA12 a CA14, CA16, CA17 e CA21; CA15 e a 4/10 do CA16 com o leitor e a gravação reais.
- `src/application/criar-lancamento.pg.test.ts` (novo): CA10.
- `src/app/api/v1/lancamentos/route.test.ts`: CA9, CA11, CA12 e CA21.
- `src/app/actions/lancamentos.test.ts`: CA12 pelo site.
- `packages/design-system/tests/web`: ajuda e `role="alert"`.
- `e2e/parcela-n.spec.ts` (novo), 390 e 1280 px: CA2 (aviso), CA8, CA10 (painel e campos), CA18, CA20 e CA21.
- CA19: rodar tudo, com `npm run test:pg` e os testes de navegador.

## Tarefas
- [x] T1. Testes e conta no domínio (R1 a R6, R10; CA1 a CA6, CA8, CA9, CA21).
- [x] T2. Gravação com grupo e número certos, tudo ou nada (R6; CA1 a CA7, CA10, CA13, CA14, CA17).
- [x] T3. 404 na criação (R8; CA12).
- [x] T4. API e ação do site (R7; CA9, CA11, CA12, CA21).
- [x] T5. Convivência com a fatura importada (CA15, CA16).
- [x] T6. Textos da prévia e componentes do design system (R9; CA20).
- [x] T7. Tela (R1, R5, R9, R10; CA8, CA18, CA20, CA21).
- [x] T8. Navegador, capturas em 390 e 1280 px, claro e escuro, para o PM aprovar (CA18). Capturas aprovadas pelo PM em 30/11/2026; o toque em Salvar em 390 px passou com a 051.
- [x] T9. Rodar tudo (CA19); spec e inventário `implemented`; resumo, backlog e `CLAUDE.md` do domínio.

## Riscos
- **Registro de hoje:** toda compra nova passa pela conta alterada. k = 1 tem teste próprio, e os da 007 e 045 ficam como estão.
- **`role="alert"`** muda o que o leitor de tela anuncia em todos os formulários com esses campos; nada muda no visual. Rodar Entrada, Cartões, Orçamento e Importar fatura.
- **App Android antigo:** não envia o campo e segue igual; passa a receber 400 na parcela de R$ 0,00 e 404 no lugar de 400 para item ou cartão inexistente.
- **GAP-032 e GAP-033** seguem abertos: parcela repetida sem aviso, e mudar a data de uma parcela do meio erra o mês.
- **Capturas de referência:** só atualizadas com aprovação do PM.

## O que depende do PM
- Aprovar este plano e, na T8, as capturas da tela.
- Nenhuma conta nem chave nova.
