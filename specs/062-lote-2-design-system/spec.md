# 062 · Causas raiz no design system (lote 2 da correção visual)

Status: verified (PM, 2026-12-01, conferida pelo PM a partir das capturas lado a lado e dos quatro estados de alerta) · Ready: PM, 2026-12-01 · Conferida, com 1 ajuste · Criada: 2026-12-01 · Perguntas respondidas: PM, 2026-12-01 (D-25) · Depende de: 043, 044, 045, 050, 051 · Origem: auditoria visual (seção 5) e GAP-037

## Objetivo
Corrigir na origem defeitos que se repetem em várias telas.

## O que ainda está aberto (código, 1 dez)
| Item | Situação |
|---|---|
| G1 Resumo e Lançamentos | Aberto: `base.css:326` anula `:294`; `:430` anula `:307` |
| G1 Orçamento | Meio resolvido pela 051. Sobrou a grade (`:301`) que encolhe a lista com o plano aberto: é o GAP-037 |
| G7, G9, G12, G13 | Abertos, sem mudança |
| G10 | Aberto em Lançamentos e nas prévias de planilha e fatura. Itens arquivados não tem coluna de valor |

## Regras de negócio
- **R1. Resumo.** A partir de 960 px, saldo e totais ficam em duas colunas (1,1 para 1) de mesma altura. Abaixo, empilhados na largura toda. Se o saldo não couber em uma linha, também empilha.
- **R2. Lançamentos.** A partir de 720 px, busca (360 px) e filtros ficam em linha, alinhados pela base, e só quebram se não couberem. Busca sem resultado mantém os filtros.
- **R3. Orçamento (GAP-037).** A lista ocupa toda a largura do conteúdo, com o plano fechado ou aberto.
- **R4. Estado único.** Alerta e medidor comparam centavos: acima do plano é estouro; igual é no limite; abaixo, atenção quando gasto × 100 ≥ plano × limite global. Exemplos no CA5.
- **R5. Frases.** Categoria e total, nesta ordem de gravidade:

| Estado | Banner | Categoria | Total |
|---|---|---|---|
| Estouro | erro | "Lazer estourou em R$ 300,00." | "As despesas do mês estouraram em R$ 300,00." |
| Gasto sem plano | erro | "Lazer tem gasto sem valor planejado." | não há alerta, como hoje |
| Atenção | atenção | "Lazer passou de 80% do planejado." | "As despesas do mês passaram de 80% do planejado." |
| No limite | info | "Lazer está no limite do planejado." | "As despesas do mês estão no limite do planejado." |

  - O percentual é o limite configurado. Gasto exatamente no limite diz "chegou a 80%" ("chegaram a", no total). Nome no plural ("Contas estourou") fica assim.
  - Os dois erros têm a mesma gravidade; no empate, total antes das categorias.
  - No banner do Orçamento, o estouro termina com " Revise o plano ou os lançamentos do mês."
  - O alerta do total, a contagem do sino e "E mais N alertas." continuam.
- **R6. Saldo do Resumo.** O medidor do saldo usa a R4 e o limite global da conta, não 80 fixo.
- **R7. Mesma categoria em dois tipos.** O alerta soma por tipo e categoria, como o medidor. O tipo entra na frase só quando duas categorias com o mesmo nome estão juntas nos alertas do mês, com o rótulo curto da tela (Fixas, Variáveis, Anuais): "Lazer (Fixas) passou de 80% do planejado." Uma só em alerta fica sem o tipo, mesmo com o nome repetido no catálogo (PM, 1 dez).
- **R8. Nome do grupo.** Aparece uma vez, no cabeçalho; a barra mantém o nome para leitor de tela. Vale no web e no componente do app.
- **R9. Coluna de valor.** Título e valores à direita, com dígitos de mesma largura, em Lançamentos e nas duas prévias. Na fatura, o campo editável também.
- **R10. Gráfico de semanas.** Cartão com o título "Gasto por semana" e "Média diária: R$ 283,05 em 17 dias".
  - A partir de 720 px, barras verticais proporcionais à maior semana, com "Sem 1 · R$ 3.652,90". Semana sem gasto: sem barra e "—". Com gasto, a barra sempre aparece.
  - *Correção de 2026-12-02 (PM, comparação com `web-resumo-dados`): o artboard desenha o gráfico como imagem que cresce com a página (×1,75 em 1280 px). Medidas na tela: área das barras 228 px, barra até 140 px, raio 14; rótulo 12 px de 720 a 959 px, 14 px de 960 a 1279 px e 20 px a partir de 1280 px (menor que isso não cabe com cinco semanas de R$ 12.345,67). A "Sem 5" segue a 043 (FR-014): mês com dia 29 ou seguinte tem cinco semanas.*
  - Abaixo de 720 px, barras horizontais no mesmo cartão.
  - O link sai: a semana inteira é um botão, "Ver detalhes da semana 1, R$ 3.652,90", que abre o painel da 043.
  - Os dias são o divisor da média na 043; "em 1 dia" no singular. Ex.: 481180 ÷ 17 = 28305.
  - Oculto: valores e média viram "R$ •••••", também na semana sem gasto; os dias e as barras continuam.
