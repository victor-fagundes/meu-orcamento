# 051 · Celular utilizável (lote 1 da correção visual)

Status: verified (PM, 2026-11-30, testada pelo PM no celular, em produção, roteiro de 6 passos) · Ready: PM, 2026-11-29 · Criada: 2026-11-29 · Revisada após 2ª conferência: 2026-11-29 · Depende de: 042, 043, 044, 045, 047, 048 · Origem: auditoria visual, lote 1 (G2, G3, G6, G11, Resumo R16, Ajustes AJ1)

## Objetivo
No celular, hoje não dá para salvar nada: a barra inferior cobre os botões. Esta spec faz o site funcionar abaixo de 720 px: formulários e diálogos acima da navegação, formulários como folha de baixo, aviso de "Desfazer" visível, nenhuma página mais larga que a tela e Ajustes pelo menu.

## Regras de negócio
- **R1. Camadas.** Escala em token, de baixo para cima: conteúdo, navegação, menu de ações, aviso, fundo escurecido, painel ou folha, diálogo, link "pular para o conteúdo" quando focado. Com formulário ou diálogo aberto, o aviso fica abaixo do fundo, e o prazo dele continua correndo. Diálogo aberto a partir de um formulário ("Excluir lançamento?" sobre Editar) fica acima dele.
- **R2. Folha de baixo.** Abaixo de 720 px, o `FormularioContainer` abre como folha por padrão:
  - topo de 28 px e puxador cinza, só visual;
  - altura até 90% da janela, com rolagem interna;
  - rodapé sempre visível, inclusive com o teclado aberto, com botões de largura total (D-14);
  - erro de campo e falha ao salvar aparecem com a folha aberta.
  A partir de 720 px, abre como painel lateral sobreposto de 460 px, com os botões do rodapé à direita.
- **R3. Onde vale.**
  - Orçamento: plano do item, que passa a abrir sobreposto também no computador, e Novo item.
  - Lançamentos: Registrar, Editar e Corrigir parcelamento.
  - Ajustes: Nova categoria, Renomear, Adicionar e Editar cartão. Nova categoria fica só em Ajustes (D-12).
  Corrigir parcelamento: a pergunta aparece dentro da folha ou do painel, com os textos e opções da 045, sem opção marcada e com Salvar bloqueado até escolher. Cancelar ou Esc volta ao formulário preenchido, sem gravar. Falha ao salvar mantém a pergunta aberta. Confirmações continuam como diálogo.
- **R4. Aviso.** Fixo e visível sem rolar. No computador, a 24 px da borda esquerda e da base da janela (`web-lanc-lista`). No celular, 16 px acima da barra. Com Desfazer ("Lançamento excluído." ou "4 lançamentos excluídos.") dura 10 s; "Lançamento salvo." dura 5 s e não substitui um Desfazer visível (045).
- **R5. Largura.** Em 360 e 390 px, nenhuma página da área logada fica mais larga que a tela. A barra inferior continua com 76 px (042), mostra as 5 abas com o rótulo inteiro e a pílula só em volta do ícone. Em Lançamentos, a tabela rola dentro da própria área.
- **R6. Ajustes.**
  - Abaixo de 960 px, `/app/ajustes` mostra o menu. Cada página tem endereço próprio e um Voltar que leva ao menu.
  - A partir de 960 px, `/app/ajustes` mostra o menu e Categorias lado a lado (D-13, 047).
  - O Simulador sai do menu (D-12); o endereço antigo leva ao menu. A aba Ajustes continua marcada nas subpáginas.
- **R7. Foco, fechar e movimento.**
  - Ao abrir, o foco vai para o primeiro campo (no plano, como na 044) e fica no formulário ou no diálogo.
  - Cancelar, toque fora, voltar do navegador e Esc fecham sem gravar e devolvem o foco a quem abriu. Com diálogo sobre formulário, fecha só o de cima, e o foco volta a "Excluir lançamento".
  - Ao salvar, o foco segue a 045 e a 047.
  - Com menos movimento, nada anima.
- **R8. Resumo.** Os painéis Alertas e Semana ficam acima da barra. A folha de Alertas no celular fica para o lote 6.
- **R9. Tokens.** `--entrada-largura` (048) entra no gerador, e o teste de sincronia passa também com quebras de linha do Windows. O que esta spec criar ou mudar usa só tokens.
- **R10. Tema escuro.** Os critérios CA1, CA2, CA3, CA5, CA6 e CA8 passam também no escuro. A aparência do escuro é validada depois (D-13).

