# 063 · Demais componentes do design system (lote 3 da correção visual)

Status: verified (PM, 2026-12-02: conferida pelo PM a partir das capturas lado a lado dos dois PRs) · Implemented: 2026-12-02 · Ready: PM, 2026-12-01 · Conferida, com 4 ajustes · Criada: 2026-12-01 · Perguntas respondidas: PM, 2026-12-01 (D-26) · Depende de: 051, 053, 062 · Origem: auditoria visual (2.2, G15 a G34), D-14, D-23, GAP-034, GAP-035

## Objetivo
Corrigir as peças do design system web que destoam da identidade e criar as que faltam (opção única e cartão), para as telas herdarem a correção.

## Já resolvido ou em outro lote (código, 1 dez)
- G17: rodapé visível e botões feitos na 051. Sobra a posição (R4).
- G22: camadas e scrim na 051; o escuro é do lote 4, como G14 (raio 16), título 700 e cor do "Desfazer".
- G21 e a borda do campo com 3:1 (D-14): lote 5. As peças novas ou refeitas aqui já nascem com 48 px.
- Modo lista no celular (G26, G27): lote 6. G35 lote 4, G36 lote 8, G37 lote 5.

## Regras de negócio
- **R1. Opção única (novo).** Faixas de 56 px, largura total, fundo de campo; a escolhida com cor de seleção e marcador. Teclado de grupo de rádio. Substitui os rádios nativos de Corrigir e Excluir parcelamento. Continua a 051: nenhuma opção marcada e confirmar bloqueado até escolher (GAP-034).
- **R2. Cartão (novo).** Fundo de cartão, raio 16, padding 16 (24 a partir de 720 px), sombra 1, título opcional. Envolve as subpáginas de Ajustes, a lista de Lançamentos (com os vazios) e a do Orçamento, um cartão por tipo.
- **R3. Chips (D-14).** Dois componentes:
  - Seletor segmentado, escolha única: tipo no Orçamento, Realizado/Planejado no Ano, abas de Categorias. Colunas iguais na largura toda, 48 px, raio 12, seleção visível nos dois temas, papel de rádio.
  - Chip de filtro: só nos filtros do Resumo, alvo de 48 px. Muda só a aparência; a escolha funciona como hoje (o lote 6 decide os filtros).
- **R4. Formulário.** Campos com 48 px (D-14) e 16 px entre eles (GAP-035). Rodapé logo abaixo do último campo; preso à base só quando o conteúdo passa da altura (GAP-034).
- **R5. Interruptor.** Trilho e bolinha: desligado, trilho com contorno e bolinha à esquerda; ligado, cor de ação e bolinha à direita. Alvo de 48 px.
- **R6. Botão.** Carregando mantém o texto, mostra indicador girando e a cor cheia, com `aria-busy`, e não aceita clique. Texto longo quebra dentro do botão.
- **R7. Campos.**
  - Moeda: ponto de milhar ao sair ("1.800,00"); lê com ou sem ponto pelo `lerBRL`; grava 180000.
  - Busca: rótulo só para leitor de tela, lupa, "Limpar" (×) só com texto, sem o × nativo.
  - Checkbox: caixa de 20 px, 12 px até o texto, alvo de 48 px. Avatar: 40 px.
- **R8. Valor sem quebra.** "R$" e número na mesma linha em saldo, totais, semana, grupos, itens e lançamentos; se não couber, o valor desce inteiro.
- **R9. Centavos nos grupos.** No Orçamento, grupo e item mostram "R$ 2.100"; centavos só quando não são zero ("R$ 2.100,50"). Lançamentos e prévias não mudam.
- **R10. Ícone.** O tamanho pedido é respeitado; olho e linhas de ajuste usam 20.
- **R11. Clicáveis.** Linhas de tabela e de ajuste, semanas, cabeçalhos de grupo e navegação têm hover (camada de estado) e pressionado, como o botão. Sem hover preso no toque.
- **R12. Tabela.** Dentro do cartão; cabeçalho 14 px negrito secundário; legenda só para leitor de tela; linhas de 48 px.
- **R13. TabelaMeses.** Mês atual com a coluna destacada e um ponto abaixo do nome do mês (forma, não só cor); "mês atual" só para leitor de tela. Linhas de tipo com fundo de campo; Total em negrito. Formato da 046 (reais cortados, sem "R$"). No Realizado, "—" só na célula sem lançamento; com lançamento, zero mostra "0". No Planejado, zero continua "—" (046). Oculto, "•••••".
- **R14. BlocoSaldo.** Frase em 14 px, peso normal, cor secundária. Abaixo de 720 px, sem cartão.
- **R15. CabecalhoTela.** Abaixo de 720 px, título em uma linha (reticências) e "‹ mês ›" centralizado na linha de baixo (D-23). De 720 a 959 px, tudo na mesma linha; o botão da tela desce se não couber. Em Resumo, Orçamento e Lançamentos.
- **R16. Navegação lateral.** Só texto, 16 px negrito, sem ícone. A barra inferior não muda.
- **R17. LinhaAjuste no web.** Lista compacta num cartão, linhas de 48 px com divisória, sem chevron. *Correção de 2026-12-02 (PM, comparação com `web-ajustes-conta`): a partir de 720 px, o menu é lista compacta sem cartões e sem divisória, rótulo 14 px negrito, Excluir e Sair em vermelho, Sair separado no fim. As linhas mantêm 48 px (alvo de toque). Abaixo de 720 px, continua em cartões. O popover de Alertas e Semana (R18) abre acima do botão quando não cabe abaixo.*
- **R18. Painel de Alertas e Semana.** A partir de 720 px, popover de 360 px junto ao botão, altura pelo conteúdo até 70% da janela. Esc e fora fecham e devolvem o foco.

