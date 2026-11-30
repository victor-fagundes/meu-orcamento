# 059 · Plano por ano e Copiar ano anterior

Status: verified (PM, 30/11/2026) · Ready (por ordem do PM), criada, conferida e implementada: 2026-11-30 · Depende de: 004, 015, 017, 022, 044, 046, 047 · Origem: GAP-013, D-12, D-21 · História: MO-203 (PRD 5.6)

## Objetivo
Em 2027, a pessoa traz o plano de 2026 com um toque e o ajusta, sem mudar o de 2026.

## Situação hoje
O item guarda 12 valores sem ano (`itens.plano_centavos_json`), usados em todos os anos. Não há o que copiar, e mudar janeiro de 2027 muda janeiro de 2026. Por isso a spec começa pelo plano por ano.

## Regras de negócio
- **R1. Plano por ano.** O item tem 12 valores por ano civil. Ano sem plano vale 12 zeros; não herda de outro. Gravar em um ano não muda os outros.
- **R2. Quem lê.** Orçamento, Resumo e alertas usam o ano do mês aberto; a tela Ano, o ano aberto. Item arquivado aparece no planejado se tem plano naquele ano.
- **R3. Dados atuais.** Os 12 valores viram o plano de 2026 e de cada ano anterior desde o primeiro com lançamento da conta (competência). 2027 começa em zero. A conversão é tudo ou nada; repetida, não muda nada.
- **R4. Copiar ano anterior, no painel do item.** Grava, no ano do mês aberto, os 12 valores gravados do ano anterior, mês a mês; o texto não salvo do campo não conta. Só aquele item muda.
- **R5. Nada para copiar.** Ano anterior com 12 zeros: aviso, e nada muda. Não busca ano mais antigo.
- **R6. Confirmação.** Se o ano aberto tem valor diferente de zero que a cópia mudaria, pergunta antes. Cancelar não grava. Com os dois anos iguais, não pergunta nem muda valor.
- **R7. Copiar tudo, na tela Ano.** Aparece quando nenhum item ativo tem plano no ano aberto e algum tem no anterior. Copia os itens ativos com plano no anterior, tudo ou nada; item que já tem plano no ano, por outra tela, não é tocado.
- **R8. Outras entradas.** Planilha de planejamento (015), dados de exemplo (047) e item criado já com plano gravam no ano civil atual. A prévia da planilha diz o ano. A fusão da 022 funde ano a ano, como na 022.
- **R9. Exportar.** `planoCentavos` continua com 12 inteiros, do ano atual. O JSON ganha `planosPorAno` no item; o CSV, a coluna `planosPorAno` no fim ("2026:v1|…|v12;2027:…"). Plano de qualquer ano conta como movimento.
- **R10. API.** Plano: GET usa o ano da competência; PUT aceita `ano` e, sem ele, vale o atual. POST `/api/v1/plano/copiar-ano` recebe `ano` de destino e `itemId` (sem ele, R7) e, na R6, exige `confirmar: true`. Ano fora de 2000 a 2099: 400.
- **R11. Isolamento.** Item de outra conta: 404, nada gravado.

## Critérios de aceite
Relógio em 15/01/2027, salvo indicação. Aluguel em 2026: 180000 de janeiro a novembro e 190000 em dezembro, soma 2170000. Salário em 2026: 650000 por mês, soma 7800000. Mercado: zero. 2025 e 2027: zero.

Plano por ano:
- [x] **CA1.** Conta no formato antigo com Aluguel, e lançamento mais antigo em 2025-11: depois da conversão, Aluguel soma 2170000 em 2025 e em 2026, e 0 em 2024 e 2027. Sem lançamento, ou só em 2027: só 2026. Converter de novo não muda nada; com falha no meio, nada muda (R3).
- [x] **CA2.** Salvar 200000 em janeiro de 2027: janeiro de 2026 continua 180000, e Orçamento, Resumo, alertas e Ano de 2026 não mudam (R1, R2).
- [x] **CA3.** Em novembro de 2027, salvar 200000 com "Aplicar também aos próximos meses" muda só novembro e dezembro de 2027; "Aplicar a todos os meses" muda só os 12 de 2027; "Copiar mês anterior" em janeiro mantém a frase da 044 (R1).
- [x] **CA4.** Planejado do Ano: Aluguel mostra o total 21.700 em 2026 e "—" em 2027. Arquivado, aparece em 2026 e não em 2027 (R2).

