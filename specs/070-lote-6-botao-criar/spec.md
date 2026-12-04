# 070 · Lote 6, parte 5: um só botão de criar por tela

Status: implemented · Criada: 2026-12-04 · Depende de: 067, 066, 044, 047

## Objetivo
Cada tela tem um único botão de criar, sempre no mesmo lugar: o botão da lateral (720 px ou mais) e o flutuante (abaixo de 720 px). Onde a tela tem ação própria, o botão vira "+ Novo" e abre um menu curto. O formulário já abre preenchido pelo contexto da tela.

Origem: D-31 e GAP-057 (PM, 3 dez); respostas às perguntas do GAP-057 (PM, 4 dez).

## Regras de negócio
- R1. **"+ Registrar"** em Resumo, Lançamentos, Ano, Ajustes (página principal e subtelas sem ação própria) e na aba Arquivados de Categorias: abre direto o formulário "Registrar lançamento". O leitor de tela lê "Registrar lançamento".
- R2. **"+ Novo"** em Orçamento, Cartões e Categorias (aba Categorias): abre um menu com "Lançamento" em primeiro e a ação da tela em segundo, acompanhando o tipo marcado: Orçamento "Item em {Tipo}" (ex.: "Item em Variáveis"); Categorias "Categoria em {Tipo}" (sem tipo marcado, "Categoria", que abre o formulário com Tipo em branco, como hoje); Cartões "Cartão" (PM, 4 dez). O leitor de tela lê "Novo, abre opções". Cada opção abre o formulário de hoje dessa ação (044, 047), com as mesmas regras e textos.
- R3. **Onde aparece o menu:** a partir de 720 px, o Menu de ações do DS, preso ao botão da lateral; abaixo de 720 px, a Folha de opções do DS (066), com o título "Novo". Esc, toque fora e voltar do navegador fecham só o menu ou a folha, sem abrir nada; o foco volta ao botão.
- R4. **Saem os botões próprios de criar** do cabeçalho e do conteúdo: "Novo item em {Tipo}" (Orçamento), "+ Nova categoria" (Categorias) e "Adicionar cartão" (Cartões), em todas as larguras.
- R5. **Estados vazios mantêm o seu botão** (PM, 4 dez): Orçamento vazio (044 FR-025, `web-orc-vazio`, `orcamento-vazio`), Lançamentos vazio (045) e "Nenhum cartão ativo." (047), que ganha o botão "Adicionar cartão" no vazio (PM, 4 dez; sem artboard, segue o botão dos outros vazios). O botão do vazio faz o mesmo que a opção correspondente do menu.
- R6. **Botão flutuante no celular** passa a aparecer também em Cartões e Categorias (R2); continua fora da página principal de Ajustes, das demais subtelas de Ajustes e da Entrada (067 R2).
- R7. **Preenchimento pelo contexto:** a data segue a 067 R4 (mês da tela). Em Lançamentos, com filtro de item ativo, o item vem marcado; com filtro de pagamento ativo, o pagamento vem marcado (Débito, Pix ou Dinheiro). Com filtro "Crédito", que junta todos os cartões: com um só cartão ativo, ele vem marcado; com mais de um, o pagamento vem em Crédito com o cartão em branco para a pessoa escolher (PM, 4 dez). Item arquivado no filtro não vem marcado, porque o formulário só oferece itens ativos. A busca por texto não preenche nada. Tudo continua editável antes de salvar.
- R8. Foco, aviso com Desfazer e espaço no fim do conteúdo seguem a 067 (R6, R7): ao fechar o formulário aberto pelo menu, o foco volta ao "+ Novo".

