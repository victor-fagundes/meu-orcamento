# Plano · 066 Lançamentos no celular e no computador

## Resumo para o PM
1. A lista de Lançamentos fica como o desenho: tabela arrumada no computador e um cartão por lançamento no celular, com "Editar" visível.
2. A parcela vira a marquinha "1/3"; fatura e "restam" aparecem só ao abrir o lançamento.
3. Os filtros viram botões que abrem um menu no computador e uma folha de baixo no celular, peça que as outras telas vão reaproveitar.

## Arquivos que mudam
- `packages/design-system/src/base/contratos.ts`: Tabela ganha coluna em destaque (negrito), marca por linha ("1/3" + texto para leitor de tela), rótulo de ação ("Editar") e prefixo de id (hoje `lancamento-` fixo); contratos novos de `FiltroLista`.
- `packages/design-system/src/web/tabela.tsx`: grade fixa por coluna; botão "Editar" na última célula (única parada de Tab); a linha clica só com o ponteiro; abaixo de 720 px desenha cartões (1ª linha: destaque, valor, Editar; 2ª: demais células com " · " e a marca).
- `packages/design-system/src/web/filtro-lista.tsx` (novo): botão "Rótulo ›" com nome "Item: Mercado"; a partir de 720 px abre menu de escolha única (`menuitemradio`, setas, Escape, clique fora); abaixo, a `FolhaOpcoes`.
- `packages/design-system/src/web/folha-opcoes.tsx` (novo): folha de baixo com título, opções de 48 px, a escolhida marcada, Fechar/Escape/toque fora; usa `useSobreposto` e as classes de folha do formulário (sem Salvar/Cancelar).
- `packages/design-system/src/web/base.css`: estilos da tabela (cabeçalho 12 px com fundo `--md-field`, células 14 px, respiro 12 × 16, divisória), cartões, botão de filtro, menu e folha de opções. Só tokens.
- `src/domain/lancamentos-lista.ts`: `marcaParcela` ("1/3" e "parcela 1 de 3"); `textoParcela` e `textoFaturaSe` passam a servir só ao painel; `rodapeLista(x, y)`.
- `src/components/lancamentos-tela.tsx`: tira `textoDescricao` da lista; usa a Tabela nova, `FiltroLista` no lugar dos dois `Select`, rodapé; painel mostra parcela e fatura em cinza abaixo do título; o foco volta ao "Editar"; filtros do celular abaixo do mês, botões lado a lado com "…".

## Banco
Sem migração.

## Testes escritos antes
- CA1: teste de navegador em 1280 px mede fonte, peso e cor de cabeçalho e de cada coluna, e a grade; vitest da Tabela (destaque, ação).
- CA2: em 390 px, nenhuma `table` visível nem rolagem lateral; cartão com as duas linhas e descrição longa sem empurrar o valor.
- CA3: unidade de `marcaParcela`; navegador sem "Fatura"/"restam" na lista, com "1/3".
- CA4: painel com parcela e fatura (cartão com e sem fechamento; débito sem fatura).
- CA5: Tab conta uma parada por lançamento, nome "Editar Geladeira"; clique no meio da linha e toque no cartão abrem o painel; foco volta ao "Editar"; alvos ≥ 48 px.
- CA6: unidade de `rodapeLista`; navegador com 14/12 e sem rodapé na busca vazia.
- CA7: vitest de `FiltroLista` e `FolhaOpcoes` fora de Lançamentos; navegador abre menu em 1280 e folha em 390, nome "Item: Mercado", endereço `?item=` igual.
- CA8: estados vazio, busca vazia, item sem lançamento ("Limpar filtro"), carregando e erro nas duas larguras.
- CA9 e CA10: relatório e capturas (T7).

## Tarefas
- T1. Domínio: `marcaParcela` e `rodapeLista` com testes (R1, R4; CA3, CA6).
- T2. Tabela do DS: destaque, marca, ação "Editar", grade, foco, cartões abaixo de 720 px, com vitest (R1, R3; CA1, CA2, CA5).
- T3. `FolhaOpcoes` e `FiltroLista` no DS, com vitest (R5; CA7).
- T4. Tela: Tabela nova, filtros, rodapé, painel com parcela e fatura, foco (R1–R5; CA1–CA8).
- T5. Ajustar os testes de navegador que achavam a linha por nome ou liam parcela e fatura na linha, e os que usam `#filtro-*` como `<select>`.
- T6. Rodada local completa (`npm run test:e2e:partes`), tipos e lint.
- T7. Relatório de tipografia (1280 e 390, claro e escuro) e capturas antes/depois lado a lado com o artboard; mostrar ao PM antes da junção (CA9, CA10).

## Riscos
- Cerca de 12 testes de navegador acham a linha por `row` com nome "Editar …" (lancamentos, lancamentos-editar, parcela-n, celular, setas-de-mes, lote-3, captura `telas.spec`). Passam a achar pelo botão "Editar …".
- `setas-de-mes.spec` e `lote-2.spec` leem os filtros como `<select>` (`toHaveValue`, `getByLabel("Item")`): mudam para o botão e o endereço.
- `lote-3-estrutura.spec` exige cabeçalho de 14 px (063); na tabela de Lançamentos passa a 12 px (`--type-caption-size`), aprovado pelo PM em 2 dez. Só ela: Itens arquivados desenha 14 px, Ano 12 px (decide na sua parte).
- `lote-5.spec` mede a linha clicável: passa a medir "Editar" e o cartão.
- Só Lançamentos usa a Tabela do DS: as outras telas não mudam (confirmado com `comparar.mjs`).

## O que depende do PM
- Aprovar este plano.
- Ver o relatório de tipografia e as capturas antes da junção; aprovar a atualização das capturas.
