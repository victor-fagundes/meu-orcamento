# Product Gap Backlog — Meu Orçamento

**Date**: 2026-11-16  
**Inventory**: [SPEC_INVENTORY.md](./SPEC_INVENTORY.md)  
**Status**: specs 001–022 `verified`. Em 23 nov 2026 também 041–046. Próxima fatia web: 047 e 048 (`ready`). A 049 espera essas duas.  
**Feature**: `022-item-unico`

## Depth policy

Deep write-ups focus on **Release B / import** smoke. Release A gaps appear only when smoke evidence exists (not a full PRD re-audit). On 2026-11-16 the PM marked every current spec `verified`.

## Gaps table

| id | title | priority | user_impact | action_type | related_specs | evidence |
|----|-------|----------|-------------|-------------|---------------|----------|
| GAP-001 | Import dates vs Controle Financeiro source | P1 | **Fechado** — 020 `verified`. Seção define o ano da data; competência segue o cartão. | amend_spec | 014-import-planilha, 020 | PM smoke 2026-11-16 |
| GAP-002 | Import planejamento (Gastos Mensais / fixas / variáveis) | P1 | **Fechado** — 020 `verified`. Aba de planejamento + merge (positivo substitui; negativo/ilegível zera; vazio ou zero não apaga). | amend_spec | 015-import-planejamento, 020 | PM smoke 2026-11-16 |
| GAP-003 | Post-import orientation / competência visibility | P2 | **Fechado para lançamentos** — spec 025 `implemented`. Abre o mês civil se ele foi gravado; senão a competência mais recente. Planejamento continua no Orçamento do mês corrente (non-goal da 025). | amend_spec | 014-import-planilha, 025-chegar-no-mes | Código 2026-11-17 |
| GAP-004 | Release B verify (`implemented` sem `verified`) | P2 | **Fechado** — PM marcou 001–022 como `verified` em 2026-11-16, inclusive import, PDF, export e telemetria. | verify_only | 014, 015, 016, 017, 018, 021 | PM verify 2026-11-16 |
| GAP-005 | Um item só: plano da seção não vira grupo com o nome da aba | P1 | **Fechado** — 022 `verified`. Plano da seção fica no item do catálogo. | amend_spec | 015-import-planejamento, 011-orcamento-mensal, 007-lancamentos, 022-item-unico | PM verify 2026-11-16 |
| GAP-006 | Resumo legível (eixo, legenda, Ver detalhes) | P2 | **Fechado** — legenda e “Ver detalhes” já estavam no código (023). O card Total gasto omitia `mes`; spec 025 `implemented` corrige. | amend_spec | 012-resumo, 025-chegar-no-mes | Código 2026-11-17 |
| GAP-007 | Sheet no teclado e nome de Arquivar | P2 | **Decidido, ainda aberto** — spec 037 `draft`. No computador o foco entra no campo certo sem selecionar o texto; o primeiro Arquivar continua curto e anuncia o item; a confirmação diz "Arquivar {nome}?"; Resumo, Orçamento, Lançamentos e Ano ganham região principal. Escape e a permanência do Tab dentro do diálogo já existem. | amend_spec | 007-lancamentos, 003-itens, 011-orcamento-mensal, 037-foco-arquivar | Crítica UI 2026-11-16; decisão 2026-11-17 |

## Next slice

**Closed**: Import Controle Financeiro polish — `specs/020-import-controle-polish` `verified` after PM smoke (2026-11-16). GAP-001 and GAP-002 closed.

**Closed**: GAP-004 e GAP-005. Todas as specs 001–022 estão `verified` (PM, 2026-11-16).

**Decidido na spec 037 `draft`, ainda não construído**:
- GAP-007 — foco ao abrir o diálogo, confirmação "Arquivar {nome}?" e região principal no computador

**Closed 2026-11-17**: GAP-003 (lançamentos; planejamento permanece non-goal) e GAP-006, via spec 025. Status da 025 é `implemented` até o PM marcar `verified`.

## Parking lot

| id | title | priority | note |
|----|-------|----------|------|
| GAP-007 | Sheet no teclado | P2 | Saiu do estacionamento. A decisão está na spec 037 `draft`. |

## Compliance note

No gap in this backlog proposes skipping Spec-Driven Delivery or delivering API-only / UI-only slices. Follow-up work MUST remain vertical (constitution IV) and start from `ready` (or `implemented` for corrections) specs (constitution III). Feature 019 itself does not change product code under `src/**` (FR-006).

## Atualização 2026-11-28

| id | title | priority | note |
|----|-------|----------|------|
| GAP-008 | Limite de alerta por categoria | P3 | Fora do produto por enquanto (PM, 28 nov 2026). Conferir se o banco e o cálculo de alerta ainda usam o limite por categoria da 011. |
| GAP-009 | Site fiel à identidade visual | P1 | O PM avaliou que o web não segue a identidade. Auditoria completa de tokens, componentes e telas antes da spec de correção. |
| GAP-010 | Recuperação de senha completa | P1 | Envio do e-mail e página da nova senha não especificados. Reescrever a 026. |