## Critérios de aceite
- [x] **CA1.** Em 1280 px, em Resumo, Lançamentos, Ano, Ajustes e na aba Arquivados de Categorias, o botão da lateral mostra "+ Registrar", tem nome acessível "Registrar lançamento" e abre o formulário direto (R1).
- [x] **CA2.** Em 1280 px, em Orçamento com Variáveis marcado, o botão da lateral mostra "+ Novo", tem nome acessível "Novo, abre opções"; ao clicar, abre o Menu do DS com "Lançamento" e "Item em Variáveis", nessa ordem. Trocar para Fixas muda para "Item em Fixas" (R2, R3).
- [x] **CA3.** Em 1280 px, em Cartões, o menu tem "Lançamento" e "Cartão"; em Categorias com Anuais marcado, "Lançamento" e "Categoria em Anuais". Cada opção abre o formulário certo (R2).
- [x] **CA4.** Em 390 px, em Orçamento, Cartões e Categorias, o botão flutuante mostra "+ Novo" e abre a Folha de opções do DS com título "Novo" e as mesmas opções do CA2 e CA3. Em Ajustes (página principal) e em Conta não há botão flutuante (R3, R6).
- [x] **CA5.** Em 1280 e 390 px, com o menu ou a folha aberta, Esc, toque fora e voltar do navegador fecham sem abrir formulário e devolvem o foco ao "+ Novo". Pelo teclado, Enter abre o menu, as setas percorrem as opções e Enter escolhe (R3, R8).
- [x] **CA6.** Em 1280 e 390 px, com dados, Orçamento não tem "Novo item em…", Categorias não tem "+ Nova categoria" e Cartões não tem "Adicionar cartão" no cabeçalho nem no conteúdo (R4).
- [x] **CA7.** Orçamento sem itens, Lançamentos sem lançamentos e Cartões sem cartão ativo mostram o botão do estado vazio, que abre o mesmo formulário da opção do menu (R5).
- [x] **CA8.** Em Lançamentos de outubro de 2026 (mês que não é o atual), com filtro de item "Mercado" e pagamento "Pix", "+ Registrar" abre o formulário com data 01/10/2026, item "Mercado" e pagamento "Pix". Salvar sem mudar grava assim (R7).
- [x] **CA9.** Em Lançamentos com filtro de item arquivado, o formulário abre sem item marcado; com busca "uber" e sem filtro, abre sem item e sem pagamento marcados (R7).
- [x] **CA10.** Ao salvar ou cancelar um formulário aberto pelo menu, o foco volta ao "+ Novo"; em 390 px, o aviso "Lançamento salvo." fica inteiro acima do botão flutuante (R8).
- [x] **CA11.** Sem sessão, `/app/orcamento` leva a Entrar, sem "+ Novo". O menu só cria na própria conta; item, categoria ou cartão de outra conta no envio responde 404, como hoje.
- [ ] **CA12.** Capturas lado a lado (antes e depois) em 1280 e 390 px, claro, de Orçamento, Lançamentos, Cartões e Categorias, incluindo o menu aberto (1280) e a folha aberta (390), mostradas ao PM antes da junção.

## Telas
- Artboards: os de cada tela (`web-orc-dados`, `web-lanc-lista`, Cartões e Categorias em `telas-web/` e `telas-app/`); menu pelo Menu de ações do DS; folha pela Folha de opções do DS (066).
- Estados: vazio (R5), menu aberto, folha aberta, formulário aberto.
- Diferenças intencionais em relação aos artboards (D-31, decisão do PM):
  - Orçamento, Cartões e Categorias perdem o botão de criar do cabeçalho, do conteúdo e o flutuante próprio do app ("+ Novo item", "+ Nova categoria", "+ Adicionar cartão"); no lugar, o "+ Novo" da lateral ou o flutuante comum.
  - Nenhum artboard mostra o menu nem a folha do "+ Novo".

