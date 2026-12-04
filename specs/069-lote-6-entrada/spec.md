# 069 · Lote 6, parte 4: Entrada (Entrar, Criar conta, Esqueci a senha, Sessão expirada)

Status: verified · Verified: PM, 3 dez · Implementada: 3 dez (PR 33) · Ready: PM, 3 dez · Conferida em 3 dez, 1 ajuste (R6: só a marca fica parada); 5 pontos para o plano (aceitos pelo PM) · Criada: 2026-12-03 · Perguntas respondidas pelo PM: 3 dez · Depende de: 048 (implemented), 064, 065, 068 (verified)

## Objetivo
As telas de antes de entrar ficam como nos artboards: no computador, painel da marca com fundo próprio e formulário centrado na coluna da direita; no celular, conteúdo no topo, como no app.

Origem: auditoria visual, seção 3.1 (EN1 a EN10, EV1, CC2, CC3, ES2, ER2, ER3, SE2), e medida do PM em produção (3 dez): em 1920 px o formulário encosta na borda direita (40 px) e a marca ocupa 1392 px sem fundo. A variável de largura existe e vale 400 px (`entradaLargura`); os cerca de 500 px vistos vêm da escala de 125% do Windows.

## Regras de negócio
- R1. **Duas colunas a partir de 960 px** (D-13; hoje entram em 720, EN8): à esquerda, painel da marca com fundo `field` e a largura do artboard (560 px), ocupando a altura toda; à direita, o formulário com `--entrada-largura` (400 px), centrado na horizontal e na vertical no espaço que sobra à direita, em qualquer largura; o painel continua com 560 px também acima de 1280 px (PM, 3 dez) (EN1, EN2).
- R2. **Marca no painel:** símbolo de 40 px ao lado de "Meu Orçamento", na mesma linha; abaixo, a frase "O que ainda cabe neste mês." no tamanho e espaçamento do artboard (44/48, −0,03em; token novo) e o apoio "Entre para ver o que ainda cabe no mês." (EN3, EN4).
- R3. **Abaixo de 960 px:** coluna única, conteúdo a partir do topo (não centrado na altura), margem lateral de 24 px e formulário com até 400 px, centrado na horizontal.
  - Entrar e Sessão expirada: símbolo de 72 px, "Meu Orçamento" em 26 px e a frase pequena, como `telas-app/entrar`; o título "Entrar" fica só para o leitor de tela (EN7).
  - Criar conta e Esqueci a senha: barra superior com "‹" (volta para Entrar) e o título da tela, sem o bloco da marca, como `telas-app/criar-conta` e `esqueci-senha` (CC3, ES2).
- R4. **Links perto do que acompanham:** "Esqueci a senha" logo abaixo da Senha, à direita, no tamanho do artboard; "Criar conta" e "Já tenho conta" logo abaixo do botão. Cada link mantém alvo de 48 px, sem somar espaço além do artboard (EN5).
- R5. **Títulos:** um `h1` por tela, com o nome da tela; "Meu Orçamento" e a frase não são títulos e vêm depois do `h1` na leitura (EN10).
- R6. **A marca fica parada quando aparece um aviso:** o banner de erro ou de sessão expirada entra acima do título do formulário, e o formulário se ajusta como no artboard (`web-entrar-erro`, `web-sessao-expirada`); a marca não muda de lugar (PM, 3 dez) (ER2).
- R7. **Textos:**
  - Falha de conexão em Entrar: "Não foi possível entrar. Verifique sua conexão e tente de novo." (PM, 3 dez; hoje "Não foi possível salvar…", ER3).
  - Sessão expirada: "Sua sessão expirou. Entre novamente para continuar." (PM, 3 dez; substitui a frase da FR-010 da 048 e do artboard).
  - Criar conta: "Use pelo menos 8 caracteres." sempre visível sob a Senha; com senha curta, vira o erro do campo (CC2).
- R8. **Sessão expirada:** só E-mail, Senha e Entrar, sem "Esqueci a senha" nem "Criar conta"; e-mail já preenchido e foco na Senha (SE2). O e-mail vem de uma cópia guardada neste navegador ao entrar, usada só nesta tela e apagada ao Sair da conta (PM, 3 dez); sem cópia, o campo fica vazio e o foco vai para o E-mail.
- R9. Claro e escuro com os tokens do DS; o painel usa `field` nos dois.