## Atualização 2026-11-29

| id | title | priority | note |
|----|-------|----------|------|
| GAP-011 | Prévia da Vercel sem banco | P2 | Prévia da Vercel falha sem DATABASE_URL: a página /cadastro abre o banco durante a montagem do site. Corrigir para a página não depender do banco na montagem e avaliar um banco de teste para as prévias. Evidência: prévias da `rebuild-web` (23 nov) e do PR #2 (29 nov) com "DATABASE_URL ausente em produção." ao montar `/cadastro`. |

### Decisões de 29 nov 2026

| id | situação |
|----|----------|
| GAP-008 | Decidido: limite por categoria sai do cálculo. Entra na spec 050 |
| GAP-009 | Auditoria feita. Correção em 8 lotes; o primeiro é a spec 051 |
| GAP-010 | Spec 026 reescrita (`draft`) |
| GAP-011 | A parte do código entra na spec 050. O banco de teste para as prévias fica aqui |

| id | title | priority | note |
|----|-------|----------|------|
| GAP-012 | Reativar cartão desativado | P2 | Decidido (D-12). Entra na montagem de Ajustes, lote 6 |
| GAP-013 | Copiar ano anterior de verdade | P2 | Corrigido pela spec 059, verified (PM, 30 nov; D-12, D-21) |
| GAP-014 | Estorno do PDF sem escolha de item | P2 | A 016 (AC-902.2) prevê que a pessoa indique o item do estorno; a tela usa 'Outros' ou o primeiro item de receita. |

## Atualização 2026-11-30

