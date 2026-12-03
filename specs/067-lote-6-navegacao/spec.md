# 067 · Lote 6, parte 2: navegação comum e Registrar de qualquer tela

Status: verified · Verified: PM, 2 dez · Implementada: 2 dez; PR 30 juntado em 2 dez · Ready: PM, 2 dez · Conferida em 2 dez, 6 pontos para o plano (aceitos pelo PM) · Criada: 2026-12-02 · Depende de: 042 (implemented), 051, 053, 061, 065, 066 (verified)

## Objetivo
A pessoa registra um gasto de onde estiver, sem ir antes a Lançamentos: no computador, pelo botão no topo da barra lateral; no celular, pelo botão flutuante. A barra lateral e a de baixo ficam iguais em todas as telas da área logada.

Origem: D-28 e GAP-053 (PM, 2 dez); foco do botão flutuante, que a 065 deixou para cá (auditoria, lote 5: "Foco do FAB").

## Regras de negócio
- R1. **Computador (720 px ou mais):** botão azul na largura da barra lateral, logo abaixo da marca e acima de Resumo, com o texto "+ Registrar" (como o flutuante) e o nome "Registrar lançamento" para o leitor de tela (PM, 2 dez), em todas as telas da área logada, Ajustes inclusive. O "Registrar" do cabeçalho de Lançamentos sai em todas as larguras (PM, 2 dez).
- R2. **Celular (abaixo de 720 px):** há um botão flutuante no canto inferior direito, acima da barra de baixo, em Resumo, Orçamento, Lançamentos e Ano. Não aparece em Ajustes, nas subtelas de Ajustes nem na Entrada. Mostra "+ Registrar", como no artboard, e o leitor de tela lê "Registrar lançamento". Tem 48 px de altura, como no artboard (o token do DS passa de 56 para 48). O "Novo item" do Orçamento continua no cabeçalho.
- R3. Os dois botões abrem o mesmo formulário "Registrar lançamento" de hoje, com os mesmos campos, regras e textos (045, 051, 057, 060). A tela de baixo não muda nem perde a posição.
- R4. **Data inicial:** no mês atual (pelo horário de Brasília, 061), é hoje. Em outro mês, é o dia 1 daquele mês. Em Ano e Ajustes, que não têm mês, é hoje. O mês da tela é o da URL (`?mes`) ou o guardado pela casca (053).
- R5. Ao salvar, o formulário fecha e aparece o aviso "Lançamento salvo.", como hoje. A tela aberta passa a mostrar o lançamento novo sem recarregar: os totais do Resumo e do Orçamento, a linha em Lançamentos e o mês no Ano. Falha ao salvar mantém o formulário aberto, com o erro, como hoje.
- R6. **Foco:** o botão flutuante e o da lateral têm o anel de foco do DS (065, R3) e alvo de pelo menos 48 × 48 px. Ao fechar o formulário (Cancelar, Esc, voltar do navegador ou salvar), o foco volta ao botão que o abriu.
- R7. **Sem cobrir nada (celular):** o aviso com Desfazer sobe para ficar inteiro acima do botão flutuante. O fim do conteúdo de cada tela ganha espaço para que o último cartão, a última linha e o rodapé "Mostrando X de Y" fiquem visíveis acima do botão ao rolar até o fim.
- R8. **Barra de baixo:** as cinco abas cabem em 360 px e 390 px sem corte, e a aba ativa leva a pílula só em volta do ícone (G6). Painéis, folhas e diálogos ficam acima das barras e do botão flutuante.