## Substitui
- **044:** "Nova categoria" e "Novo item" no topo do conteúdo (história 2 e cenário 1); o "Novo item em {Tipo}" do cabeçalho passa ao menu (R2, R4). O FR-025 (botão do vazio) continua.
- **047:** "+ Nova categoria" no conteúdo (história de Categorias, FR-007 na parte do botão) e "Adicionar cartão" no conteúdo; "Adicionar cartão continua disponível" com a lista vazia passa a ser o botão do vazio (R5). Formulários, regras e textos não mudam.
- **067:** em R2, "o 'Novo item' do Orçamento continua no cabeçalho" e a falta do botão flutuante em Cartões e Categorias; em R1 e R3, o botão da lateral ser sempre "+ Registrar" e abrir sempre o formulário. O CA2 da 067 (sem flutuante em Cartões) passa a seguir o CA4 desta.
- **D-28:** "No Orçamento, 'Novo item' fica no cabeçalho" (já registrado na D-31).

## Fora de escopo
- Resumo (parte 6, D-33), demais mudanças de Orçamento, Ano e Ajustes (partes seguintes do lote 6).
- Formulários de item, categoria, cartão e lançamento: campos e textos não mudam.
- Android nativo e RN.

## Perguntas abertas
Nenhuma. P1 (filtro Crédito), P2 ("Cartão") e P3 (Categoria sem tipo) respondidas pelo PM em 4 dez, com as recomendações, em R7 e R2.

## Plano (curto, modo econômico)
**Para o PM:** o botão da lateral e o flutuante passam a saber o que cada tela cria. Onde há mais de uma coisa a criar, ele abre uma lista curta. Sem mudança no banco.

**Arquivos:** DS `base/contratos.ts`, `web/navegacao-principal.tsx`, `web/shell-app.tsx` (a ação ganha `opcoes`: com elas vira "+ Novo", abre lista a partir de 720 px ou `FolhaOpcoes` abaixo); `web/menu-acoes.tsx` (lista com setas, Home e End, reaproveitada). `src/components/casca-app.tsx` (a tela registra a sua ação; flutuante também em Cartões e Categorias); `registrar-lancamento.tsx` (`abrir` aceita item, pagamento e cartão); `src/domain/preenchimento-registro.ts` (novo, R7); `lancamentos-tela.tsx`, `orcamento-tela.tsx`, `categorias-tela.tsx`, `cartoes-tela.tsx` (saem os botões próprios; vazio de Cartões ganha botão).

**Testes antes:** unidade de `preenchimento-registro` (item ativo, arquivado, Pix, Crédito com 1 e com 2 cartões, só busca: CA8, CA9); `e2e/botao-criar-070.spec.ts` com CA1 a CA11.

**Tarefas (T1–T6 feitas em 4 dez; CA12 espera o PM):** T1 regra R7 com testes · T2 DS: ação com opções, lista com setas, folha (R2, R3; CA2–CA5) · T3 casca e telas, saem os botões, vazio de Cartões (R1, R4–R6; CA1, CA6, CA7) · T4 preenchimento em Lançamentos (R7; CA8, CA9) · T5 foco e aviso (R8; CA10, CA11) · T6 testes antigos e capturas (CA12).

**Riscos:** testes que clicam nos botões que saem (`ajustes`, `celular`, `orcamento`, `parcela-n`) e CA1/CA2 da 067 (`navegacao-067`); flutuante em Cartões e Categorias pode cobrir o fim da lista (067 R7).

**Depende do PM:** só a aprovação das capturas (CA12).

**Na implementação (4 dez):** testes em `e2e/botao-criar-070.spec.ts` (CA1–CA11) e `preenchimento-registro.test.ts`. A página principal de Ajustes mostra Categorias ao lado a partir de 960 px e fica com "+ Registrar" (R1). Categoria sem tipo marcado abre o formulário em Receitas, como já era (não em branco). Frase nova do vazio de Cartões: "Adicione um cartão para lançar compras no crédito." Nas telas com ação própria, o botão já abre como "+ Novo", sem piscar "+ Registrar".

## Verificação
Preenchido pelo PM: data e resultado.