Copiar no painel:
- [x] **CA5.** Em março de 2027, Aluguel, "Copiar ano anterior": 2027 fica com os 12 valores de 2026, soma 2170000; o campo mostra R$ 1.800,00, o painel segue aberto e aparece o aviso de sucesso. 2026 e Salário não mudam (R4).
- [x] **CA6.** Mercado em 2027: aviso de nada para copiar; os 12 continuam zero. Aluguel em 2028, com 2027 zerado: o mesmo, mesmo com plano em 2026 (R5).
- [x] **CA7.** Aluguel com 200000 em janeiro de 2027: a cópia pergunta. Cancelar, Esc ou toque fora mantém 200000 e zeros; confirmar deixa 2170000. Copiar de novo não pergunta e mantém 2170000 (R6).
- [x] **CA8.** Campo com R$ 999,99 não salvo: a cópia grava 180000 em janeiro, não 99999. Campo vazio também copia (R4).
- [x] **CA9.** Falha ao gravar: frase de falha da 044, 2027 sem mudança (R4).

Copiar tudo:
- [x] **CA10.** Ano 2027, sem plano: o botão grava Aluguel e Salário, soma 9970000, e some; Mercado continua zero. Item arquivado com plano em 2026 não é copiado. Com parcela já lançada em 2027, o botão aparece igual (R7).
- [x] **CA11.** Com 100 em um mês de 2027, ou 2026 todo zero, não há botão. Tela aberta antes de outra aba gravar Aluguel 200000: copiar tudo mantém Aluguel e copia Salário (R7).
- [x] **CA12.** Falha no meio: 2027 continua zero e aparece "Não foi possível copiar o planejamento." (R7).

Outras entradas:
- [x] **CA13.** Planilha com Aluguel 100050 em janeiro: muda só 2027; 2026 continua 180000; a prévia mostra o ano. Dados de exemplo e item novo com plano mudam só 2027 (R8).
- [x] **CA14.** Aluguel e o Aluguel extra da 022, cada um com plano em um ano (180000 por mês em 2026; 100000 em 2027): depois da fusão, o do catálogo tem os dois anos, e o extra está arquivado (R8).
- [x] **CA15.** Exportar depois do CA5: `planoCentavos` soma 2170000, e `planosPorAno` tem 2026 e 2027 iguais, em centavos, no JSON e no CSV. Só com plano em 2026, o arquivo é entregue (R9).

API, outra conta e fechamento:
- [x] **CA16.** GET com competência 2026-12 traz 190000 e com 2027-12, 0. PUT com `ano` 2027 não muda 2026; sem `ano`, muda 2027. A cópia dá o mesmo que o CA5 e o CA10; no caso do CA7, sem `confirmar`, 409 e nada gravado. `ano` 1999: 400 (R10).
- [x] **CA17.** Conta B copia ou grava item de A, por site e API: 404 (no site, "Item não encontrado."), nada muda. Copiar tudo em B não toca A. Excluir a conta apaga os planos dela (R11).
- [x] **CA18.** Navegador: CA2, CA5, CA7 e CA10. Testes da 004, 011, 015, 017, 022, 043, 044, 046 e 047 passam, salvo Substitui; `npm test`, `npx tsc --noEmit` e `npm run lint` sem falha.

## Telas
- Artboards: `docs/identidade-visual/telas-web/web-orc-copiar.dc.html` (aviso no painel) e `web-ano-vazio.dc.html`. Componentes do design system.
- Nada para copiar, texto do artboard: "Não há plano de 2025 para copiar. Os valores de novembro não mudaram.", com o ano e o mês abertos.
- Sucesso: "Plano de 2026 copiado para 2027." No Ano: "Planejamento de 2026 copiado para 2027."
- Confirmação: "Copiar o plano de 2026?", "Os 12 valores de 2027 deste item serão trocados.", botões "Copiar" e "Cancelar".
- Ano: aviso do artboard e botão "Copiar planejamento de 2026". Com lançamento no ano: "Nenhum planejamento em 2027. Copie o planejamento de 2026 para começar."
- Prévia da planilha: "Os valores vão para o plano de 2027."
- Estados: vazio = R5 e R7; carregando = botão desabilitado; erro = CA9 e CA12; sucesso acima.
- Diferenças: o botão do Ano não existe no artboard, que só tem a frase. O resto da aparência fica nos lotes.

## Substitui
- D-08, 004 (AC-203.5) e 044 (FR-020): passa a copiar. 046 (FR-007, FR-011): planejado por ano e cópia no Ano. GAP-013.

## Fora de escopo
Copiar de ano escolhido; herança automática; escolher o ano na planilha; desfazer a cópia; Android nativo, que grava sem `ano`.

## Risco aceito pelo PM
O app Android grava sem o ano: em dezembro de 2026, editar por ele um mês de 2027 gravaria em 2026. O PM não edita o plano pelo app Android em dezembro.

## Perguntas abertas
Nenhuma. O PM aceitou as 6 recomendações em 30/11/2026 (D-21).

## Verificação
Produção convertida em 30/11/2026, com 0 diferença (T9 do plano). Telas aprovadas pelo PM na mesma data. Verified (PM, 30/11/2026): o PM comparou o Ano 2026 com a captura de antes (igual) e viu 2027 vazio, com o botão de copiar.
Diferenças: aviso dentro do painel (no artboard, acima da lista); campo "1800,00" e painel abaixo da lista já eram assim (lote 5).