## Critérios de aceite
- [x] **CA1.** Em 1280 px, em Resumo, Orçamento, Lançamentos, Ano, Ajustes e uma subtela de Ajustes (Cartões), o botão "+ Registrar", com nome acessível "Registrar lançamento", aparece no topo da barra lateral, com a largura dela, e abre o formulário. O cabeçalho de Lançamentos não tem mais "Registrar" (R1, R3).
- [x] **CA2.** Em 390 px, o botão flutuante aparece em Resumo, Orçamento, Lançamentos e Ano, mostra "+ Registrar", tem nome acessível "Registrar lançamento" e 48 px de altura, e não aparece em Ajustes, em Cartões nem em Entrar. O cabeçalho de Lançamentos não tem "Registrar" (R1, R2).
- [x] **CA3.** Em Orçamento de outubro de 2026, com hoje em 2 dez 2026, o formulário abre com data 01/10/2026. Em Resumo de dezembro de 2026, abre com 02/12/2026. Em Ano, abre com 02/12/2026 (R4).
- [x] **CA4.** A partir do Resumo, registrar R$ 12,34 (1234 centavos) em um item de despesa: o formulário fecha, aparece "Lançamento salvo." e o gasto do mês sobe 1234 centavos sem recarregar. O mesmo em Lançamentos mostra a linha nova (R3, R5).
- [x] **CA5.** A partir do Orçamento, um parcelado em 3 no cartão grava as três parcelas como pela tela de Lançamentos (mesma competência e centavos: R$ 100,00 = 3334 + 3333 + 3333) (R3).
- [x] **CA6.** Com falha simulada ao salvar, o formulário continua aberto com o erro e nada é gravado (R5).
- [x] **CA7.** Pelo teclado, Tab chega ao botão da lateral (1280 px) e ao flutuante (390 px) com o anel de foco visível; Enter abre o formulário; Esc fecha e o foco volta ao botão. Salvar também devolve o foco ao botão. Os dois medem pelo menos 48 × 48 px (R6).
- [x] **CA8.** Em 390 px, depois de excluir um lançamento, o aviso com Desfazer fica inteiro visível, sem sobrepor o botão flutuante (caixas sem interseção). Rolando Lançamentos até o fim com 20 lançamentos, o rodapé "Mostrando…" fica acima do botão (R7).
- [x] **CA9.** Em 360 px e 390 px, a barra de baixo não passa da largura da tela, mostra as cinco abas inteiras e a pílula fica só em volta do ícone da aba ativa. Com o formulário aberto, o botão flutuante e as barras ficam atrás do fundo escurecido (R8).
- [x] **CA10.** Sem sessão, `/app/resumo` leva a Entrar, sem botão flutuante e sem o da lateral. O formulário só oferece itens e cartões da própria conta; item ou cartão de outra conta no envio responde 404, como hoje (R3).
- [x] **CA11.** Capturas antes e depois em 1280 e 390 px, claro e escuro, de Resumo, Orçamento, Lançamentos e Ano, mostradas ao PM antes da junção; `comparar.mjs` lista só as telas da área logada como mudadas.

## Telas
- Artboards: barra lateral e de baixo nos `web-*` e `telas-app/` de cada área; botão flutuante em `telas-app/lancamentos.dc.html` e `lancamentos-vazio.dc.html`. O formulário segue `web-lanc-registrar` como hoje.
- Estados: carregando (o botão aparece já com a casca, e o formulário espera itens e cartões sem mostrar lista vazia falsa), erro ao carregar itens (mensagem no formulário com `role="alert"`), vazio (conta sem itens: "Para registrar, crie um item no Orçamento." e o botão "Ir para o Orçamento", PM, 2 dez) e sucesso (R5).
- Diferenças intencionais:
  - Nenhum artboard web tem o botão no topo da lateral (D-28 é nova). O desenho segue a R1 (PM, 2 dez); a aparência o PM aprova nas capturas.
  - O botão flutuante aparece também em Resumo, Orçamento e Ano, e o "+ Novo item" flutuante do artboard do Orçamento fica no cabeçalho (D-28).
  - O aviso com Desfazer fica mais alto no celular do que no artboard (R7), e Resumo, Orçamento, Lançamentos e Ano ganham 80 px de espaço no fim, a 390 px.
  - No escuro, o botão flutuante não tem sombra (o token de sombra do escuro é vazio); no claro, mede igual ao artboard (118 × 48, 16 px, peso 800).
  - A página marca `body[data-registrar="pronto"]` quando o botão já responde; os testes de navegador esperam por isso.

## Substituições
- 042: "sem botão flutuante em nenhuma largura" e "o criar fica no topo do conteúdo" passam a seguir R1 e R2.
- 045: o "Registrar" do cabeçalho de Lançamentos sai (R1). A data inicial passa a seguir R4. O "Registrar lançamento" do estado vazio continua.
- Artboards do app: os botões flutuantes por tela ("+ Novo item", "+ Nova categoria", "+ Adicionar cartão") dão lugar a R2.

## Fora de escopo
- A montagem de cada tela (Resumo, Orçamento, Ano, Ajustes, Entrada) fica nas partes seguintes do lote 6.
- Os botões de Cancelar e Salvar do formulário (GAP-046) e o botão flutuante do Android nativo e do RN (auditoria: `bottom: 92px`) também ficam de fora.
- Atalho de teclado para registrar.

## Perguntas abertas
Nenhuma. Respostas do PM (2 dez), já nas regras: P1 "+ Registrar" com nome "Registrar lançamento" (R2); P2 48 px (R2); P3 hoje no mês atual e em Ano, dia 1 em outro mês (R4); P4 o aviso sobe acima do botão (R7). Complemento: o "Registrar" do cabeçalho de Lançamentos sai também no celular (R1).

## Verificação
Preenchido pelo PM: data e resultado.
