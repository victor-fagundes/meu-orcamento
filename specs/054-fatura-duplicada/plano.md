# Plano · 054 Fatura em PDF importada em dobro

Aprovado pelo PM em 30/11/2026, com PostgreSQL real só em desenvolvimento, em versão estável fixa.

## Resumo para o PM
A prévia mostra o que já está no cartão e deixa essas compras desmarcadas; você pode importar mesmo assim.
Parcelas já lançadas, fora de ordem ou antecipadas não entram em dobro.
Nada já gravado muda, e uma conta não enxerga a outra.

## Arquivos que mudam
- `src/domain/duplicata-fatura.ts` (novo): casa linhas com lançamentos, cobre parcelas da 1/N, acha outro cartão. Puro; reusa `normalizarDescricaoDuplicata`.
- `src/domain/import-pdf.ts`: linha ganha `duplicata` e `importarDuplicata`.
- `src/application/import-pdf.ts`: `compararFatura`; a confirmação compara, com trava, dentro da transação; relatório ganha `duplicates`.
- `src/app/actions/import-pdf.ts`, `src/app/api/v1/import/pdf/comparar/route.ts` (nova), `confirm/route.ts`.
- `src/components/import-pdf-panel.tsx`: marcas, resumo e avisos no `Banner`.
- `src/test/postgres.ts` (novo), `vitest.pg.config.ts`, `package.json` (`test:pg`).
- `src/domain/CLAUDE.md`: exceção da parcela (D-16).

## Banco
Sem migração. Trava: `SELECT … FOR NO KEY UPDATE` na linha do cartão, filtrada pelo orçamento, antes de ler os lançamentos. A segunda confirmação espera a primeira e vê o que ela gravou. Lançar à mão não fica bloqueado.

## Pontos da conferência
- "Importar mesmo assim" some ao trocar o cartão ou editar a linha.
- Sem duplicata, a linha volta marcada, salvo se a pessoa a desmarcou (`ignore` e duplicata são campos separados).
- Linha ignorada continua "Ignorada" e conta só como ignorada; marcá-la, se for duplicata, já é "importar mesmo assim".
- Aviso de outro cartão só com alguma compra nova no cartão escolhido; se vários cartões servem, o primeiro apelido.
- Parcela: casa o valor exato primeiro, depois o mais próximo.
- Estorno compara pelo tipo do item gravado; sem item de receita, não há duplicata de estorno.
- Cartão inativo: 400; de outra conta: 404, como na confirmação.
- "· duplicatas N" só com N maior que zero.
- Clique em Confirmar durante a comparação espera o fim dela; com erro, não confirma. Resposta velha é descartada.

## Testes escritos antes
- `duplicata-fatura.test.ts`: CA6, CA7, CA9, CA11 a CA13, CA18, CA19; duas 1/3 iguais com uma 2/3 existente; 1/3 duplicata ao lado de outra nova; valor exato primeiro.
- `import-pdf.test.ts` (PDF e banco): CA1 a CA3, CA5, CA8 a CA14, CA18, CA19; estorno sem item de receita.
- `rotas.test.ts`: CA14 a CA16 (prévia sem marcas); cartão inativo.
- `confirmacao-dupla.pg.test.ts` (PostgreSQL real): CA16. Duas conexões separadas; a primeira segura a trava até a segunda estar esperando (`pg_stat_activity`). Precisa falhar sem a trava. Também: lançamento manual no mesmo cartão não espera.
- `e2e/importar-fatura.spec.ts`: CA1, CA2, CA4, CA17; erro na comparação, singular, sem duplicata, clique durante a comparação.

## Tarefas
- [x] T1. Casamento de linhas (R1 a R4; CA6, CA7, CA9, CA11, CA12).
- [x] T2. Cobertura da 1/N (R5; CA13, CA18, CA19).
- [x] T3. `compararFatura` e outro cartão (R9, R10; CA3, CA14, CA15).
- [x] T4. Confirmação com comparação e tudo ou nada (R6 a R8; CA1, CA2, CA5, CA8, CA10).
- [x] T5. Trava e PostgreSQL real (R7; CA16).
- [x] T6. API e aplicativo antigo (R7, R10; CA15, CA16).
- [x] T7. Tela e estados (R6, R9; CA1 a CA4, CA8).
- [x] T8. Navegador, inclusive 390 px, e varredura de `.pdf` (CA17).
- [x] T9. Rodar tudo, spec e inventário `implemented`, resumo, PR.

## Riscos
- **Testes da 050 e da 052:** os que reimportam as mesmas linhas no cartão fixo vão virar duplicata; passam a usar cartão próprio. Os que conferem o relatório ganham `duplicates`.
- **Android antigo:** não mostra marcas nem força; a duplicata não é gravada. Relatório dele não muda.
- **Data da parcela no seu banco:** se não for a da compra, a R4 não reconhece (D-16).
- **Faturas sem ano:** a comparação depende da 056 a partir de janeiro.
- **Meses errados da k/N:** continuam até a 055.
- **Neon:** a trava é padrão do PostgreSQL, mas o teste roda em PostgreSQL local, não no Neon.

## Verificação (30/11/2026)
- PostgreSQL: `embedded-postgres` 18.7.0-beta.19, versão exata, só desenvolvimento. Todas as versões do pacote são beta ou alpha; o PM aceitou. O Neon usa a 18 por padrão (neon.com/docs, 20/11/2026); a do projeto não foi conferida.
- `npm run test:pg`: 4 de 4. Sem a trava, o CA16 falha (grava em dobro); com `FOR UPDATE`, o lançamento manual e o outro cartão ficam esperando, e os testes falham.
- CA13 e CA18 têm também o mês das parcelas geradas. Testes de banco da 054 em `src/application/duplicata-fatura.test.ts`.
- Os testes de navegador rodaram no Chrome instalado: o navegador do Playwright não está nesta máquina.
- Clique em Confirmar logo após editar se perdia (o botão se movia): corrigido, com testes vistos falhar antes.
- Não verificado: trava no Neon; aplicativo Android; fatura real (PM). A data da 2/N é testada na 055.
- 390 px: ver GAP-021.