| id | title | priority | note |
|----|-------|----------|------|
| GAP-015 | 6 testes de navegador falham também na `main` | P2 | Na `main` (`a56587b`) e na `spec-050`: `ano.spec.ts` "doze meses em realizado, sem seta de mês"; `casca.spec.ts` "cinco áreas e sessão anônima"; `casca.spec.ts` "lateral no largo e inferior no estreito"; `lancamentos.spec.ts` "mês na casca e tabela com linha Editar"; `orcamento.spec.ts` "Fixas abre em Categorias e itens"; `resumo.spec.ts` "ocultar valores mascara e sobrevive ao recarregar". Causas não investigadas. Como os testes rodam em série, uma falha impede os seguintes do mesmo arquivo de rodar. |
| GAP-016 | Erro "ArrayBuffer is not detachable" no banco local | P3 | Aparece ao subir o site local com PGlite, na página `/`, na `main` e na `spec-050`. Causa não investigada. Produção não foi conferida; lá o banco é o Neon, sem PGlite. |
| GAP-017 | Leitura da fatura em PDF traz uma compra por página | P1 | Confirmado em 30/11 com PDFs fictícios e o leitor real (`fixtures/` não tem PDF). `src/lib/parse-pdf.ts` junta a página inteira em uma linha, e `src/domain/import-pdf.ts` procura uma compra por linha. 6 compras em 1 página: 1 lida; em 2 páginas (3+3): 2 lidas; uma por página: 6 lidas. A linha lida sai errada: data da primeira compra, valor da última e as outras dentro da descrição; com total no fim, o valor lido é o total da fatura (R$ 558,30 = 55830). A confiança mostrada é 100%, então a tela não avisa. O teste atual não pega porque usa texto já com quebras de linha. Conferido com fatura real em 30/11: todas as compras lidas; 052 e 058 verified (PM, 30 nov). Afeta a 016 (AC-901.1 e AC-902.1). |
| GAP-018 | Compra sem ano na data da fatura em PDF | P1 | Decidido (D-15, D-20): spec 056 verified (1 dez). A leitura usava o ano atual; em janeiro de 2027, "28/12" viraria dezembro de 2027. Sem prazo: a fatura do Inter traz o ano. |
| GAP-019 | Duplicata na importação de fatura em PDF | P1 | Corrigido pela spec 054, verified (PM, 30 nov; D-15, D-16). A mesma fatura importada duas vezes gravava em dobro, e a parcela 2/N da fatura seguinte repetia a já lançada. |
| GAP-020 | Setas de mês em Orçamento e Lançamentos | P2 | Corrigido pela spec 053, verified (PM, 1 dez). Decidido na D-12 e na D-23. |
| GAP-021 | Campo Valor da prévia da fatura cortado e coluna Status fora da tela em 390 px | P2 | A coluna Status só aparece rolando a tabela (visto em 30/11, na 054). Em 390 px só aparece o começo do valor ("R$ 1"). Visto em captura de 30/11; já era assim antes da 052. Vai para a 051 ou para o lote 6. |
| GAP-022 | Parcela k/N importada sozinha entra no mês errado | P1 | Corrigido pela spec 055, verified (PM, 30 nov; D-17). Confirmado em 30/11 com PDFs fictícios e o leitor e a gravação reais. "10/05/2026 LOJA ZETA 02/03 33,33" em cartão com fechamento 20 grava 3333 em 2026-05; o certo é 2026-06. "03/03" também vai para 2026-05; o certo é 2026-07. O mesmo com fechamento 5 (grava 2026-06; o certo é 2026-07) e sem fechamento (grava 2026-05; o certo é 2026-06). "01/03" está certa: 05, 06 e 07. Se a fatura mostra na 2/3 a data do mês (10/06), o mês sai certo. Causa: `lancamentosDaLinha` usa só a data da compra, sem avançar k−1 meses (PRD 5.7). Vira a spec 055, depois da 054 (PM, 30 nov). |
| GAP-023 | Parcelada que começa na parcela N | P2 | Corrigido pela spec 060, verified (PM, 30 nov). Lançar à mão uma compra parcelada que já vinha sendo paga, começando na parcela N (ex.: 4/10), com as seguintes nos meses certos. Ideia do benchmark do app appim. Entra depois de Copiar ano anterior (GAP-013), antes da 051 (PM, 30 nov). |
| GAP-024 | Vai sobrar / Vai faltar | P2 | No Resumo, ao lado de "Disponível neste mês", a previsão do fim do mês, usando o planejado ainda não gasto como piso. Ideia do benchmark do app appim. Entra depois da 026, antes do app (PM, 1 dez). |
| GAP-025 | Duplicatas com a mesma cor das ignoradas na prévia da fatura | P2 | Correção visual: as duplicatas (054) usam o mesmo fundo vermelho das linhas ignoradas. Usar cor neutra ou de atenção (PM, 30 nov). |
| GAP-026 | Editar lançamento recalcula o mês sem a data mudar | P1 | Corrigido pela spec 057, verified (PM, 30 nov; D-18). Visto no código em 30/11 (`planEditLancamento`), ainda sem teste: salvar qualquer edição, mesmo só do item, recalcula a competência pela data. A parcela 2/3 de 10/05 volta para maio, tanto a importada quanto a lançada à mão. Regra do PM: "editar só recalcula o mês quando a data muda". Spec 057, logo depois da 055 e antes da 056 (PM, 30 nov). |
| GAP-027 | Cartão sem fechamento criado pela API grava dia 1 | P2 | Cartão criado pela API sem dia de fechamento grava dia 1, o que muda a competência das compras desse cartão (afeta o app Android antigo). Visto em `POST /api/v1/cartoes` na implementação da 055 (30 nov). |
| GAP-028 | Leitura da fatura do Inter em PDF | P1 | Corrigido pela spec 058, verified (PM, 30 nov; D-19); o cabeçalho com data continua ignorado na prévia. Visto em 30/11 com fatura real, sem dados dela aqui. (1) O crédito vem com "+" antes do valor e entra como gasto: a 052 (R3) só trata "-". (2) "(Parcela 03 de 12)" deixa "(Parcela )" na descrição. (3) O cabeçalho de cada página vira linha "Sem descrição", ignorada na prévia. (4) Linhas do boleto aparecem como "Valor inválido" e baixam a confiança. Cabeçalho e boleto não são gravados. A decidir na spec: se o crédito com "+" vira estorno ou vem desmarcado. |
| GAP-029 | Testes de navegador que falham só na rodada completa | P2 | Na rodada completa de 30/11 (2 processos ao mesmo tempo), falharam Ajustes, Ano e 054 CA3; 3 testes não rodaram. Os três arquivos rodados de novo, um teste por vez, passaram. Causa não investigada; a suspeita é lentidão ou disputa entre testes pela mesma conta. Hipótese da memória (PM, 1 dez): o servidor de teste em modo de desenvolvimento reinicia por falta de memória em rodadas longas; investigar rodar contra o site compilado. Dados de 1 dez (máquina de 8 GB): um teste por vez, 1 falha em 160, logo após o reinício; 4 testes ao mesmo tempo, 14 falhas e 2 não rodaram, só 2 delas após o único reinício registrado, e os 7 arquivos passaram sozinhos, um teste por vez. A memória não explica tudo: investigar também a disputa entre testes simultâneos. Etapa 1 (PR 16, 1 dez): um teste de navegador por vez, 3 arquivos de código por vez e registro de cada rodada em `registros-de-testes/`. Três rodadas: código 714 de 714 nas três (204, 230 e 260 s); testes comuns de navegador 159, 157 e 159 de 160; data controlada 6 de 6 e sessão 2 de 2 nas três (navegador em 1249, 1394 e 1306 s). As 5 falhas: (1) rodada 1, setas CA12 em 390 px; (2) rodada 2, setas CA6 em 390 px; (3) rodada 3, setas CA3 em 1280 px, as três com a conexão caindo logo após o reinício por memória; (4) rodada 2, lançamentos, "parcela no cartão pede alcance e cancelar não grava", conexão caiu sem aviso de reinício, causa não confirmada; (5) rodada 2, celular CA6 em 719 px claro, "Cancelar" não estava por cima na conferência, que não espera (sozinho passa 24 de 24). Etapa 2 (1 dez): esperar pelo "Cancelar" no celular CA6 entrou com o PR 18; reiniciar o servidor entre grupos (PR 17) foi fechado sem juntar (PM), porque a rodada completa passou para o GitHub. Se a queda sem aviso voltar, parar e investigar. Rodada da 061 no PC (1 dez), 216 de 222, lenta (1619 s nos comuns): celular CA6 (o mesmo item 5, e também na main sozinho); celular CA4 em 720 px e CA9 "plano": o painel do Orçamento não abriu, porque o teste clica antes de a página estar pronta (CA9 com a página 3 e 6 vezes mais lenta: 10 de 10 falham na main e na 061; o CA4 faz o mesmo clique); importar fatura 054 CA8: espera 5 s (com a resposta em 6,5 s, 2 de 2 falham na main e na 061); parcela N CA2 e CA18 em 1280 px, logo após o reinício por memória. Os três arquivos sozinhos passam na 061 (43, 27 e 8). Motivo da lentidão não confirmado. No GitHub (PR 18, 1 dez), a rodada usa 6 máquinas para o navegador, sem repetição. Instável conhecido, não bloqueia junção (PM, 1 dez): parcela N CA2, "cartão sem fechamento", com a troca de página cancelada (ERR_ABORTED) logo depois de salvar o cartão; falhou em 2 de 6 rodadas no GitHub, com a tela correta nas falhas, e passou 15 de 15 no PC. Sem correção por enquanto. PR 20 (spec 056, 1 dez): no GitHub, importar fatura, 054 "o botão não se move", conexão caiu (ECONNRESET) no pedido de limpeza que desativa o cartão, sem aviso de reinício no registro; o arquivo sozinho passou no GitHub e no PC (31 de 31). Aceita como instável conhecida (PM, 1 dez); causa não confirmada. PR 32 (spec 068, 3 dez): na rodada local em partes, setas de mês CA13 em 1280 px ("valores ocultos continuam ocultos") falhou: depois de "Próximo mês", o título continuou em novembro além dos 5 s de espera. Rodando sozinhos, `setas-de-mes` e `celular` passaram (72 de 72). Sem relação com o tema. Aceita como instável conhecida (PM, 3 dez); causa não confirmada. Spec 069 (3 dez), rodada local em partes, 333 de 336: lançamentos "parcela no cartão pede alcance e cancelar não grava" (o item 4, troca de página cancelada, ERR_ABORTED); data controlada CA12 "T2, data do lançamento novo, America/Sao_Paulo, 390 px" (nova); a parte "sessão" não começou porque o site local passou de 60 s para subir. Sozinhos: lançamentos e entrada 25 de 25, data controlada CA12 8 de 8, sessão 2 de 2. Causa não confirmada. |
| GAP-030 | Crédito na primeira parcela vira uma receita por parcela | P2 | Crédito na primeira parcela (ex.: "(Parcela 01 de 03) + R$ 20,00") com "Importar como receita" gera uma receita por parcela; vale para "+" e "-", em todos os bancos. Visto na conferência da 058, fora do escopo dela (PM, 30 nov). |
| GAP-031 | Estorno ignorado aparece com a caixa marcada | P2 | Estorno com "Estornos: Ignorar" aparece com a caixa marcada e o valor negativo no Status, em vez de "Ignorada" (vale para "+" e "-"). Visto em 30/11 no teste da 058 (PM, 30 nov). |
| GAP-032 | Avisar quando a parcela lançada à mão já existir | P2 | Ao registrar à mão uma compra parcelada, avisar se a parcela já existe, vinda da fatura importada. Sem o aviso, quem importou a 4/10 e registra começando na 4 fica com ela em dobro. Fora da spec 060 (D-22; PM, 30 nov). |
| GAP-033 | Corrigir a data de uma parcela N joga a parcela para o mês errado | P2 | Editar a data de uma parcela do meio (ex.: 4/10 de compra de maio) leva a parcela ao mês da data nova, sem somar as anteriores (cai em maio, não em agosto). É a regra da D-18, que fica como está por ora. Contorno: excluir o grupo e lançar de novo (D-22; PM, 30 nov). |
| GAP-034 | Opções de Corrigir parcelamento como rádio | P2 | Lote 3. `web-lanc-editar-escopo` mostra faixas preenchidas, com o rodapé logo abaixo; o site usa botões de rádio, e o rodapé fica no fim do painel. Diferença para o artboard vista nas capturas da 051 (PM, 30 nov). |
| GAP-035 | Campos colados nos formulários e filtros de Lançamentos desalinhados | P2 | Lote 3 (espaço entre os campos dos formulários) e lote 6 (filtros de Lançamentos em 1280 px). Já era assim antes da 051. Diferença para o artboard vista nas capturas da 051 (PM, 30 nov). |
| GAP-036 | Menu de Ajustes no celular sem o cartão da conta | P2 | Lote 6. O artboard do app (`ajustes`) tem o cartão com o e-mail no topo e os valores à direita de cada linha (80%, 2, Nubank). Diferença para o artboard vista nas capturas da 051 (PM, 30 nov). |
| GAP-037 | Lista do Orçamento em parte da largura em 1280 px | P2 | Corrigido pela spec 062, verified (PM, 1 dez). Lote 2. Com o plano sobreposto, a lista continua em parte da largura, e o resto fica vazio. Diferença para o artboard vista nas capturas da 051 (PM, 30 nov). |
| GAP-038 | Mês inválido no endereço | P3 | `?mes=2026-13`: pelo código, a tela abre o mês atual, mas o título mostra "2026-13" e as setas não andam (Resumo e, com a 053, Orçamento e Lançamentos). Fora da 053, para não mudar o Resumo (D-23; PM, 30 nov). |
| GAP-039 | Filtros do Resumo abrem e não fecham | P2 | Resumo: ao tocar em "Filtros", os filtros abrem, o botão some e não há como fechar sem recarregar a página. Já existia antes da 051. Resolver no lote 6, junto da troca do botão "Filtros" pelos chips do artboard (D-12; PM, 30 nov). |
| GAP-040 | "Mês atual" fora do horário de Brasília | P2 | Corrigido pela spec 061, verified (PM, 1 dez; D-24). |
| GAP-041 | Resumo: erro do mês não sai com as setas nem com "Tentar de novo" | P2 | Pelo código, o Resumo tem o defeito que a 053 confirmou e corrigiu em Orçamento e Lançamentos: depois de uma falha ao carregar o mês, a seta muda o endereço sem sair do erro. Fora da 053, para não mudar o Resumo (PM, 30 nov). |
| GAP-042 | Primeira abertura do site em produção lenta | P3 | Primeira abertura do site em produção lenta (8,6 s na inicial e 20,6 s no Orçamento, medida com a máquina ocupada). Medir com calma; suspeita: banco do Neon adormecido no plano gratuito e servidor da Vercel acordando. (PM, 1 dez) |
| GAP-043 | Diagnóstico do CA2 da parcela N no GitHub (GAP-029) | P3 | Rodada de 1 dez em 8 máquinas, parte 3 de 4 com a hora de cada passo: o CA2 passou nas 8, então a causa não foi confirmada. Somando as rodadas dos PRs, falhou em 2 de 16. Passos na máquina 1 (horário de Brasília): Salvar enviado 18:02:28,236; recarga da lista 18:02:28,423; o site desfaz o passo do histórico 18:02:28,425; volta percebida 18:02:28,428; endereço regravado 18:02:28,448; o teste pede a troca de página 18:02:28,485; pedido sai 18:02:28,496; página nova 18:02:28,659; pronta 18:02:29,281. Nas 8 máquinas, a troca foi pedida de 4 a 176 ms depois da volta do histórico; em 2 (4 e 28 ms), antes de o endereço ser regravado, e mesmo assim passou. Causa provável: a troca pedida nesse intervalo é cancelada. Uma pessoa pode passar por isso? Muito improvável: teria de trocar de página em poucas dezenas de milésimos de segundo depois de o painel fechar. Se acontecesse, pelas 2 falhas, ficaria em Cartões com o cartão salvo, sem perder nada; bastaria repetir. Nessa rodada, outra falha: lançamentos-editar CA22, máquina 8, conexão caiu (ECONNRESET) sem aviso de reinício, em um pedido do próprio teste 6,0 s depois do anterior; 10 ms depois, um novo pedido passou. Causa provável: o servidor de teste fecha a conexão parada no mesmo instante em que o teste a reusa; pode ser a mesma da falha 4 do GAP-029. Nada corrigido (PM, 1 dez). |
| GAP-044 | Planilha com dados reais do PM no repositório | P1 | Uma planilha em fixtures tem dados reais do PM; trocar por uma inventada e apagar do histórico no fim do projeto (decisão do PM, 01/12). |
| GAP-045 | Valor do gráfico de semanas em duas linhas | P3 | Gráfico de semanas entre 720 e 959 px quebra 'R$' e o número em duas linhas acima de R$ 10.000. Visto na spec 062 (PM, 1 dez). |
| GAP-046 | Registrar lançamento: Cancelar e Salvar fora do artboard | P2 | Lote 6, junto do GAP-035. No artboard `web-lanc-registrar`, Cancelar e Salvar dividem a linha; no site, ficam à direita no computador e empilhados no celular. Já era assim antes do lote 3. Valor e Data: resolvidos como correção da 045 (PR 24, na main e em produção em 2 dez; aprovado pelo PM pelas capturas), lado a lado e com a largura toda da sua metade. Visto pelo PM no celular (2 dez). |
| GAP-047 | Painel de Alertas fora do formato do artboard | P2 | Lote 6, junto do R17 a R19 da auditoria (3.2). No artboard `web-resumo-alertas`, cada alerta mostra o nome da categoria em negrito, o estado colorido embaixo e "Ver detalhes". O site mostra frases inteiras como links sublinhados e inclui o alerta do total. Visto pelo PM nas capturas do lote 3 (2 dez). |
| GAP-048 | Ano com linhas só de "—" | P2 | Lote 6. O Ano lista todos os itens do catálogo, e os sem nenhum valor no ano viram dezenas de linhas só com "—". O artboard `web-ano-dados` mostra só o que tem valor. Decidir se itens sem valor somem ou ficam recolhidos. Visto pelo PM nas capturas do lote 3 (2 dez). |
| GAP-049 | Ano: itens em negrito, hierarquia invertida | P2 | Lote 6. No artboard `web-ano-dados`, tipo e categoria em negrito e itens em texto normal, mais recuados. No site, todo nome de linha sai em negrito (regra da 046, de 22 nov). Não veio dos lotes 2 e 3. Visto pelo PM nas capturas do lote 3 (2 dez). |
| GAP-050 | Resumo: barra do saldo antes da frase | P3 | Lote 6. No artboard `web-resumo-dados`, a frase "Usou 87% do planejado · Faltam 13 dias" vem antes da barra; no site, a barra vem antes. Ordem do Medidor desde 22 nov; não veio dos lotes 2 e 3. Mudar só no saldo ou no Medidor inteiro (Orçamento também usa) é decisão do lote 6. Visto pelo PM nas capturas do lote 3 (2 dez). |
| GAP-051 | Ajustes › Conta sem troca de tema | P2 | Lote 6, parte 3: spec 068 (draft, 3 dez). A escolha passa a ser guardada na conta (D-30). O resumo (047, D-13) prevê Claro, Escuro ou Sistema guardado no navegador, mas a tela não tem o controle: o site só lê `mo-tema` do navegador na abertura. Achado AJ10 da auditoria (28 nov), conferido no site local pelo Claude Code em 2 dez. |
| GAP-052 | Escuro: cartão quase não se destaca do fundo escurecido | P3 | Validação do tema escuro (D-13). No escuro, o cartão quase não se destaca do fundo escurecido (1,17:1). Opção: contorno de 1 px também em painéis, folhas e diálogos, como no popover. Aceito pelo PM na 064 (2 dez). |
| GAP-053 | Registrar lançamento de qualquer tela | P2 | Lote 6, na spec de navegação comum (D-28). Celular: botão flutuante em Resumo, Orçamento, Lançamentos e Ano, sempre "Registrar lançamento" no mês da tela, acima da barra de baixo e sem cobrir o Desfazer; "Novo item" do Orçamento no cabeçalho. Computador: "Registrar lançamento" fixo no topo da barra lateral, em todas as telas; sai o "Registrar" do cabeçalho de Lançamentos, também no celular. Decisão do PM, 2 dez; spec 067 (ready). |
| GAP-054 | Lançamentos diferente do artboard no celular e no computador | P1 | Lote 6, primeira parte. Já existia antes da 065: confirmado nas capturas "antes" de 2 dez. Celular: o artboard (`telas-app/lancamentos`) mostra um cartão por lançamento; o site mostra a tabela do computador espremida, com a descrição quebrando em várias linhas e Pagamento e Valor cortados. Computador (`web-lanc-lista`): tipografia, cabeçalho, "Editar", rodapé e descrição fora do artboard. Comparação por coluna na seção "Lançamentos no lote 6". Visto pelo PM nas capturas da 065 (2 dez). |
| GAP-055 | Migração do banco feita à mão na publicação | P2 | Na 068 (3 dez), o PM rodou `npm run db:migrate` no próprio PowerShell, colando o endereço direto do Neon. Pedido do PM: aplicar as migrações automaticamente na publicação de produção da Vercel, só no ambiente de produção (prévias não), sem ninguém ver o endereço do banco (vem das variáveis da Vercel). Decidir como: passo de migração no build de produção ou na ação do GitHub antes da publicação; e o que acontece se a migração falhar (a publicação para). |
| GAP-056 | Aviso de SSL do drizzle-kit no endereço do banco | P3 | Visto na migração da 068 (3 dez): o drizzle-kit avisa que `sslmode=require` vai mudar de comportamento numa versão futura do driver do Postgres. Texto do aviso (PM, 3 dez): "The SSL modes 'prefer', 'require', and 'verify-ca' are treated as aliases for 'verify-full'. In the next major version (pg-connection-string v3.0.0 and pg v9.0.0), these modes will adopt standard libpq semantics, which have weaker security guarantees. If you want the current behavior, explicitly use 'sslmode=verify-full'." Hoje `require` já age como `verify-full`; para manter isso, trocar para `sslmode=verify-full` na Vercel e no passo a passo da migração, e conferir que o site e a migração continuam conectando. |
| GAP-057 | Um só botão de criar por tela | P2 | Lote 6, parte 5, depois da Entrada (D-31, PM, 3 dez). "+ Registrar" em Resumo, Lançamentos e Ano abre o formulário já preenchido (mês da tela; filtros de item e pagamento em Lançamentos). Em Orçamento, Cartões e Categorias vira "+ Novo" com menu curto: "Lançamento" primeiro e a ação da tela depois, acompanhando a aba. Saem os botões próprios de criar ("Novo item", "+ Nova categoria", "Adicionar cartão"). Celular e computador. A decidir na spec: botões de criar dos estados vazios (044 FR-025, `orcamento-vazio`, `web-orc-vazio`, Lançamentos vazio da 045); menu como folha de baixo no celular (D-12); o que o botão faz na aba Itens arquivados; nome de "+ Novo" para o leitor de tela. |
| GAP-058 | Open Finance pelo Meu Pluggy | P2 | D-32 (PM, 4 dez). Trazer os lançamentos do banco pelo plano pessoal gratuito do Meu Pluggy. Depois de "Vai sobrar / Vai faltar" (GAP-024) e antes do app. A spec começa conferindo os termos atuais do plano pessoal. Planejar junto com o GAP-063. |
| GAP-059 | Categorização automática por regras | P2 | D-32 (PM, 4 dez). Sugerir o item do lançamento por regras (ex.: descrição contém um texto → item), sem IA. Depois do GAP-024 e antes do app, junto do GAP-058. |
| GAP-060 | Tipo "Guardar" | P3 | Protótipo do appim (D-32). Quinto tipo no Orçamento, "Guardar" (reserva, investimentos): não conta como gasto, sai da sobra do mês e aparece como "Guarda" na previsão e como "Guardado" no Ano. Demais melhorias do appim. |
| GAP-061 | Pago / a pagar e a receber | P3 | Protótipo do appim (D-32). Situação "Já paguei / Ainda não paguei" (e receber) em lançamentos fora do cartão, cartão "A pagar e a receber" no Resumo, filtro em Lançamentos e "Repetir todo mês". Fica na lista "só depois de uma conversa própria do PM". |
| GAP-062 | Tela da fatura do cartão | P3 | Protótipo do appim (D-32). Fatura por cartão e mês com total e situação (Aberta, Fechada, Paga, Paga em parte); pagar total ou parcial, com o restante na fatura seguinte; "Fechar hoje"; datas só desta fatura; ajuste ao valor do banco fora do orçamento; débito automático. Reúne três linhas das demais melhorias do appim. |
| GAP-063 | Importar e conciliar | P3 | Protótipo do appim (D-32). Extrato ou fatura em OFX, CSV ou PDF comparados com o mês: "Já lançado", "Valor diferente", "Novo" e "Para você decidir", com Aplicar por linha e Desfazer da importação inteira. Planejar junto com o Open Finance (GAP-058). |
| GAP-064 | Avisos | P3 | Protótipo do appim (D-32). Ajustes › Avisos: aviso a 80% do planejado, vencimentos do dia às 9h num aviso só e débito automático da fatura. Demais melhorias do appim. |
| GAP-065 | Saúde financeira | P3 | Protótipo do appim (D-32). Nota de 0 a 100 por mês com cinco critérios e pesos (poupança, reserva, aderência ao plano, estabilidade, consistência), limitada se o mês previsto ficar negativo, e ajustes de plano sugeridos. Fica na lista "só depois de uma conversa própria do PM". |
| GAP-066 | Arquivados com restaurar | P3 | Protótipo do appim (D-32). Ajustes › Arquivados com itens e cartões arquivados e o botão "Restaurar"; hoje a aba Arquivados de Categorias é só leitura. Demais melhorias do appim. |
| GAP-067 | Sobra no ano com previsão | P3 | Protótipo do appim (D-32). No Ano, "Sobra no ano" até hoje e com a previsão dos meses que faltam, barra prevista tracejada e "Guardado no ano". Depende do GAP-024 e do GAP-060. |