## Critérios de aceite
Testes Playwright no projeto (`e2e/`), em 390 e 719 px, salvo onde dito. Conta com lançamentos, parcelados e nomes de 40 caracteres.
- **CA1.** Em cada formulário da R3, Salvar grava (registrar R$ 186,40 grava 18640 centavos) e Cancelar não grava (R2, R3).
- **CA2.** Sair da conta, Desativar cartão, Arquivar item, Excluir lançamento e os painéis Alertas e Semana ficam acima da barra e recebem clique. Em 1280 px, o fundo cobre a lateral. "Excluir lançamento?" aparece sobre Editar (R1, R8).
- **CA3.** Abaixo de 720 px, a folha tem topo de 28 px, puxador, altura até 90% e botões de largura total. Parcelado em 12 vezes: o conteúdo rola dentro e Salvar fica visível. Em 390×500 (teclado aberto), Salvar continua alcançável. Erro de campo e falha ao salvar aparecem na folha (R2).
- **CA4.** Em 720 e 1280 px, os formulários da R3 abrem como painel de 460 px com botões à direita. O plano não cai abaixo da lista (R2, R3).
- **CA5.** Corrigir parcelamento: a pergunta aparece no formulário, sem opção marcada e com Salvar bloqueado. Cancelar volta ao formulário preenchido. Falha forçada mantém a pergunta (R3).
- **CA6.** Excluir mostra "Lançamento excluído." com Desfazer sem rolar, a 24 px da esquerda e da base em 1280 e 16 px acima da barra em 390. Desfazer funciona antes de 10 s e o aviso some aos 10 s. Excluir e salvar outro lançamento em menos de 10 s: Desfazer continua até o fim. "Lançamento salvo." some aos 5 s. Abrir Registrar com o aviso na tela: Salvar e Cancelar ficam acima dele (R1, R4).
- **CA7.** Em 360 e 390 px, em Resumo, Orçamento, Lançamentos, Ano, Ajustes e cada subpágina, a largura do documento é igual à da tela. A barra tem 76 px, as 5 palavras inteiras e a pílula só no ícone. A tabela de Lançamentos rola dentro da área (R5).
- **CA8.** Em 719, 720 e 959 px, `/app/ajustes` mostra só o menu; em 960 px, o menu e Categorias. Abaixo de 960 px: abrir Conta, tocar em Voltar mostra o menu; voltar pelo navegador também; recarregar em Conta continua em Conta. O Simulador não está no menu, e o endereço antigo leva ao menu (R6).
- **CA9.** Em 390 px, Cancelar, toque fora, voltar do navegador e Esc fecham sem gravar e devolvem o foco. Abrir leva o foco ao primeiro campo, e Tab não sai do formulário. Esc com "Excluir lançamento?" aberto fecha só o diálogo. Com menos movimento, a transição tem duração zero (R7).
- **CA10.** O teste de sincronia do pacote do design system (`npm test` em `packages/design-system`) passa, inclusive no Windows. Camadas e o que a spec mudou não têm valor fora dos tokens (R1, R9).
- **CA11.** Os critérios da R10 passam no tema escuro.

## Telas
- A folha não tem artboard desenhado: vale a decisão da identidade (topo de 28 px, puxador cinza).
- Referências: app `ajustes.dc.html` e `lancamentos.dc.html` (390 px, D-13); web `web-lanc-registrar`, `web-ajustes-cartoes`, `web-lanc-lista`.
- Diferenças intencionais: sem botão flutuante (042); tabela em Lançamentos e Alertas sem folha no celular (lote 6); Simulador fora do menu (D-12); Nova categoria só em Ajustes (D-12).

## Substitui
- 044 e 045: "largura do conteúdo" abaixo de 720 px vira folha.
- 044: Nova categoria no topo do Orçamento.
- 045: Corrigir parcelamento como diálogo.
- 047: Ajustes abrindo em Categorias no celular; Simulador no menu.

## Fora de escopo
As regras soltas do `base.css` (G1, lote 2), folha de Alertas e lista de cartões em Lançamentos (lote 6), aparência do escuro.

## Perguntas abertas
Nenhuma.

## Verificação
Testes Playwright no projeto. Capturas lado a lado, artboard e site, em 390 e 1280 px, vão para `auditoria-visual/lote-1/` (fora do git). O PM confere e testa no próprio celular antes de `verified`. A regra de tela (`packages/design-system/CLAUDE.md`) já prevê folha abaixo de 720 px.
CA1 a CA11 passam nos testes (30/11/2026). Capturas aprovadas pelo PM (30/11/2026).
Verified (PM, 30/11/2026): testada pelo PM no celular, em produção, roteiro de 6 passos.
