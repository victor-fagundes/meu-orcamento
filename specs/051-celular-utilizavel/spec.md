# 051 · Celular utilizável (lote 1 da correção visual)

Status: draft · Criada: 2026-11-29 · Revisada após /conferir-spec: 2026-11-29 · Depende de: 042, 043, 044, 045, 047 · Origem: auditoria visual, lote 1 (`docs/auditoria-visual-2026-11/RELATORIO.md`: G2, G3, G6, G11, Resumo R16, Ajustes AJ1)

## Objetivo
No celular, hoje não dá para salvar nada: a barra inferior fica por cima dos botões. Esta spec faz o site funcionar abaixo de 720 px: formulários e diálogos acima da navegação, formulários como folha de baixo, o aviso de "Desfazer" visível, nenhuma página mais larga que a tela e Ajustes abrindo pelo menu.

## Regras de negócio
- **R1. Camadas.** Escala de camadas em token, de baixo para cima: conteúdo, navegação (barra inferior e lateral), menu de ações, fundo escurecido, painel/folha/diálogo, aviso, link "pular para o conteúdo" quando focado. Nada de camada escrita solta no CSS.
- **R2. Folha de baixo.** Abaixo de 720 px, o `FormularioContainer` abre como folha de baixo por padrão:
  - topo de 28 px e puxador cinza, só visual (não arrasta);
  - altura até 90% da janela, com rolagem interna;
  - rodapé com Salvar e Cancelar sempre visível, inclusive com o teclado do celular aberto;
  - erro de campo e falha ao salvar aparecem com a folha aberta.
  A partir de 720 px, abre como painel lateral sobreposto de 460 px.
- **R3. Onde vale.**
  - Orçamento: plano do item (que passa a abrir sobreposto também no computador, sem ficar encaixado na página) e Novo item.
  - Lançamentos: Registrar, Editar e Corrigir parcelamento. A pergunta do parcelamento aparece dentro da folha ou do painel, com os textos e opções da 045.
  - Ajustes: Nova categoria, Renomear, Adicionar cartão e Editar cartão.
  Confirmações continuam como diálogo.
- **R4. Aviso.** Fixo e visível sem rolar: acima da barra inferior no celular, no canto inferior esquerdo no computador (`web-lanc-lista`). Com Desfazer ("Lançamento excluído." ou "4 lançamentos excluídos.") dura 10 s; "Lançamento salvo." dura 5 s (045).
- **R5. Largura.** Em 360 e 390 px, nenhuma página da área logada fica mais larga que a tela. A barra inferior mostra as 5 abas com o rótulo inteiro e a pílula da aba ativa só em volta do ícone. Em Lançamentos, a tabela rola dentro da própria área, sem alargar a página.
- **R6. Ajustes pelo menu.** Abaixo de 960 px, Ajustes abre o menu. O menu e cada página têm endereço próprio, então voltar do navegador e recarregar funcionam. A partir de 960 px, o menu e a página ficam lado a lado (D-13). O Simulador sai do menu (D-12); o endereço antigo leva ao menu. A aba Ajustes continua marcada nas subpáginas.
- **R7. Foco e movimento.** Ao abrir, o foco vai para o primeiro campo e fica na folha ou no diálogo. Esc ou Cancelar fecham e devolvem o foco a quem abriu. Ao salvar, o foco segue a 045 e a 047. Com menos movimento, nada anima.
- **R8. Resumo.** Os painéis Alertas e Semana ficam acima da barra (R1). A folha de Alertas no celular fica para o lote 6.
- **R9. Tokens.** `--entrada-largura` entra no gerador de tokens, e o teste de sincronia passa também com quebras de linha do Windows.
- **R10. Tema escuro.** Tudo desta spec funciona no escuro. A aparência do escuro é validada depois (D-13).

## Critérios de aceite
Testes Playwright no projeto (`e2e/`), em 390 e 719 px, salvo onde dito.
- **CA1.** Em cada formulário da R3, preencher e Salvar grava. Exemplo: registrar R$ 186,40 grava 18640 centavos. Cancelar não grava (R2, R3).
- **CA2.** Sair da conta, Desativar cartão, Arquivar item, Excluir lançamento e os painéis Alertas e Semana ficam acima da barra e recebem clique. Em 1280 px, o fundo escurecido cobre a lateral (R1, R8).
- **CA3.** Abaixo de 720 px, a folha tem topo de 28 px, puxador e altura de no máximo 90% da janela. Parcelado em 12 vezes: o conteúdo rola dentro e Salvar continua visível. Com a janela em 390×500 (teclado aberto), Salvar continua alcançável. Erro de campo e falha ao salvar aparecem na folha (R2).
- **CA4.** Em 720 e 1280 px, os formulários da R3 abrem como painel sobreposto de 460 px. O plano não cai abaixo da lista (R2, R3).
- **CA5.** Corrigir parcelamento mostra a pergunta dentro da folha ou do painel, com as opções da 045 (R3).
- **CA6.** Excluir um lançamento mostra "Lançamento excluído." com Desfazer sem rolar, em 390 e 1280 px (no canto inferior esquerdo em 1280). Desfazer funciona antes de 10 s, e o aviso some aos 10 s. "Lançamento salvo." some aos 5 s (R4).
- **CA7.** Em 360 e 390 px, em todas as áreas logadas, a largura do documento é igual à da tela. As 5 palavras da barra aparecem inteiras, com a pílula só no ícone. A tabela de Lançamentos rola dentro da área (R5).
- **CA8.** Ajustes mostra só o menu em 719, 720 e 959 px, e o menu ao lado da página em 960 px. Abrir Conta e voltar pelo navegador mostra o menu; recarregar em Conta continua em Conta. O Simulador não está no menu, e o endereço antigo leva ao menu (R6).
- **CA9.** Pelo teclado: abrir leva o foco ao primeiro campo; Tab não sai da folha; Esc fecha e devolve o foco; salvar segue a 045 e a 047. Com menos movimento, a transição tem duração zero (R7).
- **CA10.** O teste de sincronia dos tokens passa, inclusive no Windows. Nenhuma cor, medida ou camada fora dos tokens (R1, R9).
- **CA11.** CA1, CA2 e CA6 passam também no tema escuro (R10).

## Telas
- A folha não tem artboard desenhado. Vale a decisão da identidade: topo de 28 px e puxador cinza.
- Referências: app `ajustes.dc.html` e `lancamentos.dc.html` (valem para 390 px, D-13); web `web-lanc-registrar`, `web-ajustes-cartoes` e `web-lanc-lista`.
- Diferenças intencionais: nenhuma.

## Substitui
- 044 e 045: "largura do conteúdo" abaixo de 720 px vira folha de baixo.
- 045: Corrigir parcelamento como diálogo vira pergunta dentro do painel.
- 047: Ajustes abrindo em Categorias no celular, e o Simulador no menu.

## Fora de escopo
- As três regras soltas do `base.css` (G1, lote 2). O plano deixa de depender delas porque passa a abrir sobreposto.
- Folha de Alertas no celular e lista de cartões em Lançamentos (lote 6).
- Aparência do tema escuro.

## Perguntas abertas
Nenhuma.

## Verificação
Os testes Playwright ficam no projeto. As capturas lado a lado, artboard e site, de cada critério em 390 e 1280 px vão para `auditoria-visual/lote-1/` (fora do git), com a lista dos caminhos. O PM confere e testa no próprio celular antes de marcar `verified`.
Preenchido pelo PM: data e resultado.