### GAP-015 corrigido em 30 nov 2026

Cinco testes estavam desatualizados ou dependiam de dados que não criavam, e foram corrigidos. O das setas de mês ficou pulado até a spec 053 (GAP-020).

### Acrescentado aos lotes da correção visual (30 nov 2026)

- **Lote 5 (acessibilidade):** título principal do Ano; setinha "›" de Categorias lida junto com o nome do tipo; identificador `conteudo` duplicado; região principal de Ano e Ajustes.
- **Lote 6 (divisão, PM, 2 dez; ordem revista pelo PM no mesmo dia):** uma spec por tela, nesta ordem: Lançamentos no celular e no computador (GAP-054), navegação comum (com o botão de registrar lançamento, GAP-053 e D-28), troca de tema (parte 3, spec 068, GAP-051, D-30), Entrada (parte 4, spec 069), um só botão de criar (parte 5, GAP-057, D-31), Resumo (parte 6), Orçamento, Ano e Ajustes. Tema e Entrada antes do Resumo (PM, 3 dez); botão de criar logo depois da Entrada (PM, 3 dez).
- **Lote 6, parte do Ano (D-29, PM, 2 dez):** filtro "Categorias ›" de seleção múltipla, pela D-12 (menu a partir de 720 px, folha de baixo abaixo disso); só esconde linhas, com totais de tipo e "Sobra no ano" calculados com tudo; aviso "Mostrando X de Y categorias"; lembrado no navegador; em Realizado e Planejado. Itens ficam de fora por enquanto. Entra junto do GAP-048 e do GAP-049.
- **Lote 6 (montagem):** os testes do Resumo que usam o botão "Filtros" vão mudar, porque o botão sai (D-12).