## Critérios de aceite
Claro e escuro, em 390, 720, 960 e 1280 px. Estilo novo só com tokens. Teste de componente antes do código.
- [x] **CA1.** Corrigir e Excluir parcelamento: nada marcado, confirmar bloqueado, setas escolhem, leitor anuncia "1 de 2". Gravação igual à de hoje (R1).
- [x] **CA2.** Subpáginas de Ajustes, lista de Lançamentos (e vazios) e Orçamento dentro de cartões de raio 16 (R2).
- [x] **CA3.** Os 4 tipos do Orçamento em 4 colunas iguais de 48 px, em 390 e 1280; filtros do Resumo com aparência de chip de filtro e o mesmo resultado de hoje para cada escolha (R3).
- [x] **CA4.** Novo item, Registrar, Nova categoria e Adicionar cartão: campos de 48 px, 16 px entre eles; rodapé logo abaixo; parcelado em 12, preso à base e visível (R4).
- [x] **CA5.** Interruptores de Parcelar e "Aplicar também aos próximos meses" se distinguem em escala de cinza (R5).
- [x] **CA6.** Salvar carregando não parece desativado e o segundo clique não grava em dobro. Texto de 40 caracteres em 390 px não sai do botão (R6).
- [x] **CA7.** "1800" vira "1.800,00" e grava 180000; "1.800,50" grava 180050. Busca vazia sem ×; o × limpa e devolve o foco (R7).
- [x] **CA8.** Saldo de R$ 123.456,78 em 390 e 960 px sem "R$" separado do número (R8).
- [x] **CA9.** Plano 210000 mostra "R$ 2.100"; 210050, "R$ 2.100,50"; ocultos continuam "R$ •••••" (R9).
- [x] **CA10.** O olho do Resumo mede 20 px (R10).
- [x] **CA11.** Hover muda o fundo das linhas clicáveis no computador (R11).
- [x] **CA12.** Tabela de Lançamentos no cartão, cabeçalho de 14 px, legenda só no leitor (R12).
- [x] **CA13.** Ano em novembro: coluna destacada com o ponto, sem o texto visível e anunciada como "mês atual"; Total em negrito. Realizado: item sem lançamento em março mostra "—"; com compra de 5000 e estorno de 5000, "0". Planejado: mês com plano zero mostra "—" (R13).
- [x] **CA14.** Frase do saldo em 14 px secundário; em 390, sem cartão (R14).
- [x] **CA15.** Em 390, título em uma linha e "‹ dez 2026 ›" centralizado; em 720, na linha do título; setas da 053 funcionando (R15).
- [x] **CA16.** Navegação lateral sem ícones; página atual marcada e anunciada (R16).
- [x] **CA17.** Menu de Ajustes em 1280×800 sem rolar a página (R17).
- [x] **CA18.** Em 1280, Alertas abre em popover de 360 px junto ao sino; com 12 alertas, rola dentro; Esc devolve o foco (R18).
- [x] **CA19.** Demais telas mudam só pelos componentes; nada passa da largura em 360 e 390 px.

## Telas
- Artboards em `telas-web/`: `web-lanc-` (`editar-escopo`, `excluir-escopo`, `registrar`, `lista`), `web-orc-` (`dados`, `novo-item`), `web-resumo-` (`dados`, `filtro`), `web-ano-dados`, `web-ajustes-*`, `web-categorias`; canvas do design system.
- Estados: carregando na R6; vazio e erro sem mudança.
- Diferenças intencionais: sem opção pré-marcada (051); 48 px só nas peças desta spec.

## Substitui (quando implementada)
- 042: barra lateral "com ícone e nome" (R16).
- 044 FR-004: categoria e item "em reais com centavos" (R9).
- 046: "Mês com exatamente zero centavos mostra —", só no Realizado; e "mês atual" visível no cabeçalho (FR-005, FR-012), que passa a ponto mais texto para leitor de tela (R13).

## Entrega
Dois PRs: controles (R1, R3 a R7, R10); depois cartão, tabelas e telas (R2, R8, R9, R11 a R18).

## Fora de escopo
Tokens (lote 4), alvos das peças antigas (lote 5), modo lista no celular, Alertas em folha, filtros de Lançamentos e botão "Filtros" do Resumo (lote 6), textos (lote 7), FileField e peças sem artboard (lote 8), app.

## Perguntas abertas
Nenhuma. Respondidas pelo PM em 01/12/2026 (D-26).

## Verificação
Preenchido pelo PM.
