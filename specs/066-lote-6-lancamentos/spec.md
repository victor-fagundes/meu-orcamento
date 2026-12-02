# 066 · Lote 6, parte 1: Lançamentos no celular e no computador

Status: verified · Verified: PM, 2 dez (produção) · Implemented: 2 dez · Ready: PM, 2 dez · Conferida em 2 dez · Criada: 2026-12-02 · Depende de: 045 (implemented), 053, 063, 064, 065 (verified)

## Objetivo
A lista de Lançamentos fica como o artboard: no computador, uma tabela com hierarquia (só a descrição em negrito, valor junto de "Editar"); no celular, um cartão por lançamento em vez da tabela espremida. A pessoa lê o mês de relance e abre a edição com um toque.

Origem: GAP-054 e a comparação por coluna no backlog ("Lançamentos no lote 6"). Preferências do PM em 2 dez.

## Regras de negócio
- R1. A descrição na lista é só o nome do lançamento. Parcela vira marca pequena "k/N" (ex.: "1/3"); leitor de tela lê "parcela 1 de 3". Sem parcela, sem marca.
- R2. A fatura ("Fatura 06/2026") e o texto longo da parcela ("Parcela 1 de 3 · restam 2") saem da lista e aparecem só ao abrir o lançamento, no painel de edição, como texto de leitura. A regra de quando há fatura não muda (045: cartão com dia de fechamento).
- R3. "Editar" volta em cada linha (computador) e em cada cartão (celular). A linha ou o cartão inteiro continua abrindo a edição ao clique ou toque, mas só "Editar" recebe o foco do teclado: uma parada de Tab por lançamento, com nome "Editar <descrição>".
- R4. Abaixo da lista, sempre que houver lançamento visível, rodapé "Mostrando X de Y lançamentos do mês.", onde Y é o total do mês e X o que a busca e os filtros deixam ver (sem filtro, X = Y).
- R5. Os filtros de item e pagamento seguem a D-12 (2 dez): abrem a lista de opções no menu do DS a partir de 720 px e, abaixo disso, numa folha que sobe de baixo, como o formulário (051), nunca em menu suspenso. A folha de opções nasce aqui como peça reutilizável do DS, para as outras telas do lote 6.

## Critérios de aceite
- [x] **CA1.** Em 1280 px, a tabela segue o artboard `web-lanc-lista` coluna a coluna (tabela do backlog): grade 100 px · 1,4fr · 1,2fr · 1fr · 130 px; cabeçalho 12 px, peso 700, cinza, fundo de campo, respiro 12 × 16; células 14 px, peso 400, cor de texto, exceto a descrição (peso 700); valor à direita seguido de "Editar" (14 px, peso 700, cor de ação); linha com respiro 12 × 16 e divisória de 1 px. Os valores saem de tokens do DS, sem hex nem px soltos na tela.
- [x] **CA2.** Em 390 px não há tabela nem rolagem lateral. Cada lançamento é um cartão do artboard `telas-app/lancamentos`: 1ª linha com a descrição (16 px, peso 700) à esquerda e valor (16 px) e "Editar" (12 px, peso 700, ação) à direita; 2ª linha "12/11/2026 · Mercado · Débito" (12 px, cinza), com a marca "1/3" no fim quando houver parcela; respiro 16 px e divisória de 1 px. Descrição longa quebra sem empurrar o valor para fora (R1).
- [x] **CA3.** No computador, a marca "1/3" fica ao lado da descrição, menor e sem negrito. Nas duas larguras, uma compra de 3 parcelas mostra "Geladeira" e "1/3", e nenhum texto "Fatura" ou "restam" na lista (R1, R2).
- [x] **CA4.** Ao abrir essa compra, o painel de edição mostra, em texto cinza logo abaixo do título "Editar lançamento", "Parcela 1 de 3 · restam 2" e "Fatura 06/2026" (cartão com fechamento) ou só a parcela (cartão sem fechamento). Sem campo novo. Débito, Pix e dinheiro não mostram fatura (R2).
- [x] **CA5.** Clicar no meio da linha, tocar no cartão ou ativar "Editar" pelo teclado abrem o mesmo painel; ao fechar, o foco volta ao "Editar" daquele lançamento. Um teste conta uma parada de Tab por lançamento e lê o nome "Editar Geladeira". Alvo de "Editar" e do cartão com pelo menos 48 px (R3, 065).
- [x] **CA6.** Com 14 lançamentos e a busca deixando 12, o rodapé diz "Mostrando 12 de 14 lançamentos do mês." (12 px, cinza). Sem filtro, "Mostrando 14 de 14…". Com busca vazia de resultado, vale o estado do `web-lanc-busca-vazia` e não há rodapé (R4).
- [x] **CA7.** Filtros como no artboard: busca, "Todos os itens ›" e "Todos os pagamentos ›" em botões com fundo de campo, sem rótulo visível em cima. Em 1280 px o botão abre o menu do DS; em 390 px abre a folha de baixo, com título ("Item" ou "Pagamento"), uma opção por linha de 48 px, a escolhida marcada, e fecha por Fechar, Escape ou toque fora, devolvendo o foco ao botão (R5). Escolhida uma opção, o botão mostra o nome dela ("Mercado ›") e tem nome acessível "Item: Mercado". O endereço (`?item=`, `?pagamento=`, `?q=`) e o resultado dos filtros não mudam. Em 390 px, os filtros ficam abaixo das setas do mês e acima da lista: busca na largura toda; embaixo, os dois botões lado a lado, meia largura cada, com o nome cortado por "…" quando não couber e nome acessível inteiro; nada passa da largura. Um teste do DS abre a folha de opções fora de Lançamentos (peça reutilizável, R5).
- [x] **CA8.** Estados vazio do mês, busca sem resultado, carregando e erro continuam como hoje, no novo layout das duas larguras.
- [x] **CA9.** Relatório de tipografia antes da junção: tabela com peso, tamanho e cor de cada coluna (e de cada linha do cartão), artboard × site, medidos no navegador em 1280 e 390 px, claro e escuro. Diferença só se estiver na lista abaixo.
- [x] **CA10.** Capturas antes e depois de Lançamentos, lado a lado com o artboard, em 1280 e 390 px, claro e escuro, mostradas ao PM antes da junção. As outras telas não mudam (`comparar.mjs`).