## Depois do app: demais melhorias do benchmark appim

Fonte: análise do appim no Projeto do claude.ai, fora do repositório (PM, 30 nov 2026). Referência: o protótipo do appim, artifact do claude.ai (D-32, PM, 4 dez). Open Finance (GAP-058) e categorização por regras (GAP-059) vêm antes do app (D-32).

- Mudar fechamento ou vencimento de uma só fatura e "fechar hoje" (GAP-062).
- Ajuste de fatura para bater com o banco (GAP-062).
- Tela de fatura do cartão (GAP-062).
- Aviso diário de vencimentos (GAP-064).
- Importação OFX com conciliação (GAP-063; planejar junto com o Open Finance, GAP-058).
- Tipo "Guardar" (GAP-060), Arquivados com restaurar (GAP-066) e sobra no ano com previsão (GAP-067).

Só depois de uma conversa própria do PM:

- Contas a pagar (pago/não pago) (GAP-061).
- Nota de saúde financeira (GAP-065).
- Espaço familiar.
- Leitura de notificações do banco.

### Lançamentos no lote 6 (GAP-054, 2 dez 2026)

Comparação feita no código e nas capturas "antes" da 065 (dados inventados). Valores do artboard lidos em `web-lanc-lista.dc.html` e `telas-app/lancamentos.dc.html`.