## Critérios de aceite
- [x] **CA1.** Em 1280 px, Entrar: o painel vai de x = 0 a 560, com fundo `field` em toda a altura; o formulário mede 400 px e seu centro fica a ±2 px do centro da coluna da direita (x = 920). O mesmo em Criar conta, Esqueci a senha e Sessão expirada (R1).
- [x] **CA2.** Em 1920 px, o painel continua com 560 px e o formulário, com 400 px, tem o centro a ±2 px de x = 1240 (R1).
- [x] **CA3.** Em 959 px não há painel e o conteúdo começa no topo; em 960 px há duas colunas e "Meu Orçamento" e a frase não quebram em mais linhas que no artboard de 1280 (R1, R3).
- [x] **CA4.** No painel, o símbolo mede 40 px e fica na mesma linha de "Meu Orçamento"; a frase usa 44/48 e −0,03em (R2).
- [x] **CA5.** Em 390 px, Entrar começa no topo (marca a no máximo 48 px do topo), com símbolo de 72 px e margem de 24 px; "Entrar" não aparece, mas é o `h1` para o leitor de tela. Criar conta e Esqueci a senha mostram "‹" e o título, sem a marca; "‹" leva a Entrar (R3, R5).
- [x] **CA6.** "Esqueci a senha" fica a no máximo 12 px abaixo do campo Senha, e "Criar conta" a no máximo 12 px abaixo do botão, cada um com alvo de pelo menos 48 px de altura, em 1280 e 390 px (R4).
- [x] **CA7.** Em cada tela, há um só `h1` e nenhum título antes dele (R5).
- [x] **CA8.** Com senha errada, o banner aparece acima do título "Entrar" e a marca não muda de posição (diferença de 0 px), em 1280 e 390 px (R6).
- [x] **CA9.** Com falha de rede simulada, Entrar mostra "Não foi possível entrar. Verifique sua conexão e tente de novo." e mantém os campos preenchidos. A sessão expirada mostra "Sua sessão expirou. Entre novamente para continuar." Criar conta mostra "Use pelo menos 8 caracteres." antes de enviar; com "1234", o mesmo texto vira o erro do campo (R7).
- [x] **CA10.** Em `/login?sessao=expirada` não há "Esqueci a senha" nem "Criar conta"; depois de entrar e a sessão expirar neste navegador, o e-mail vem preenchido e o foco está na Senha. Depois de Sair da conta, Entrar e a sessão expirada abrem com o e-mail vazio. Num navegador limpo, a sessão expirada abre com o e-mail vazio e o foco no E-mail (R8).
- [x] **CA11.** Capturas lado a lado (antes e depois) de Entrar, Entrar com erro, Sessão expirada, Criar conta e Esqueci a senha em 1280, 1920 e 390 px, claro e escuro, mostradas ao PM antes da junção; as telas da área logada não mudam (R1 a R9).

## Telas
- Artboards: `telas-web/web-entrar`, `web-entrar-erro`, `web-criar-conta`, `web-esqueci`, `web-sessao-expirada`; em 390 px, `telas-app/entrar`, `entrar-erro`, `criar-conta`, `esqueci-senha` (D-13).
- Estados: erro (banner com `role="alert"`), sessão expirada (banner de atenção), enviando (botão desativado, como hoje). Sem vazio nem carregando.
- Diferenças intencionais em relação ao artboard: o aviso da sessão expirada usa a frase mais curta da R7 (PM, 3 dez); Esqueci a senha continua só com o aviso da D-12 até a 026, na moldura nova (PM, 3 dez); acima de 1280 px o painel fica com 560 px e o formulário centrado no resto (PM, 3 dez).

## Fora de escopo
- Formulário de Esqueci a senha e a tela Link enviado: ficam na 026, que recebeu o EV1 como critério (CA15).
- Página 404 (065) e os demais textos da auditoria (T02 a T06).
- O app em React Native.

## Perguntas abertas
Respondidas pelo PM em 3 dez:
- P1. 1920 px: painel fixo de 560 px e formulário centrado no resto (R1, CA2).
- P2. Falha de conexão em Entrar: "Não foi possível entrar. Verifique sua conexão e tente de novo." (R7, CA9).
- P3. E-mail guardado neste navegador só para a sessão expirada, apagado ao Sair (R8, CA10).
- P4. Esqueci a senha só com a moldura nova no aviso; o EV1 passa a ser critério da 026 (CA15 da 026).

## Verificação
3 dez 2026, PM: verified. Capturas lado a lado aprovadas e conferência em produção.