- **R11. Mês sem gasto e sem filtro.** No lugar do gráfico, a frase de `web-resumo-vazio`; se houver receita, com "Sem gastos" no lugar de "Sem lançamentos". Com filtro, as semanas ficam com "—".
- **R12. MenuAcoes.** Ação destrutiva exige pergunta, consequência e texto do botão, e aparece na cor de erro. Ex.: "Arquivar Mercado?", "Ele sai do Orçamento e de novos lançamentos. Os lançamentos antigos continuam.", "Arquivar". Cancelar, Esc ou fora não executam, e o foco volta ao menu.

## Critérios de aceite
Claro e escuro nos de tela. Testes de domínio escritos antes do código.
- [x] **CA1.** Resumo em 1280 px: duas colunas iguais em altura. Em 720 e 959, empilhados. Em 960 px, com saldo de R$ 123.456,78, nada é cortado nem quebra (R1).
- [x] **CA2.** Em 1280 px, ocultar valores não muda o tamanho dos cartões (R1).
- [x] **CA3.** Lançamentos em 1280 px: três controles na mesma linha, base igual e campo de busca com a altura padrão. Em 720 px, nada passa da largura. R2 com busca sem resultado.
- [x] **CA4.** R3 em 720, 960 e 1280 px.
- [x] **CA5.** Domínio, plano 10000 e limite 80: 7999 sem alerta; 8000 "chegou a 80%"; 8001 a 9999 "passou de 80%"; 10000 no limite; 10001 "estourou em R$ 0,01". Limite 100: 9999 sem alerta, 10000 no limite. Plano zero: sem gasto, nada; com gasto, erro. O mesmo no total, menos plano zero (R4, R5).
- [x] **CA6.** Categoria com gasto igual ao plano: banner de info e medidor azul no Orçamento, mesma frase no Resumo. Só com categorias no limite, em atenção e estourada, o banner mostra o estouro e o Orçamento diz "E mais 2 alertas." (R5).
- [x] **CA7.** Banner e painel Alertas usam exatamente as frases da R5.
- [x] **CA8.** Resumo com 100,4% usado: medidor do saldo na cor de erro. Com limite 90 e 85% usado: cor de dentro do planejado (R6).
- [x] **CA9.** "Lazer" em Fixas (estourada) e em Variáveis (folgada): só a de Fixas alerta, sem o tipo. As duas em alerta: duas frases, cada uma com o seu tipo (R7).
- [x] **CA10.** R8 em todas as categorias, abertas e fechadas.
- [x] **CA11.** Com valores de tamanhos diferentes, a borda direita de título e valores coincide nas três tabelas, também em 390 px (R9).
- [x] **CA12.** Gráfico em 1280 px: os elementos da R10, com a maior barra na altura total. Em 360 e 390 px, com 5 semanas de R$ 12.345,67, nada é cortado nem passa da largura (R10).
- [x] **CA13.** Cada semana abre o painel por clique, Enter e Espaço; fechar devolve o foco à semana. Dia 1: "em 1 dia". Oculto: nenhum valor, nem no nome do botão (R10).
- [x] **CA14.** R11 em mês só com plano, mês só com receita e filtro Receitas em mês com gasto.
- [x] **CA15.** MenuAcoes com os textos da R12 só executa ao confirmar. Destrutiva sem esses textos não passa na checagem de tipos (R12).
- [x] **CA16.** Alertas e gráfico não trazem dados de outra conta. Estilo novo só com tokens.

## Telas
- Artboards em `docs/identidade-visual/telas-web/`: `web-resumo-` (`dados`, `alertas`, `vazio`), `web-orc-` (`dados`, `alertas`, `arquivar`), `web-lanc-lista`.
- Estados: carregando e erro não mudam; vazio na R11.
- Diferenças intencionais: Resumo empilhado até 959 px; lista do Orçamento inteira (051); filtros visíveis na busca vazia; alertas do total e no limite; "chegou a"; barras horizontais no celular; semana clicável.

## Substitui (quando implementada)
043: "Ver detalhes" como link, semana sem gasto com valor e FR-017 ("outra regra de alerta"). 044: cenário 8, frase de gasto sem plano, FR-010 (banner de info no limite) e FR-011 nas frases.

## Fora de escopo
Posição do banner, formato do painel Alertas (T16), "Fixas por grupo", chips do Resumo e GAP-021 (lote 6); resto da tabela, raios, centavos dos grupos e largura máxima (lotes 3 e 4).

## Perguntas abertas
Nenhuma.

## Verificação
CA1 a CA16 passam nos testes (01/12/2026), no claro e escuro. Ano, Ajustes e Entrada idênticas. Quebra de 720 a 959 px no GAP-045. CA10 no app só por leitura.
Em produção (PR 21).