**Computador (1280 px), tabela:**

| Parte | Artboard | Site hoje |
|---|---|---|
| Colunas | grade fixa: 100 px · 1,4fr · 1,2fr · 1fr · 130 px | largura automática da tabela |
| Cabeçalho | 12 px, peso 700, cinza (#43474E), fundo de campo (#ECEEF6), 12 × 16 px de respiro | 14 px, peso 700, cinza, sem fundo, 8 px de respiro |
| Data | 14 px, peso 400, texto | 16 px, peso 400, texto |
| Descrição | 14 px, **peso 700**, texto; só o nome | 16 px, peso 400; junta parcela e fatura num texto longo ("Geladeira · Parcela 1 de 3 · restam 2 · Fatura 12/2026") |
| Item | 14 px, peso 400, texto | 16 px, peso 400, texto |
| Pagamento | 14 px, peso 400, texto | 16 px, peso 400, texto |
| Valor | 14 px, peso 400, à direita, seguido de "Editar" (14 px, peso 700, cor de ação) | 16 px, peso 400, à direita, sem "Editar" (a linha inteira abre a edição) |
| Linha | 12 × 16 px de respiro, linha divisória de 1 px | 8 px de respiro, 48 px de altura (065) |
| Rodapé | "Mostrando 12 de 14 lançamentos do mês." (12 px, cinza) | não existe |

Falta de hierarquia: no artboard só a descrição é negrito e o valor fica junto da ação; no site tudo tem o mesmo peso e o mesmo tamanho.

**Celular (390 px):**

| Parte | Artboard | Site hoje |
|---|---|---|
| Forma | um cartão por lançamento, numa lista dentro de um cartão | a tabela do computador, com rolagem lateral |
| 1ª linha | descrição em negrito (16 px) à esquerda; valor (16 px) e "Editar" (12 px, peso 700, ação) à direita | descrição quebrando em várias linhas; Pagamento e Valor cortados na borda |
| 2ª linha | "data · item · pagamento", 12 px, cinza | não existe |
| Respiro | 16 px por cartão, linha divisória de 1 px | 8 px por célula |

Decidir na spec: onde ficam a parcela e a fatura (2ª linha no celular? coluna própria ou texto menor no computador?) e se o "Editar" volta, já que a linha inteira abre a edição. A 065 não mudou esta tela além dos alvos de 48 px.