## Telas
- Artboards: `docs/identidade-visual/telas-web/web-lanc-lista.dc.html` (computador), `telas-app/lancamentos.dc.html` (celular), `web-lanc-busca-vazia`, `web-lanc-vazio`.
- Estados: vazio, busca vazia, carregando, erro, lista.
- Diferenças intencionais:
  - marca de parcela "k/N" (os artboards não têm parcela na lista);
  - no celular, busca e filtros aparecem: nenhum artboard de `telas-app/` os desenha (conferido em 2 dez). Base: o visual dos botões vem do `web-lanc-lista`; o lugar, do `telas-app/lancamentos` (entre o mês e a lista); a folha, do formulário da 051 (CA7);
  - folha de opções abaixo de 720 px: não há artboard; segue a folha do formulário (fundo, raio, animação). O `Painel` do DS hoje abre pela lateral abaixo de 720 px; se a folha é peça nova ou variante dele, decide o plano;
  - setas de mês e botão Registrar como hoje (053; botão flutuante é da spec de navegação comum, D-28);
  - alturas de 48 px nos alvos (065), onde o artboard usa 44.
  - implementação: `FolhaOpcoes` e menu de escolha única (`FiltroLista`) novos, pois o `MenuAcoes` não marca a escolhida; escolhida com fundo de seleção, sem ícone; coluna de valor cresce se "Editar" não cabe (no artboard quebra); 12 px entre colunas.

## Substituições
Na 063 (R12, CA12), só na tabela de Lançamentos: cabeçalho de 12 px (`--type-caption-size`) em vez de 14 px, como o artboard (PM, 2 dez). Não vale para todas as tabelas: o Ano também desenha 12 px, mas Itens arquivados desenha 14 px; o Ano decide na sua parte do lote 6.
D-12 (PM, 2 dez): filtros de lista deixam o controle do navegador e passam a botões com menu ou folha (R5); campos de formulário não mudam. Esta é a primeira tela a aplicar.
Na 045: o selo "Fatura MM/AAAA" e "Parcela k de N · restam R" na linha da lista passam ao painel de edição; na lista fica a marca "k/N" (R1, R2). Os testes de navegador que leem esses textos na linha (lancamentos, lancamentos-editar, parcela-n, importar-fatura) passam a lê-los no painel.

## Fora de escopo
- Navegação comum, botão flutuante de registrar (GAP-053, D-28).
- Painel de registrar e editar além da linha de fatura e parcela.
- Outras telas do lote 6; app Expo e Android antigo.

## Perguntas abertas
Respondidas pelo PM em 2 dez:
- P1. Fatura e parcela em texto cinza abaixo do título do painel, sem campo novo (CA4).
- P2. Rodapé sempre, também sem filtro: "Mostrando 14 de 14…" (R4).
- P3. Menu do DS a partir de 720 px; folha de baixo abaixo de 720 px, pela D-12 atualizada, em todas as telas (R5).
- P4. Filtros no celular abaixo do mês: busca inteira e os dois botões lado a lado (CA7).

## Verificação
Preenchido pelo PM: data e resultado.
