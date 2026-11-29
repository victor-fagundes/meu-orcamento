# Etapa 4 · Telas

Revisão por área seguindo o roteiro `/revisar-tela`: CHECKLIST do design system no código e comparação das capturas do site com os artboards. Dados de teste em novembro de 2026; conta em `conta-teste.md`. Capturas do site em `capturas/site/telas/<cenário>__<tema>-<largura>.png` (1280, 720, 719 e 390; claro e escuro); referências em `capturas/referencia/`.

## Resumo em números

| Área | Arquivo da área | Alta | Média | Baixa | Total | CHECKLIST (falhas de 10) |
|---|---|---|---|---|---|---|
| Entrada (entrar, criar conta, esqueci, sessão expirada, 404) | `telas/entrada.md` | 3 | 11 | 6 | 20 | 3 |
| Resumo | `telas/resumo.md` | 3 | 14 | 17 | 34 | 3 |
| Orçamento | `telas/orcamento.md` | 11 | 25 | 11 | 47 | 5 |
| Lançamentos | `telas/lancamentos.md` | 5 | 15 | 8 | 28 | 5 |
| Ano e Ajustes (todas as subpáginas) | `telas/ano-ajustes.md` | 7 | 33 | 22 | 62 | 6 |
| **Total** | | **29** | **98** | **64** | **191** | |

Achados já registrados nas etapas 02, 03 e 05 foram só citados nas áreas, não contados de novo.

## Padrões que se repetem em várias telas
1. **Regras soltas no `base.css` anulam o layout de desktop** (vêm depois da media query de 720 px): grade do topo do Resumo, filtros de Lançamentos e painel de plano do Orçamento.
2. **A barra inferior fica por cima de painéis e diálogos abaixo de 720 px** (fundos sem `z-index`, barra com `z-index: 2`): Cancelar e Salvar ficam inacessíveis em Lançamentos, Orçamento, Nova categoria e Adicionar cartão. As capturas `FALHA_*` são a evidência (o clique em Salvar não aconteceu).
3. **Sem folha de baixo no celular:** os formulários abrem como painel lateral em vez de bottom sheet.
4. **Sem versão de celular** para a tabela de Lançamentos e para o Ano (rolagem horizontal, mês atual fora da tela).
5. **Contradição de estado em 100 % do plano:** banner "estourou" em vermelho e medidor "No limite do planejado" em azul.

## Não verificado nesta etapa
- Carregamento (skeleton) nas telas reais: a troca de área não mostra o `loading.tsx` sem atrasar o servidor, o que exigiria mexer no código.
- Erro ao carregar o Resumo (`web-resumo-erro`): exige forçar falha no banco.
- Snackbar "Lançamento excluído" com Desfazer: exige excluir dado (duração de 10 s conferida só no código).
- Filtro de cartão ativo no Resumo, linhas abertas de Categorias, mensagem de Exportar sem movimento, resultado de "Copiar ano anterior", passo 2 de Excluir conta em 1280 e prévia da fatura em PDF: o roteiro de captura não chegou nesses estados.
- Mês vazio do Resumo com `?mes=2027-03`: o plano recorrente preenche o mês; o vazio foi avaliado na conta sem dados.

---

## Área: Telas · Entrada

Telas: Entrar, Entrar com erro, Sessão expirada, Criar conta, Criar conta com erro, Esqueci a senha, Link enviado e 404.
Revisão feita só com leitura do código e das capturas já feitas. Nada foi corrigido.

## Onde está cada tela

| Tela | Artboard web (1280) | Artboard app (390) | Rota | Código |
|---|---|---|---|---|
| Entrar | `telas-web/web-entrar` | `telas-app/entrar` | `/login` | `src/app/login/page.tsx:15` → `src/components/entrar-form.tsx:64-99` |
| Entrar com erro | `web-entrar-erro` | `entrar-erro` | `/login` depois de enviar | `entrar-form.tsx:53-54,67,77,87` |
| Sessão expirada | `web-sessao-expirada` | — | `/login?sessao=expirada` | `entrar-form.tsx:66`; `src/middleware.ts:25-31`; `src/lib/session.ts:13` |
| Criar conta | `web-criar-conta` | `criar-conta` | `/cadastro` | `src/app/cadastro/page.tsx:10` → `src/components/criar-conta-form.tsx:66-96` |
| Criar conta com erro | — (o web mostra só o erro da senha) | `criar-conta` (banner de falha) | `/cadastro` depois de enviar vazio | `criar-conta-form.tsx:34-37,68` |
| Esqueci a senha | `web-esqueci` | `esqueci-senha` | `/esqueci-senha` | `src/app/esqueci-senha/page.tsx:4` → `src/components/esqueci-senha-form.tsx:65-86` |
| Link enviado | `web-esqueci-enviado` | — | `/esqueci-senha` depois do envio | `esqueci-senha-form.tsx:48-62` |
| 404 | `web-404` | `app-404` | qualquer rota inexistente | **não existe** `src/app/not-found.tsx` (página padrão do Next) |

A moldura comum é `src/components/entrada-moldura.tsx:1-19`. O estilo fica em `packages/design-system/src/web/base.css:401-435`.

Caminhos das capturas, abreviados nas tabelas:
- `ref-web/` = `auditoria-visual/capturas/referencia/telas-web/`
- `ref-app/` = `auditoria-visual/capturas/referencia/telas-app/`
- `site/` = `auditoria-visual/capturas/site/telas/`

Gravidade: **alta** muda a marca ou a leitura. **Média** é perceptível. **Baixa** é detalhe.

---

## 1. Entrar

| # | Item | Esperado (referência) | Encontrado (site) | Onde | Causa | Gravidade | Capturas |
|---|---|---|---|---|---|---|---|
| EN1 | Painel da marca | Coluna da esquerda com 560 px e fundo `field` (#ECEEF6), separada do formulário | Sem painel. A marca fica solta sobre `surface` (`.mo-entrada__marca-bloco { flex: 1 }`, base.css:426). **Ver 02, "Painel de marca da entrada"** | padrão, 1280, claro e escuro | montagem da tela (o valor está em 02) | média | `ref-web/web-entrar.png` · `site/entrar__claro-1280.png` |
| EN2 | Posição do formulário | Formulário de 400 px centrado na coluna da direita (x ≈ 720–1120) | Formulário colado à margem direita (x ≈ 840–1240). A marca ocupa o resto com `flex: 1` e o formulário só tem `max-width` (base.css:414,426) | todos os estados, 1280, ambos | montagem da tela | média | `ref-web/web-entrar.png` · `site/entrar__claro-1280.png` |
| EN3 | Assinatura da marca | Símbolo de 40 px **ao lado** de "Meu Orçamento" (cerca de 20 px), na mesma linha | Símbolo de 48 px (`--space-12`, base.css:407) **acima** do nome, que está em título grande (`title-lg`, base.css:411). Fica um bloco de três andares em vez da assinatura em linha | todos, ≥ 720, ambos | montagem da tela | média | `ref-web/web-entrar.png` · `site/entrar__claro-1280.png` |
| EN4 | Frase "O que ainda cabe neste mês." | 44/48, -0,03em, quebra em duas linhas na coluna de 560 | 40/44 numa linha só (a coluna é mais larga). **Ver 02, "Frase da entrada (desktop)"** | 1280, ambos | token (ver 02) | baixa | idem |
| EN5 | Ritmo vertical dos links | "Esqueci a senha" logo abaixo da senha (cerca de 8 px), em 13 px. "Criar conta" a cerca de 8 px do botão | Cada link tem 48 px de altura mínima (base.css:419), mais 16 px de `gap` (base.css:414). Sobram cerca de 40 px acima e abaixo de "Esqueci a senha" e de "Criar conta". O link aparece em 16 px. O formulário fica cerca de 60 px mais alto e os links parecem soltos | todos, todas as larguras, ambos | montagem da tela (alvo de 48 px certo, mas somado ao `gap`) | média | `ref-web/web-entrar.png` · `site/entrar__claro-1280.png`; `ref-app/entrar.png` · `site/entrar__claro-390.png` |
| EN6 | Símbolo da marca no escuro | A marca não muda: carteira #191C20 e aba #0058BE sobre o amarelo (TEMA-ESCURO) | A carteira fica cinza-clara (#E2E2E9) e a aba azul-clara (#ADC6FF), quase sem contraste com o amarelo (1,02:1). **Ver 02, E2** | todos, todas as larguras, escuro | token (falta `--md-brand-ink`/`--md-brand-blue`; base.css:409-410) | **alta** | `site/entrar-erro__escuro-1280.png`, `site/esqueci-enviado__escuro-390.png` |
| EN7 | Celular (390) | App: conteúdo no topo; símbolo de 72 px; nome em 26 px; sem título "Entrar"; margem de 24 px | Conteúdo centrado na altura (base.css:402 `justify-content: center`), com cerca de 140 px vazios no topo. Símbolo de 48 px. Título "Entrar" a mais. Margem de 16 px (`--grid-margin-mobile`) | padrão, 390, ambos | montagem da tela. A referência é do app Android, não há artboard web de 390 (falta de referência) | média | `ref-app/entrar.png` · `site/entrar__claro-390.png` |
| EN8 | Troca de grade em 720 | A coluna da marca não deve espremer o texto | Em 720 a coluna da marca fica com cerca de 200 px. "Meu Orçamento" quebra em duas linhas e a frase em display quebra em **cinco linhas** ("O que / ainda / cabe / neste / mês."). O layout de duas colunas entra cedo demais (base.css:424) | todos, 720, ambos | montagem da tela (ponto de quebra) | média | `site/entrar__claro-720.png` |
| EN9 | Abaixo de 720 | Coluna única | Em 719 vira coluna única, centrada, com o formulário de 400 px. Sem quebra | 719 | — | OK | `site/entrar__claro-719.png` |
| EN10 | Ordem dos títulos | Um título principal por tela | A frase é `<h2>` (entrada-moldura.tsx:13) e vem **antes** do `<h1>` "Entrar" (entrar-form.tsx:68). O nome do produto é `<p>` (entrada-moldura.tsx:12). O leitor de tela encontra o h2 antes do h1 | todos | montagem da tela | baixa | — |

## 2. Entrar com erro

| # | Item | Esperado (referência) | Encontrado (site) | Onde | Causa | Gravidade | Capturas |
|---|---|---|---|---|---|---|---|
| ER1 | Banner, campos inválidos e frase | Banner de erro no topo do formulário: "E-mail ou senha incorretos. Confira os dados e tente de novo."; rótulos e bordas vermelhos, sem frase sob o campo | Igual: banner `erro` (`role="alert"`), campos com `invalido` (entrar-form.tsx:67,77,87). Herda EN2, EN3 e EN5 | erro, 1280 e 390, ambos | — | OK | `ref-web/web-entrar-erro.png` · `site/entrar-erro__claro-1280.png`; `ref-app/entrar-erro.png` · `site/entrar-erro__claro-390.png` |
| ER2 | Salto do layout | Conteúdo parado; o banner entra acima do formulário | Como tudo é centrado na altura (base.css:402), o banner empurra a marca para cima e o formulário para baixo ao aparecer. No celular a marca sobe cerca de 40 px | erro, 390 e 719, ambos | montagem da tela | baixa | `site/entrar__claro-390.png` × `site/entrar-erro__claro-390.png` |
| ER3 | Texto da falha de rede | Frase de erro própria do login | Usa "Não foi possível salvar…" (entrar-form.tsx:50,60). **Ver 05, T01** | falha, todas | microcopy (ver 05) | média | — |
| ER4 | Banner de erro no escuro | Fundo `error-bg` com texto legível | #93000A com texto claro, legível. Bordas dos campos em #FFB4AB | erro, escuro | — | OK | `site/entrar-erro__escuro-1280.png` |

## 3. Sessão expirada

| # | Item | Esperado (referência) | Encontrado (site) | Onde | Causa | Gravidade | Capturas |
|---|---|---|---|---|---|---|---|
| SE1 | Banner de atenção | "Sua sessão expirou. Entre de novo para continuar. Nada do que você digitou foi perdido." em amarelo, acima de "Entrar" | Igual (entrar-form.tsx:66, `role="status"`) | `?sessao=expirada`, 1280, claro | — | OK | `ref-web/web-sessao-expirada.png` · `site/sessao-expirada__claro-1280.png` |
| SE2 | Formulário reduzido | E-mail já preenchido; sem "Esqueci a senha" e sem "Criar conta"; só E-mail, Senha e Entrar | E-mail vazio; "Esqueci a senha" e "Criar conta" continuam na tela. O formulário é o mesmo do login comum | sessão expirada, todas, ambos | montagem da tela (o e-mail não tem de onde vir hoje; os links não dependem de `sessaoExpirada`) | baixa | idem |
| SE3 | Chegada pelo app | `/app/*` sem sessão → banner de sessão expirada | `site/sessao-expirada-via-app__claro-1280.png` mostra o login **sem** banner. É o previsto: o banner só aparece se existir o cookie de marca de sessão anterior (`src/middleware.ts:25-30`), e o navegador da captura nunca entrou | via app, 1280 | comportamento previsto | — (ver "não verificado") | `site/sessao-expirada-via-app__claro-1280.png` |

## 4. Criar conta

| # | Item | Esperado (referência) | Encontrado (site) | Onde | Causa | Gravidade | Capturas |
|---|---|---|---|---|---|---|---|
| CC1 | Campos, botão e link | Nome, E-mail, Senha, "Cadastrar" (primário), "Já tenho conta" | Iguais (criar-conta-form.tsx:69-94). Herda EN1–EN3 e EN5 | padrão, 1280, ambos | — | OK | `ref-web/web-criar-conta.png` · `site/criar-conta__claro-1280.png` |
| CC2 | Apoio da senha | "Use pelo menos 8 caracteres." sempre visível sob o campo | Só aparece como erro depois de enviar. **Ver 05, T05** | padrão, todas | microcopy/montagem (ver 05) | baixa | idem |
| CC3 | Celular (390) | App: barra superior com "‹" e título "Criar conta"; sem bloco de marca; conteúdo no topo | Repete o bloco da marca, centrado na altura, e o título "Criar conta" em `h1`. Não há como voltar além do link | padrão, 390, ambos | montagem da tela / falta de referência web de 390 | média | `ref-app/criar-conta.png` · `site/criar-conta__claro-390.png` |

## 5. Criar conta com erro

| # | Item | Esperado (referência) | Encontrado (site) | Onde | Causa | Gravidade | Capturas |
|---|---|---|---|---|---|---|---|
| CE1 | Erros por campo | Rótulo vermelho, borda de 1,5 px e frase de 12 px sob o campo (só a senha no artboard web) | Os três campos com erro e frase: "Informe o nome.", "Informe o e-mail.", "Use pelo menos 8 caracteres." Visual igual ao do artboard | erro, 1280, claro | — | OK | `ref-web/web-criar-conta.png` · `site/criar-conta-erro__claro-1280.png` |
| CE2 | Banner de falha | App: "Não foi possível criar a conta. Verifique sua conexão. Os campos continuam preenchidos." | "Não foi possível salvar. Os campos continuam preenchidos." (criar-conta-form.tsx:53,56,62). **Ver 05, T03** | falha, todas | microcopy (ver 05) | média | `ref-app/criar-conta.png` |

## 6. Esqueci a senha

| # | Item | Esperado (referência) | Encontrado (site) | Onde | Causa | Gravidade | Capturas |
|---|---|---|---|---|---|---|---|
| ES1 | Título, frase, campo, botão e link | "Esqueci a senha", "Enviaremos um link…", E-mail, "Enviar link" (primário), "Voltar para entrar" | Iguais (esqueci-senha-form.tsx:68-84). Herda EN1–EN3 e EN5 | padrão, 1280, ambos | — | OK | `ref-web/web-esqueci.png` · `site/esqueci__claro-1280.png` |
| ES2 | Celular (390) | App: barra superior com "‹" e o título; frase e campo logo abaixo, no topo | Bloco da marca centrado e `h1` grande, como CC3 | padrão, 390, ambos | montagem da tela / falta de referência web de 390 | média | `ref-app/esqueci-senha.png` · `site/esqueci__claro-390.png` |

## 7. Link enviado

| # | Item | Esperado (referência) | Encontrado (site) | Onde | Causa | Gravidade | Capturas |
|---|---|---|---|---|---|---|---|
| EV1 | Ação principal | "Voltar para entrar" como **botão primário** de largura total; "Reenviar link" como botão de texto abaixo | "Voltar para entrar" é um link (esqueci-senha-form.tsx:55-57) e "Reenviar link" é botão de texto (:58). Os dois ficam iguais (azuis, centrados, 48 px cada), sem ação principal na tela | enviado, todas, ambos | montagem da tela | **alta** | `ref-web/web-esqueci-enviado.png` · `site/esqueci-enviado__claro-1280.png` |
| EV2 | Banner e textos | Banner amarelo "Enviamos o link para {e-mail}. Confira também o spam.", título "Verifique seu e-mail", prazo de 30 minutos | Iguais (:52-54). O tipo atenção para uma confirmação está em **05, T06** | enviado, 1280, ambos | microcopy (ver 05) | baixa | idem |
| EV3 | Banner de atenção no escuro | Texto de atenção legível | #FFD966 sobre #3D3000, legível | enviado, 390, escuro | — | OK | `site/esqueci-enviado__escuro-390.png` |

## 8. 404

| # | Item | Esperado (referência) | Encontrado (site) | Onde | Causa | Gravidade | Capturas |
|---|---|---|---|---|---|---|---|
| N1 | Página inteira | Símbolo da marca, "404" grande em cinza, "Não encontramos este item", "Ele pode ter sido removido ou não pertence à sua conta. Nada foi alterado." e botão primário "Voltar ao Orçamento". No app, barra "‹ Não encontrado" | Página padrão do Next: "404 · This page could not be found.", em inglês, fonte do sistema, sem marca e sem caminho de volta. Não há `src/app/not-found.tsx` (01, seção 3). Textos: **ver 05, seção 4** | qualquer rota inexistente, todas, ambos | montagem da tela (tela não implementada) | **alta** | `ref-web/web-404.png` · `site/404__claro-1280.png`; `ref-app/app-404.png` · `site/404__escuro-390.png` |
| N2 | Tema escuro | Fundo `surface` escuro | Fundo branco também no escuro. A página padrão não usa os tokens nem o script de tema | 404, escuro, todas | montagem da tela (consequência de N1) | média | `site/404__escuro-390.png` |

---

## Resultado do CHECKLIST (`packages/design-system/CHECKLIST.md`)

| # | Item | Resultado | Evidência |
|---|---|---|---|
| 1 | Só componentes do DS e tokens | **OK**, com ressalva | Os formulários usam `Banner`, `Botao` e `Campo` do DS (entrar-form.tsx:4; criar-conta-form.tsx:4; esqueci-senha-form.tsx:4). Não há hex nem px nas telas. O CSS da entrada usa só `var(--…)` (base.css:401-435). Ressalvas: `--entrada-largura` existe só no `tokens.css` editado à mão (ver 02, E1). O SVG da marca é desenhado à mão na moldura (entrada-moldura.tsx:5-11), duplicando o da `NavegacaoPrincipal` (navegacao-principal.tsx:10-16) em vez de ser um componente de marca do DS. Os links "Esqueci a senha", "Criar conta" e "Voltar para entrar" são `<a>` com classe própria (`.mo-entrada__link`), sem componente de link no DS |
| 2 | No máximo um botão principal por área | **OK** | Um `Botao variante="primario"` por tela (entrar-form.tsx:92; criar-conta-form.tsx:89; esqueci-senha-form.tsx:79). Em "Link enviado" não há nenhum (ver EV1) |
| 3 | Ação destrutiva fora da linha e com confirmação | **N/A** | Não há ação destrutiva na entrada |
| 4 | Textos seguem o glossário e o MICROCOPY | **FALHA** | "Não foi possível salvar…" no login, cadastro e esqueci (`src/domain/entrada.ts:3`; ver 05 T01–T03). 404 em inglês (N1). Falta apoio da senha (05 T05) |
| 5 | Valores em pt-BR e dígitos tabulares | **N/A** | Não há valores |
| 6 | Ícone sem texto com nome acessível | **OK** | O único ícone é o símbolo da marca, com `aria-hidden="true"` (entrada-moldura.tsx:5) e o nome "Meu Orçamento" em texto ao lado (:12). Não há botão só com ícone |
| 7 | Estados completos (padrão, foco, desabilitado, erro, vazio) | **FALHA** | Erro e desabilitado existem (entrar-form.tsx:92 `disabled={pendente}`). O estado enviando só desativa o botão, sem "Entrando…" (ver 03, M1). A tela 404 não existe (N1). Vazio não se aplica |
| 8 | Foco visível e contraste 4,5:1 | **FALHA** | Foco: OK nos links (base.css:422) e no `Campo`/`Botao` (ver 03). Contraste: o símbolo da marca some no escuro, 1,02:1 (EN6; ver 02 E2). O limite do campo fica entre 1,1 e 1,3:1 (ver 02, "Limite do campo"). Os textos medidos passam |
| 9 | Funciona com "reduzir movimento" | **OK** | `@media (prefers-reduced-motion: reduce)` zera transição e animação da entrada (base.css:433-435). As telas não têm animação própria |
| 10 | Estado não depende só da cor | **OK** | O erro de credencial tem banner com texto (`role="alert"`, banner.tsx:4-6) além das bordas vermelhas. O erro por campo tem frase. A sessão expirada e o link enviado têm texto (`role="status"`) |

Alvos de toque: botões com 48 px (base.css:5), campos com 52 px e links com 48 px de altura mínima (base.css:419). Nenhum alvo abaixo de 48 px. Material 3: a moldura não usa nada de Material, e os componentes seguem o DS.

---

## Contagem

| Gravidade | Qtd | Itens |
|---|---|---|
| Alta | 3 | EN6 (marca no escuro, de 02), EV1 (Link enviado sem ação principal), N1 (404 padrão do Next, em inglês) |
| Média | 11 | EN1, EN2, EN3, EN5, EN7, EN8, ER3, CC3, CE2, ES2, N2 |
| Baixa | 6 | EN4, EN10, ER2, SE2, CC2, EV2 |

Itens já contados em 02 ou 05 e só citados aqui: EN1, EN4, EN6, ER3, CC2, CE2, EV2 e os textos do N1.

## O que não pôde ser verificado

- **Carregamento / enviando**: as capturas `carregando-*` foram descartadas (não mostravam o skeleton nem o botão desativado durante o envio). O estado pendente de Entrar, Cadastrar, Enviar link e Reenviar link fica **não verificado** na tela. Só foi lido no código (`disabled={pendente}`).
- **Sessão expirada chegando por `/app/*` com o cookie de marca**: a captura `sessao-expirada-via-app` foi feita num navegador sem o cookie `MARCA_SESSAO`, então não mostra o banner. Não há captura do caminho com o cookie.
- **Falha de rede** (banner "Não foi possível…") em Entrar, Criar conta e Esqueci: sem captura, só leitura do código.
- **E-mail já usado** em Criar conta: sem captura.
- **Foco por teclado** (anel de foco em links, campos e botões nas telas montadas) e a leitura por leitor de tela (anúncio do banner, ordem h2/h1): só pelo código e pelo 03.
- **Contraste medido nas capturas**: os números de contraste vêm do 02. Não foram medidos de novo nos pixels.
- **Referência web para 390 e 720**: não há artboard web de celular nem de tablet. A comparação em 390 foi feita contra os artboards do app Android (`telas-app/`), e a de 720 não tem referência.
- **Sem artboard**: Criar conta com erro no web (só existe o erro da senha), Link enviado e Sessão expirada no app, e o 404 no escuro.
- Larguras e temas vistos em detalhe: claro 1280 e 390 de todas as telas. Claro 720 e 719 só em Entrar. Escuro: `entrar-erro__escuro-1280`, `esqueci-enviado__escuro-390` e `404__escuro-390`. As demais combinações (escuro 720/719 e escuro das outras telas) não foram abertas, porque usam a mesma moldura e os mesmos tokens.

---

## Área: Tela Resumo

Auditoria de montagem da tela Resumo (`/app/resumo`) contra os artboards `web-resumo-*` e `telas-app/resumo*`, seguindo `/revisar-tela`. Somente leitura. Nada foi corrigido.

## Fontes

- **Código:** `src/app/app/resumo/page.tsx`, `src/app/app/resumo/loading.tsx`, `src/app/app/resumo/error.tsx`, `src/components/resumo-tela.tsx`, `src/components/resumo-filtro.ts`. Estilos em `packages/design-system/src/web/base.css` (abreviado BASE). Componentes do DS: `web/modulos/bloco-saldo.tsx`, `web/modulos/grafico-semanas.tsx`, `web/painel.tsx`, `web/chips.tsx`.
- **Referências:** `auditoria-visual/capturas/referencia/telas-web/web-resumo-{dados,alertas,filtro,tipo,vazio,erro}.png` (1280×800) e `telas-app/resumo.png` e `resumo-vazio.png` (390×844).
- **Site:** `auditoria-visual/capturas/site/telas/<cenário>__<tema>-<largura>.png`. Abaixo, "SITE `resumo-dados` claro-1280" quer dizer `capturas/site/telas/resumo-dados__claro-1280.png`.
- **Dados:** os de novembro de 2026 descritos na tarefa. A diferença de números em relação ao artboard é esperada e não entra como achado.
- **Achados já registrados que esta etapa não repete** (só cita):
  - 02-fundamentos: cartão web 20/16; `tamanho={20}` sem efeito no ícone; painel com 480 px em vez de popover de 360.
  - 03-componentes: A2 (a barra inferior transborda em 390), A5 (GraficoSemanas diferente do artboard), M10 (frase de apoio do BlocoSaldo), M11 ("R$" quebrando a linha), M16 (cabeçalho em 390), M19 (EstadoErro), M20 (painel de alertas), M22 (navegação lateral com ícone) e B12 (chip com 35 px).
  - 05-textos: T08 (rótulo do sino), T12 e T13 (frases de alerta), T16 (painel Alertas), T17 (textos do gráfico), T19 (rótulos dos filtros), T23 ("PIX"), T24 (mensagem de erro) e T26 ("ainda pode gastar" latente).

**Artefato de captura (não é achado):** as capturas são de página inteira. Por isso a barra lateral, que tem `height: 100vh; position: sticky` (BASE:224), termina em y = 800. Pelo mesmo motivo, a barra inferior fixa aparece no meio da página nas capturas de 390 e 719. Numa janela real, as duas ficam no lugar certo.

Gravidade: **A** alta · **M** média · **B** baixa.

---

## 1. Com dados (`resumo-dados`)

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| R01 | Grade do topo (saldo + totais) | Duas colunas a partir de 720 px. À esquerda, o bloco "Disponível neste mês" ocupa cerca de metade da largura. À direita, a grade 2×2 de Receitas, Fixas, Variáveis e Anuais. As duas colunas têm a mesma altura | O bloco do saldo e a grade de totais ficam **empilhados e encolhidos ao conteúdo**: o saldo tem cerca de 300 px e a grade cerca de 330 px. Sobra mais de 600 px vazios à direita em 1280. Em 719 os dois ocupam a largura toda (correto para o celular). Causa: a regra solta `.mo-resumo__topo { display:flex; flex-direction:column }` (BASE:290) vem **depois** da regra de `@media (min-width:720px)` com `display:grid` (BASE:261-266) e a anula. O `align-items:start` da media query continua valendo e faz cada filho encolher | todos os estados com dados · 1280 e 720 · claro e escuro | montagem da tela (ordem da cascata em BASE) | **A** | REF `telas-web/web-resumo-dados.png` · SITE `resumo-dados` claro-1280, claro-720, escuro-1280 (comparar com claro-719) |
| R02 | Botão "Filtros" | Sem botão. Os filtros aparecem como chips-resumo só quando há filtro ativo (`web-resumo-filtro`, `-tipo`) | Botão secundário "Filtros" sempre visível entre o cabeçalho e o banner (`resumo-tela.tsx:183-187`). Desce todo o conteúdo em cerca de 64 px | 1280, 720, 390 · ambos | montagem da tela | M | REF `web-resumo-dados.png`, `telas-app/resumo.png` · SITE `resumo-dados` claro-1280, claro-390 |
| R03 | Título em 720 | "Resumo · novembro de 2026" numa linha | Quebra em 3 linhas ("Resumo · / novembro de / 2026"). O título usa `title-lg` a partir de 720 (BASE:233), e com a lateral de 240 px e as 4 ações não cabe. Em 390 é o M16 | 720 · ambos | componente do DS (CabecalhoTela sem faixa intermediária) | M | SITE `resumo-dados` claro-720 |
| R04 | Alvos de toque no cabeçalho | 48 px no celular (CHECKLIST 7 e DS) | Sino com 40×40 (`.mo-resumo__sino`, BASE:292). Olho com 40×40 (padding 8 + ícone 24, BASE:120). Setas com 36×36 (BASE:115) | 390, 719 · ambos | montagem da tela (sino) / componente (setas e olho) | M | SITE `resumo-dados` claro-390 |
| R05 | Contador no sino | Ícone sozinho no círculo. O número fica no nome acessível | Número "5" ao lado do ícone, dentro do círculo de 40 px, encostado na borda direita (`resumo-tela.tsx:113`) | todos · ambos | montagem da tela | B | REF `web-resumo-dados.png` · SITE `resumo-dados` claro-1280 |
| R06 | Bloco do saldo no celular | No app, o saldo fica solto no fundo (sem cartão), logo abaixo do mês, e a barra ocupa a largura toda | Fica dentro de um cartão com sombra e padding de 24 px | 390 · ambos | componente do DS (BlocoSaldo sem variação para o celular) / falta de referência (o web usa cartão e o app não) | M | REF `telas-app/resumo.png` · SITE `resumo-dados` claro-390 |
| R07 | Gráfico de semanas | Cartão "Gasto por semana" com barras verticais | Lista de 5 barras horizontais, cada uma com um link "Ver detalhes da semana n". **Já registrado (A5, T17).** Na montagem, o gráfico não fica num cartão e ocupa mais de 400 px | 1280, 390 · ambos | componente do DS | (A5) | REF `web-resumo-dados.png` · SITE `resumo-dados` claro-1280 |
| R08 | Gráfico no celular | O artboard do app não mostra gráfico abaixo da grade | Lista de semanas completa | 390 | falta de referência | B | REF `telas-app/resumo.png` · SITE `resumo-dados` claro-390 |
| R09 | Banner | Mostra um alerta. A frase segue o artboard (T12, T13) | Mostra só o primeiro alerta de erro. "Moradia: estourou" com gasto = plano (100 %). A frase já está registrada (T12). Na montagem, o banner fica abaixo de "Filtros", não logo abaixo do cabeçalho | todos · ambos | montagem da tela (posição) | B | REF `web-resumo-dados.png` · SITE `resumo-dados` claro-1280 |
| R10 | Tema escuro | Cores de TEMA-ESCURO.md: erro `#93000A` com texto `#FFDAD6`, barra de atenção em âmbar claro, ação em azul claro | Conferem: banner vermelho-escuro com texto claro, barra e frase âmbar legíveis, links e barras em azul claro | 1280, 390 · escuro | — | OK | SITE `resumo-dados` escuro-1280 |

## 2. Valores ocultos (`resumo-ocultar`)

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| R11 | Botão de ocultar | Olho no cabeçalho que alterna, com nome acessível e estado | OK: ícone `visibility`/`visibility_off`, `aria-label` "Ocultar valores"/"Mostrar valores", `aria-pressed` e preferência em `localStorage` (`resumo-tela.tsx:79-105`). O BlocoSaldo esconde o seu próprio olho (`exibirOcultar={false}`), então não há botão duplicado | todos · ambos | — | OK | SITE `resumo-ocultar` claro-1280 |
| R12 | Apoio dos totais oculto | Manter a estrutura do texto ("de R$ ••••• planejados") | A frase vira só "R$ •••••" e perde "de … planejados", que explica o número | 1280, 390 · ambos | componente do DS (`GradeTotais.apoio`) / falta de referência (não há artboard com valores ocultos) | B | SITE `resumo-ocultar` claro-1280 |
| R13 | Estabilidade do layout | Ocultar não muda tamanhos | Os cartões de total e o bloco do saldo mudam de largura (de cerca de 160 para 175 px) porque encolhem ao conteúdo. É efeito de R01 | 1280, 720 · ambos | montagem da tela (R01) | B | SITE `resumo-ocultar` × `resumo-dados` claro-1280 |
| R14 | Ícone 20 px | 20 px (ICO) | Renderiza 24. **Já registrado (02).** | — | componente | (02) | — |

## 3. Alertas (`resumo-alertas`)

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| R15 | Forma do painel | Popover de 360 px ancorado no sino, itens com nome e estado colorido e "Ver detalhes" | Painel lateral de altura total com fundo escurecido e links sublinhados. **Já registrado (M20, T16, 02).** | 1280 · ambos | componente | (M20) | REF `web-resumo-alertas.png` · SITE `resumo-alertas` claro-1280 |
| R16 | Painel sobreposto pela barra inferior | O painel e o fundo dele cobrem toda a tela, inclusive a navegação | Em menos de 720 px, a barra inferior (`z-index:2`, BASE:215) fica **por cima** do painel. `.mo-dialogo-fundo` (BASE:67) não tem `z-index`. A navegação continua clicável com o painel aberto e cobre a parte de baixo da lista. Isso também afeta os diálogos | 390, 719 · ambos | componente do DS (Painel/Dialogo sem camada) | **A** | SITE `resumo-alertas` escuro-390, claro-390 |
| R17 | Destino dos links | Cada alerta leva à categoria dele (como `tipo=V&aberta=Lazer` no inventário) | Todos levam a `/app/orcamento?mes=…`, sem tipo e sem grupo aberto (`resumo-tela.tsx:226`) | todos | montagem da tela | M | SITE `resumo-alertas` claro-1280 |
| R18 | Conteúdo da lista | Só as categorias em atenção ou estouro | Inclui também o alerta geral "Despesas do mês em 82 %…", que não existe no artboard. O texto é dos achados T12-T16 | todos | montagem da tela / domínio | B | REF `web-resumo-alertas.png` · SITE `resumo-alertas` claro-1280 |
| R19 | Estado só por cor | O artboard usa a cor (âmbar ou vermelho) **e** a palavra ("Passou de…" ou "Estourou…") | Todos os links têm a mesma cor (ação). O estado aparece só no texto. Atende CHECKLIST 10, mas perde a distinção visual | todos | montagem da tela | B | idem |

## 4. Filtros (`resumo-filtros`) e filtro de cartão (`web-resumo-filtro`)

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| R20 | Forma dos filtros | Uma linha de chips-resumo do filtro ativo ("Cartão: Nubank", "Todos os tipos") e o link "Limpar filtros", com 32 px de altura | Dois grupos de chips segmentados com todas as opções, o Select "Categoria" de 240 px e "Limpar filtros" numa terceira coluna. Somam cerca de 130 px de altura em 1280 e cerca de 300 px em 390 (`resumo-tela.tsx:155-181`). Os rótulos dos grupos aparecem só para leitor de tela (T19) | 1280, 390 · ambos | montagem da tela | M | REF `web-resumo-filtro.png` · SITE `resumo-filtros` claro-1280, claro-390 |
| R21 | "Limpar filtros" sem filtro ativo | Só aparece com filtro ativo | Aparece depois de clicar "Filtros" mesmo com tudo em "Todas", e não há como recolher o painel de filtros (`resumo-tela.tsx:150,176`) | todos | montagem da tela | B | SITE `resumo-filtros` claro-1280 |
| R22 | Chips no celular | Opções numa linha (rolagem) ou chips-resumo | Os grupos quebram em 2 linhas dentro do contêiner segmentado ("Anuais" e "Nubank/Inter" sozinhos na segunda linha). Os chips têm 35 px (B12) | 390 · ambos | componente do DS (Chips) + montagem | M | SITE `resumo-filtros` claro-390 |
| R23 | Filtro de cartão ativo | Banner info "Com filtro de cartão, o planejado não se aplica…". Saldo "—" com frase "Gasto no Nubank neste mês…". Totais "—". Cartão "Gráfico por cartão ainda sem lançamentos…" | **Não capturado** (o cenário `resumo-filtros` tem os filtros abertos sem seleção). Pelo código: o saldo mostra "—" (`bloco-saldo.tsx:8`) e o apoio dos totais mostra "—" (OK). **Não há** banner info nem cartão vazio do gráfico: aparecem 5 semanas com "R$ 0,00" | 1280 (código) | montagem da tela | M | REF `web-resumo-filtro.png` · SITE — |
| R24 | Unidade no CSS | Tokens | `.mo-resumo__filtros .mo-select { width: 240px }` (BASE:295) | — | token | B | — |

## 5. Filtro por tipo (`resumo-tipo-fixas`)

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| R25 | Conteúdo abaixo da grade | Cartão "Fixas por grupo" com uma linha por grupo (realizado / planejado). O gráfico de semanas sai | Continua o gráfico de semanas, só que filtrado por Fixas. Não existe a lista por grupo | 1280, 390 · ambos | montagem da tela | **A** | REF `web-resumo-tipo.png` · SITE `resumo-tipo-fixas` claro-1280 |
| R26 | Banner explicativo | Banner info "Filtrar por tipo muda só o total mostrado. O saldo 'Disponível neste mês' continua somando todos os tipos." | Ausente. Fica só o banner de alerta | todos · ambos | montagem da tela | M | idem |
| R27 | Cartão do tipo destacado | O cartão "Fixas" com borda de 2 px na cor de ação | Sem destaque. `GradeTotais` não tem prop de selecionado | 1280 · ambos | componente do DS | M | idem |
| R28 | Chip selecionado | Seleção clara | No claro, "Fixas" selecionado (`selected` sobre `field`) se distingue pouco do contêiner. No escuro fica bem marcado | 1280 · claro | componente do DS (Chips) | B | SITE `resumo-tipo-fixas` claro-1280 × escuro-1280 |

## 6. Painel da semana (`resumo-semana`, sem artboard)

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| R29 | Receita na lista de gasto | Só os lançamentos que formam o total da semana | Lista "Salário novembro R$ 6.500,00" junto dos gastos. O total da semana 1 (R$ 2.698,30) não inclui o salário | 1280, 390 · ambos | montagem da tela / domínio (`resumo-semana`) | M | SITE `resumo-semana` claro-1280 |
| R30 | Ordem | Por data | Fora de ordem (05, 03, 07, 04 e 05/11) | todos | montagem da tela | B | idem |
| R31 | Valor quebrando | Valor numa linha | "R$ / 286,00" quebra quando a descrição é longa (LinhaLancamento sem `nowrap`, como o M11) | 1280 · ambos | componente do DS | B | idem |
| R32 | Título e forma | Sem referência. O inventário (4.c) pede o registro | Título "Semana 1" sem o intervalo de datas. Painel lateral de 480 px (o mesmo de R15) | — | falta de referência | B | idem |

## 7. Mês vazio (`resumo-mes-vazio`, 2027-03)

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| R33 | Mês com plano e sem lançamentos | Sem gasto, não há gráfico. A nota "Sem lançamentos neste mês. O gráfico aparece com o primeiro gasto." vale para todo mês sem lançamento | O plano é recorrente, então 2027-03 não fica "vazio". A tela mostra o saldo R$ 5.590,00, "Usou 0 %", 4 totais com "R$ 0" e **5 semanas com "R$ 0,00", cada uma com o seu "Ver detalhes"**. `GraficoSemanas` é renderizado sempre que `!modelo.vazio` (`resumo-tela.tsx:213`) | 1280, 390 · ambos | montagem da tela | M | REF `web-resumo-vazio.png` · SITE `resumo-mes-vazio` claro-1280 |
| R34 | Como chegar ao artboard vazio | `?mes=2027-03` (inventário §5) | Com plano recorrente, o estado do artboard só aparece na conta sem dados (seção 8). Vale corrigir o roteiro do inventário | — | falta de referência | B | — |

## 8. Conta vazia (`resumo-vazio`)

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| R35 | Grade | A partir de 720 px, duas colunas: saldo à esquerda e "Comece pelas receitas" à direita, com a mesma altura | Os dois ficam empilhados com a largura toda. O ramo vazio não usa `.mo-resumo__topo` (`resumo-tela.tsx:120-137`) | 1280, 720 · ambos | montagem da tela | M | REF `web-resumo-vazio.png` · SITE `resumo-vazio` claro-1280 |
| R36 | Nota do gráfico | Dentro de um cartão branco, centralizada | Texto solto no fundo, alinhado à esquerda, em 16 px (`resumo-tela.tsx:136`, BASE:296) | todos · ambos | montagem da tela | M | idem |
| R37 | CartaoVazio | Web: alinhado à esquerda, com botão de 220 px. App: alinhado à esquerda, com botão na largura toda | Centralizado, com botão estreito, em todas as larguras | 1280, 390 · ambos | componente do DS | B | REF `web-resumo-vazio.png`, `telas-app/resumo-vazio.png` · SITE `resumo-vazio` claro-1280, claro-390 |
| R38 | Frase de apoio | 14 px, cor secundária | 12 px (caption). Do mesmo tipo que o M10 | todos | componente | (M10) | idem |
| R39 | Textos do app | O artboard do app usa "Comece pelo salário" e uma frase de apoio mais longa | O site usa os textos do web, conforme o T25. Os artboards web e app divergem | 390 | falta de referência | B | REF `telas-app/resumo-vazio.png` · SITE `resumo-vazio` claro-390 |
| R40 | Sem "Filtros" e sino sem número | — | OK: o ramo vazio não renderiza filtros e o sino aparece sem contador | — | — | OK | SITE `resumo-vazio` claro-1280 |

## 9. Carregando (`loading.tsx`)

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| R41 | Skeleton | Forma da tela: no artboard de erro, dois blocos lado a lado em 1280 | **Não verificado visualmente.** As capturas `carregando-resumo__*` foram descartadas porque não mostravam o skeleton. Pelo código: uma linha e 3 cartões empilhados (`loading.tsx:6-9`), sem a grade de 2 colunas e sem o lugar do gráfico. Alturas passadas como número de px (`altura={24}`, `96`, `72`) | — | montagem da tela | B (código) | — |

## 10. Erro (`error.tsx`)

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| R42 | Estado de erro | Banner, dois blocos cinza e "Tentar de novo" na largura do conteúdo | **Não verificado visualmente** (exige forçar falha no banco). O código usa `EstadoErro` do DS (OK). A mensagem já está no T24 e a forma do componente no M19 | — | componente | (M19, T24) | REF `web-resumo-erro.png` |

---

## CHECKLIST (`packages/design-system/CHECKLIST.md`)

| # | Item | Resultado | Evidência |
|---|---|---|---|
| 1 | Só componentes do DS e tokens | **FALHA** | A tela usa só componentes do DS (`resumo-tela.tsx:5-17`). Os botões olho e sino são `<button>` feitos à mão, com classes no DS. As medidas fora de token estão em BASE: `width:40px; height:40px` no sino (:292), `width:240px` no select (:295) e `36px`/`22px` nas setas (:115). Em `loading.tsx:6-9`, as alturas são números em px. A cascata quebrada em BASE:261 × :290 (R01) |
| 2 | No máximo um botão principal por área | OK | Só "Definir receitas" é primário (ramo vazio). "Filtros" é secundário |
| 3 | Ação destrutiva fora da linha, com confirmação | OK (não se aplica) | O Resumo não tem ação destrutiva |
| 4 | Glossário e padrões de microcopy | **FALHA** | "Disponível neste mês" está correto (`resumo-tela.tsx:123,192`). Falham os textos já registrados: "Todas" no pagamento e "PIX" (`:34,142,144`, T19 e T23), as frases de alerta (T12 e T13), o erro sem o que fazer (`error.tsx:8`, T24) e o "ainda pode gastar" latente (`resumo-filtro.ts:23`, T26) |
| 5 | Valores pt-BR e dígitos tabulares | OK | `formatarBRL` e `tabular-nums` em `.mo-bloco-saldo__valor`, `.mo-total__valor` e `.mo-semana__valor` (BASE:128,137,311) |
| 6 | Ícone sem texto tem nome acessível | OK | Olho: `aria-label` e `aria-pressed` (`resumo-tela.tsx:100-101`). Sino: `aria-label` (`:109`), com o texto divergente no T08 |
| 7 | Estados completos | **FALHA** | Existem vazio (`:118`), erro e carregando. Faltam o estado "sem gasto no mês com plano" (R33), o vazio do filtro de cartão (R23) e "Fixas por grupo" (R25). Os alvos do sino, do olho e das setas têm menos de 48 px (R04) |
| 8 | Foco visível e contraste de 4,5:1 | OK (parcial) | `:focus-visible` no olho, no sino e nas setas (BASE:121,293,116). O contraste no escuro confere visualmente (R10). Não foi medido com ferramenta. O chip selecionado tem pouco contraste no claro (R28) |
| 9 | Reduzir movimento | OK | O gráfico não tem transição (`transition:none`, BASE:313). Há bloco `prefers-reduced-motion` (BASE:317). A tela não tem animação própria |
| 10 | Estado não depende só da cor | OK | O banner e a frase do saldo têm texto ("estourou", "Usou 82 %"). Os alertas são texto (R19) |

**Resultado: 3 FALHA (itens 1, 4 e 7) e 7 OK. O item 8 está OK com ressalva: o contraste não foi medido e o chip selecionado do R28 tem pouco contraste no claro.**

---

## Contagem desta etapa (achados novos, sem os citados)

- **Alta (3):** R01 (grade do topo anulada pela cascata), R16 (barra inferior por cima do painel e dos diálogos no celular) e R25 (o filtro por tipo não troca o gráfico pela lista "Fixas por grupo").
- **Média (14):** R02, R03, R04, R06, R17, R20, R22, R23, R26, R27, R29, R33, R35 e R36.
- **Baixa (17):** R05, R08, R09, R12, R13, R18, R19, R21, R24, R28, R30, R31, R32, R34, R37, R39, R41.

Total: 3 altas, 14 médias e 17 baixas. Os achados citados de etapas anteriores ficam fora da conta.

## O que não pôde ser verificado

- **Carregando:** as capturas `carregando-resumo__*` foram descartadas porque não mostravam o skeleton. Verificado só pelo código (R41).
- **Erro (`web-resumo-erro`):** exige forçar falha de leitura no banco. Não dá para chegar por clique. Verificado só pelo código (R42).
- **Filtro de cartão ativo (`web-resumo-filtro`):** não há captura com `pagamento=cartao:<id>`. O cenário `resumo-filtros` mostra os filtros abertos sem seleção. Verificado só pelo código (R23).
- **Mês vazio do artboard com `?mes=2027-03`:** inalcançável com plano recorrente. O estado vazio foi avaliado na conta vazia (R34).
- **Contraste medido:** só por inspeção visual. Não foi feita medição numérica de 4,5:1.
- **Foco por teclado, leitor de tela e "reduzir movimento" em execução:** sem navegador, por regra. Verificado só pelo código.
- **Painel da semana:** não tem artboard. Fica só como registro (R29-R32).

---

## Área: Telas · Orçamento

Roteiro `/revisar-tela` (`.claude/skills/revisar-tela/SKILL.md`), feito só com leitura do repositório e das capturas já prontas. Não usei o navegador nem o servidor local.

- **Código da tela:** `src/app/app/orcamento/page.tsx`, `src/components/orcamento-tela.tsx` (abreviado como **OT**), `src/domain/orcamento-lista.ts`, `src/domain/alertas.ts`, `src/domain/plano.ts`, `src/components/casca-app.tsx`. Do design system: `packages/design-system/src/web/base.css` (**BASE**), `web/formulario-container.tsx`, `web/modulos/grupo-com-medidor.tsx`, `web/modulos/linha-item.tsx`, `web/switch.tsx`, `core/formatters.ts`.
- **Referências:** `capturas/referencia/telas-web/web-orc-*.png` (1280 × 800) e `capturas/referencia/telas-app/orcamento*.png` (390 × 844).
- **Site:** `capturas/site/telas/<cenário>__<tema>-<largura>.png`. Os números do site vêm do plano "Dados de exemplo" e são diferentes dos números do artboard. Por isso comparei hierarquia, componentes, cores, espaços, textos e estados, e não os valores.
- **Achados já registrados em outras etapas** são citados pelo código (`02 …`, `03 A1`, `05 T10`). Aqui o foco é a montagem da tela.
- **Gravidade:** alta = quebra o uso ou contradiz o estado; média = diferença visível de hierarquia, padrão ou texto; baixa = acabamento.

---

## 1. Fixas com dados (`orcamento-fixas`)

Ref.: `web-orc-dados.png`, `telas-app/orcamento.png` · Site: `orcamento-fixas__claro-1280.png`, `__claro-390.png`, `__claro-720/719`, `__escuro-1280/390`.

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| F1 | Total do tipo | Rótulo "Despesas fixas" (12 negrito) e, abaixo, "R$ 3.590" em display 28–32 negrito, com "de R$ 3.610" pequeno ao lado | Parágrafo solto em corpo 16 regular: "R$ 2.250 de R$ 2.890 planejados", sem rótulo e sem hierarquia (OT:273-275, `<p>` sem classe). Texto em `05 T44` | todas, ambos | montagem da tela (não usa o padrão do BlocoSaldo nem um token de display) | alta | ref `web-orc-dados.png`, `telas-app/orcamento.png` · site `orcamento-fixas__claro-1280.png`, `__claro-390.png` |
| F2 | Lista de categorias | Um cartão só, com as categorias separadas por divisória | Um cartão com sombra e raio para cada categoria (`.mo-grupo`, BASE:140), com espaço de 16 px entre eles | todas, ambos | componente do DS (GrupoComMedidor) e montagem | média | ref `web-orc-dados.png` · site `orcamento-fixas__claro-1280.png` |
| F3 | Nome da categoria repetido | "Moradia" uma vez | "Moradia" no cabeçalho e de novo acima da barra (`03 A1`, `05 T10`) | todas, ambos | componente do DS (Medidor) | média | ref `web-orc-dados.png` · site `orcamento-fixas__claro-1280.png` |
| F4 | Valores da categoria | "R$ 2.100 / R$ 2.100", sem ",00" | "R$ 2.250,00 / R$ 2.250,00" (`03 M12`, `05 T43`) | todas, ambos | componente do DS | baixa | idem |
| F5 | Arquivar na linha | Arquivar só no painel do item ("Arquivar Mercado", texto vermelho, abaixo de Salvar) | Um botão de texto azul "Arquivar" embaixo de **cada** item da lista (OT:319-326). A ação destrutiva fica na linha, em cor de ação comum, e dobra a altura de cada item (cerca de 113 px por item em vez de 48) | todas, ambos | montagem da tela | alta | ref `web-orc-dados.png` · site `orcamento-fixas__claro-1280.png`, `__claro-390.png` |
| F6 | Categorias e itens zerados | O artboard mostra só categorias com plano. Não há referência para categorias zeradas | Educação, Outros e Transporte (R$ 0,00 / R$ 0,00, "Sem valor planejado") ocupam meia tela. Dentro de Moradia, "Financiamento casa" e "Diarista/Mensalista" também zerados. A ordenação só manda as categorias zeradas para o fim (`orcamento-lista.ts:46-47`) | todas, ambos | falta de referência / montagem | média | site `orcamento-fixas__claro-1280.png` |
| F7 | Estado no banner e no medidor | Mesmo estado nos dois: 100 % = "No limite do planejado" (azul) | Moradia com R$ 2.250 de R$ 2.250: o banner diz "Moradia: estourou" em **vermelho**, mas o medidor da mesma categoria diz "No limite do planejado" em azul. `alertas.ts:103` usa `pct >= 100` como estouro; o DS usa `realizado > planejado` (`core/formatters.ts:95-96`) | todas, ambos (aparece em todos os tipos) | montagem da tela (regra de domínio diferente da regra do DS) | alta | site `orcamento-fixas__claro-1280.png` |
| F8 | Texto do banner | "Mercado passou de 80% do planejado." | "Moradia: estourou (R$ 2.250,00 de R$ 2.250,00)" (`05 T12`, `05 T13`) | todas, ambos | montagem da tela | média | ref `web-orc-dados.png` · site `orcamento-fixas__claro-1280.png` |
| F9 | "E mais 4 alertas." | Sem referência | Parágrafo solto em corpo 16, sem estilo, sem link para os alertas (OT:270; `05 T42`) | todas, ambos | falta de referência / montagem | baixa | site `orcamento-fixas__claro-1280.png` |
| F10 | Seletor de tipo | Seletor segmentado com 4 colunas iguais na largura toda | Chips com a largura do texto, à esquerda (`.mo-chips` em flex-wrap, BASE:53). Em 390, `03 M5` | todas, ambos | componente do DS (Chips) | média | ref `web-orc-dados.png`, `telas-app/orcamento.png` · site `orcamento-fixas__claro-1280.png` |
| F11 | Espaço entre seletor e banner | 16 px entre seletor, banner e total | O banner encosta no seletor (0 px). `#conteudo` não é flex nem tem `gap`, e o `<main>` da tela não tem classe de layout (OT:255; `casca-app.tsx:74`) | todas, ambos | montagem da tela | média | site `orcamento-fixas__claro-1280.png` |
| F12 | Alvo de toque | 48 px | Cabeçalho da categoria (`.mo-grupo__cabecalho`, BASE:141) sem `min-height`, com cerca de 24 px. Chips com cerca de 36 px (BASE:54-55) | 390, ambos | componente do DS | média | site `orcamento-fixas__claro-390.png` |
| F13 | Ordem dos itens | Ordem estável | "Aluguel, Condomínio" em `orcamento-fixas` e "Condomínio, Aluguel" em `orcamento-arquivar`. `categoriasDoTipo` não ordena os itens dentro da categoria (`orcamento-lista.ts:33-45`) | todas | montagem da tela | baixa | site `orcamento-fixas__claro-1280.png`, `orcamento-arquivar__claro-1280.png` |
| F14 | Celular: botão de criar | FAB "+ Novo item" acima da barra inferior; sem botão no cabeçalho | Botão "Novo item em Fixas" no cabeçalho (OT:256-260), sem FAB. O título "Orçamento · novembro de 2026" quebra em 3 linhas em 390 e em 720 | 390, 720, ambos | montagem da tela (não usa `Fab` abaixo de 720) | alta | ref `telas-app/orcamento.png` · site `orcamento-fixas__claro-390.png`, `orcamento-plano__claro-720.png` |
| F15 | Celular: navegação do mês | "‹ novembro de 2026 ›" no topo | Sem setas. `casca-app.tsx:59` só liga `mostrarSetas` no Resumo, então não dá para trocar o mês no Orçamento em nenhuma largura | todas, ambos | montagem da tela | média | ref `telas-app/orcamento.png` · site `orcamento-fixas__claro-390.png` |
| F16 | Barra inferior | 5 abas inteiras | "Ajustes" cortado na borda direita (`03 A2`) | 390, ambos | componente do DS | alta | ref `telas-app/orcamento.png` · site `orcamento-fixas__claro-390.png` |
| F17 | Marco `main` | Um `main#conteudo` | `<main id="conteudo">` (OT:255) dentro de `<div id="conteudo">` (`casca-app.tsx:74`): id repetido | todas | montagem da tela | baixa | — (código) |
| F18 | Tema escuro | Tokens de TEMA-ESCURO.md | Cartões, barras, frases e banner de erro (#93000A com texto claro) seguem os tokens. Nenhuma cor fora do token. O contraste de atenção no escuro continua sem teste (pendência do TEMA-ESCURO) | 1280 e 390, escuro | — | OK | site `orcamento-fixas__escuro-1280.png`, `orcamento-alertas__escuro-1280.png` |

## 2. Alertas preventivo e atingido (`orcamento-alertas`)

Ref.: `web-orc-alertas.png`, `telas-app/orcamento-alerta.png` · Site: `orcamento-alertas__claro-1280.png`, `__claro-390.png`, `__escuro-1280.png`.

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| A1 | Alerta do tipo aberto | Em Variáveis, o alerta de Variáveis ("Lazer estourou…") | Em Variáveis e em Anuais o banner fala de **Moradia** (Fixas). `bannerFromAlertas(alertas)` recebe os alertas do mês inteiro, sem filtrar pelo tipo (OT:136) | Variáveis e Anuais, todas, ambos | montagem da tela | média | ref `web-orc-alertas.png` · site `orcamento-alertas__claro-1280.png`, `orcamento-anuais__claro-1280.png` |
| A2 | Mais de um alerta | App: dois banners empilhados (atenção amarelo e erro vermelho) | Um banner (o primeiro erro) e "E mais 4 alertas." em texto solto. O alerta preventivo (Habitação 98 %, Supermercado 87 %) só aparece na frase da linha | 390, ambos | montagem da tela | média | ref `telas-app/orcamento-alerta.png` · site `orcamento-alertas__claro-390.png` |
| A3 | Posição do banner | Web: banner entre o título e o seletor | Abaixo do seletor | 1280 e 720 | montagem da tela | baixa | ref `web-orc-alertas.png` · site `orcamento-alertas__claro-1280.png` |
| A4 | Texto do estouro | "Lazer estourou em R$ 300,00. Revise o plano ou os lançamentos do mês." | "…: estourou (R$ x de R$ y)", sem valor do estouro e sem ação (`05 T12`) | todas | montagem da tela | média | idem |
| A5 | Frases do medidor | "Dentro do planejado", "Perto do limite · n%", "No limite do planejado", "Estourou em R$ x" | As quatro frases aparecem certas: Habitação "Perto do limite · 98%", Lazer "Estourou em R$ 70,00", Saúde "Dentro do planejado", Moradia "No limite do planejado" | todas, ambos | — | OK | site `orcamento-alertas__claro-1280.png` |
| A6 | Cor da frase de atenção | `warn-text` | Na categoria, a frase usa `warn-bar`; na linha do item, `warn-text` (`02` linha 48, `03 B5`). As duas passam no contraste | claro | componente do DS | baixa | site `orcamento-alertas__claro-1280.png` |
| A7 | Categoria × item | Sem referência | Alimentação (79,9 %) aparece verde, "Dentro do planejado", mas o item Supermercado dentro dela está "Perto do limite · 87%". É correto pela regra, mas o alerta fica escondido com a categoria fechada | todas | falta de referência | baixa | site `orcamento-alertas__claro-1280.png` |

## 3. Painel de plano (`orcamento-plano`)

Ref.: `web-orc-dados.png` (painel de Mercado à direita) · Site: `orcamento-plano__claro-1280.png`, `__claro-720.png`, `__claro-390.png`, `__escuro-390.png`.

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| P1 | Duas colunas lista + painel | A partir de 720 px: lista à esquerda (cerca de 515 px) e painel à direita (cerca de 430 px), lado a lado | A grade não funciona. `.mo-orcamento__corpo { display:flex }` (BASE:287) vem **depois** da media query que liga a grade (BASE:268-273) e a anula. Só o `align-items:start` da media query continua valendo, e ele encolhe a lista para a largura do conteúdo (cerca de 305 px). O painel cai **abaixo** da lista, perto de y = 1450 px em 1280, fora da tela | 1280 e 720, ambos | componente do DS (ordem das regras no `base.css`) | alta | ref `web-orc-dados.png` · site `orcamento-plano__claro-1280.png`, `__claro-720.png` |
| P2 | Celular: folha de baixo | Folha de baixo sobre a lista, com raio 28 e puxador | Painel `encaixado` no fim da página (OT:335-337). A pessoa toca no item e nada aparece na parte visível da tela | 390 e 719, ambos | montagem da tela | alta | ref (DEC §6; não há artboard de app do plano) · site `orcamento-plano__claro-390.png` |
| P3 | Título e subtítulo | "Mercado" + "Alimentação · plano de novembro" | Só "Aluguel" (`05 T28`) | todas | montagem da tela | média | ref `web-orc-dados.png` · site `orcamento-plano__claro-1280.png` |
| P4 | Rótulo do campo | "Plano (R$)" (glossário) | "Valor do mês" (`05 T29`) | todas | montagem da tela | média | idem |
| P5 | Valor no campo | "800,00" com separador de milhar ("1.700,00") | "1800,00" sem ponto (`05`, OT:66-72) | todas | montagem da tela | baixa | site `orcamento-plano__claro-1280.png` |
| P6 | Realizado | "Realizado: R$ 646,40" embaixo do campo | Não aparece | todas | montagem da tela | média | ref `web-orc-dados.png` · site `orcamento-plano__claro-1280.png` |
| P7 | Atalhos de plano | Botões tonais pequenos lado a lado ("Aplicar a todos os meses", "Copiar mês anterior", "Copiar ano anterior") | Três `<button class="mo-botao mo-botao--texto">` feitos à mão (OT:360-368), empilhados e centralizados, cada um com 48 px de altura | todas, ambos | montagem da tela | média | ref `web-orc-copiar.png` · site `orcamento-plano__claro-1280.png` |
| P8 | Interruptor "Aplicar também aos próximos meses" | Rótulo à esquerda e trilho à direita | Pílula de 48 px na largura toda, sem trilho; ligado só muda a cor (`03 M6`). Sem referência no artboard | todas, ambos | componente do DS (Switch) / falta de referência | média | site `orcamento-plano__claro-1280.png` |
| P9 | Ações | "Cancelar" e "Salvar" com a mesma largura, logo abaixo do campo, e "Arquivar Mercado" abaixo | "Cancelar" e "Salvar plano" à direita, com a largura do texto. "Arquivar" não fica no painel (ver F5). "Salvar plano" segue o MICROCOPY (`05 T35`) | todas | componente do DS / montagem | baixa | ref `web-orc-dados.png` · site `orcamento-plano__claro-1280.png` |
| P10 | Escuro | Tokens | Campo, pílula e botões seguem os tokens escuros | 390, escuro | — | OK | site `orcamento-plano__escuro-390.png` |

## 4. Copiar ano anterior (`orcamento-copiar`)

Ref.: `web-orc-copiar.png` · Site: `orcamento-copiar__claro-1280.png`, `__claro-390.png`.

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| C1 | Aviso "sem plano do ano anterior" | Banner info (`status`) acima da lista: "Não há plano de 2025 para copiar. Os valores de novembro não mudaram." | Pelo código, sai como **erro do campo** "Não há plano do ano anterior para copiar." (OT:227; `05 T32`). Na captura, o aviso não aparece (ver C3) | todas | montagem da tela | média | ref `web-orc-copiar.png` · site `orcamento-copiar__claro-1280.png` |
| C2 | Botão que sempre falha | Copiar quando houver plano do ano anterior | `copiarAnoAnterior` sempre devolve `available: false` (`src/domain/plano.ts:115-117`). O botão existe e nunca funciona | todas | montagem da tela (domínio incompleto) | média | — (código) |
| C3 | Retorno de "Copiar mês anterior" e "Aplicar a todos" | Aviso de sucesso | Nenhum aviso: o valor do campo muda sem mensagem (OT:185-189). A captura `orcamento-copiar` é igual a `orcamento-plano`. O passo `clicarRole ["button","Copiar"]` do roteiro (`scripts/cenarios-dados.json:12`) não é exato e deve ter clicado "Copiar mês anterior" | todas | montagem da tela | média | site `orcamento-copiar__claro-1280.png`, `orcamento-plano__claro-1280.png` |
| C4 | Layout | Lista e painel lado a lado | Igual a P1 (painel abaixo da lista) | 1280, 720 | componente do DS | (contado em P1) | site `orcamento-copiar__claro-1280.png` |

## 5. Diálogo de arquivar (`orcamento-arquivar`)

Ref.: `web-orc-arquivar.png` · Site: `orcamento-arquivar__claro-1280.png`, `__claro-390.png`, `__escuro-*`.

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| R1 | Título e frase | "Arquivar Mercado?" + "Ele sai do Orçamento e de novos lançamentos. Os lançamentos antigos continuam." | "Arquivar Condomínio?" e a mesma frase (OT:405-406). Raio 28, largura 440 e botão destrutivo vermelho | todas, ambos | — | OK | ref `web-orc-arquivar.png` · site `orcamento-arquivar__claro-1280.png` |
| R2 | Fundo do diálogo no celular | O véu cobre a tela toda, inclusive a barra inferior | A barra inferior fica **por cima** do véu e continua clicável. `.mo-dialogo-fundo` e `.mo-formulario-fundo` não têm `z-index` (BASE:67, 87); `.mo-nav` tem `z-index: 2` (BASE:215). O mesmo vale para o painel "Novo item" (N5) | 390 e 719, ambos | componente do DS | alta | site `orcamento-arquivar__claro-390.png`, `FALHA_orcamento-novo-item-erro__claro-390.png` |
| R3 | Botões | Cancelar e Arquivar com a mesma largura | À direita, com a largura do texto (`03 B8`: as referências divergem) | todas | falta de referência (referência inconsistente) | baixa | idem |
| R4 | Sucesso | Banner info "Item arquivado. Os lançamentos antigos continuam no histórico." | Nenhuma mensagem (OT:239-241; `05 T41`) | todas | montagem da tela | média | ref `web-orc-arquivar.png` |
| R5 | Erro ao arquivar | Mensagem no diálogo ou em snackbar | `setErro(FALHA)` (OT:236) grava num estado que só aparece dentro dos painéis. Com o diálogo aberto e os painéis fechados, a falha fica **invisível** | todas | montagem da tela | média | — (código) |
| R6 | Gatilho | Dentro do painel do item | Na linha da lista (F5) | — | — | (contado em F5) | — |

## 6. Novo item com erro (`orcamento-novo-item-erro`)

Ref.: `web-orc-novo-item.png` · Site: `orcamento-novo-item-erro__claro-1280.png`, `__claro-720.png`, `FALHA_…__claro-719.png`, `FALHA_…__claro-390.png`, `FALHA_…__escuro-390.png`.

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| N1 | Erro no campo | Rótulo e borda do campo em vermelho e a mensagem logo abaixo do campo ("Nome vazio não grava.") | `<p role="alert">` solto depois dos campos, na cor de texto comum (OT:400). Os campos não recebem `aria-invalid` nem `aria-describedby`, porque foram feitos à mão com `<label>` e `<input className="mo-campo__entrada">` (OT:75-84, 383-399) em vez do `Campo` do DS | 1280 e 720, ambos | montagem da tela (componente reimplementado) | alta | ref `web-orc-novo-item.png` · site `orcamento-novo-item-erro__claro-1280.png` |
| N2 | Qual erro aparece | Nome vazio | "Informe o nome da categoria." (a tela valida a categoria primeiro, OT:148-151; `05 T39`) | todas | montagem da tela | média | idem |
| N3 | Título e rótulos | "Novo item em Despesas fixas", "Nome do item", "Grupo" com valor sugerido | "Novo item", "Nome", "Categoria" vazia (`05 T36`, `T37`, `T38`). "Categoria" está certa pelo glossário | todas | montagem da tela | média | idem |
| N4 | Posição das ações | Cancelar e Salvar logo abaixo dos campos, com a mesma largura | Botões no pé do painel (`margin-top:auto`, BASE:90), cerca de 450 px abaixo do último campo, à direita | 1280 e 720 | componente do DS (FormularioContainer) | média | idem |
| N5 | Abaixo de 720 px | Folha de baixo (390) com os botões visíveis | Painel lateral de altura cheia (OT:372 não passa `folhaNaEstreita`). A barra inferior (`z-index:2`) cobre "Cancelar" e "Salvar". O roteiro de captura **não conseguiu clicar em Salvar** em 719 e em 390 (arquivos `FALHA_`). Em 719 o painel tem 460 px e cobre mais da metade da tela | 719 e 390, ambos | montagem da tela + componente do DS (z-index) | alta | site `FALHA_orcamento-novo-item-erro__claro-390.png`, `__claro-719.png`, `__escuro-390.png` |
| N6 | Painel lateral 460 px no web | 460 px à direita, véu escuro | OK em 1280 e 720 (`.mo-formulario`, BASE:88) | 1280, 720 | — | OK | site `orcamento-novo-item-erro__claro-1280.png` |

## 7. Anuais (`orcamento-anuais`)

Ref.: não há artboard de Anuais com dados (só `web-orc-vazio.png`) · Site: `orcamento-anuais__claro-1280.png`, `__claro-390.png`.

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| E1 | Conteúdo | Itens anuais com plano | Uma categoria com valor (Vestuário, R$ 200 de R$ 200, "No limite do planejado") e cinco zeradas. IPTU e Seguro da casa (arquivados) não aparecem, como deveria | todas | — | OK | site `orcamento-anuais__claro-1280.png` |
| E2 | Banner | Alerta de Anuais ou nenhum | Banner de Moradia (A1) | todas | (contado em A1) | — | idem |
| E3 | Categorias zeradas | — | Cinco cartões "Sem valor planejado" (F6) | todas | (contado em F6) | — | idem |

## 8. Vazio (`orcamento-vazio`, conta sem dados)

Ref.: `web-orc-vazio.png`, `telas-app/orcamento-vazio.png` · Site: `orcamento-vazio__claro-1280.png`, `__claro-390.png`.

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| V1 | Estado vazio | Cartão "Nenhum item de despesas fixas", frase e "Criar primeiro item" | Cinco cartões zerados (Educação, Moradia, Outros, Saúde, Transporte) com "Sem valor planejado". A conta nova já tem itens padrão sem plano, e `CartaoVazio` só aparece quando o tipo não tem **nenhum** item (OT:276). O estado vazio do artboard nunca aparece numa conta nova | todas, ambos | montagem da tela | alta | ref `web-orc-vazio.png`, `telas-app/orcamento-vazio.png` · site `orcamento-vazio__claro-1280.png`, `__claro-390.png` |
| V2 | Texto do vazio | "Nenhum item de anuais" + frase específica do tipo | "Nenhum item neste tipo" / "Crie um item para planejar o mês." (`05 T27`) | todas | montagem da tela | média | ref `web-orc-vazio.png` |
| V3 | Total zero | "R$ 0" em display + "de R$ 0" | "R$ 0 de R$ 0 planejados" em corpo regular (F1) | todas | (contado em F1) | — | site `orcamento-vazio__claro-1280.png` |
| V4 | Ação no celular | FAB "+ Novo item" | Botão no cabeçalho (F14) | 390 | (contado em F14) | — | ref `telas-app/orcamento-vazio.png` · site `orcamento-vazio__claro-390.png` |

## 9. Carregando

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| L1 | Esqueleto | Blocos com a forma da tela (título, seletor, total, cartões), sem vazio nem zero falso | **Não verificado nas capturas**: as capturas `carregando-orcamento__*` foram descartadas porque não mostravam o esqueleto. No código, `loading.tsx` usa o `Skeleton` do DS com uma linha (40) e dois cartões (96 e 72). Não há bloco para o seletor de tipo nem para o total. Ele também repete `<main id="conteudo">` (`src/app/app/orcamento/loading.tsx:5`) | — | montagem da tela (código) | baixa | — |

---

## 10. CHECKLIST (`packages/design-system/CHECKLIST.md`)

| # | Item | Resultado | Evidência |
|---|---|---|---|
| 1 | Só componentes do DS e tokens | **FALHA** | Campos feitos à mão (OT:75-84, 383-399), botões `<button class="mo-botao …">` em vez de `Botao` (OT:319-326, 360-368), parágrafos sem classe (OT:270, 273). A tela não tem hex nem px em estilo; os valores soltos ficam no DS (BASE:67 `rgba`, 68 `440px`, 88 `460px`; `02`) |
| 2 | No máximo um botão principal por área | OK | Cabeçalho: "Novo item em …". Painel: "Salvar plano". No vazio, "Criar primeiro item" convive com o botão do cabeçalho, como no artboard |
| 3 | Destrutiva fora da linha e com confirmação | **FALHA** | "Arquivar" em cada linha (OT:319-326), em azul. A confirmação existe e está certa (OT:403-413) |
| 4 | Glossário e padrões de texto | **FALHA** | "Valor do mês" em vez de "Plano" (OT:349); banner sem valor do estouro (`alertas.ts:108`); aviso de cópia como erro (OT:227); sem sucesso ao arquivar; vazio genérico. Detalhes em `05 T10–T44` |
| 5 | Valores em pt-BR, dígitos tabulares | OK (com ressalva) | `formatarBRL` em pt-BR; `.mo-grupo__valores` e `.mo-linha-item__valores` com `tabular-nums` (BASE:144, 163). Ressalva: "1800,00" sem milhar no campo (OT:66-72) |
| 6 | Ícone sem texto com nome acessível | OK | A tela não tem ícone sem texto. Os ícones da navegação têm rótulo visível. Arquivar tem `aria-label` com o nome do item (OT:322) |
| 7 | Estados completos | **FALHA** | O vazio não aparece numa conta nova (V1); erro de campo sem estado de erro (N1); sem aviso de sucesso (R4, C3); erro de arquivar invisível (R5); carregando não verificado (L1) |
| 8 | Foco visível e contraste 4,5:1 | OK (com ressalva) | `:focus-visible` em `.mo-botao`, `.mo-chip`, `.mo-grupo__cabecalho`, `.mo-switch` (BASE:16, 60, 142, 362); campo com borda de foco nas capturas. Ressalvas: foco sem raio (`03 B7`); `warn-bar` com 4,69:1 (`02`); contraste do escuro sem teste |
| 9 | Reduzir movimento | OK | `@media (prefers-reduced-motion: reduce)` zera transição de `.mo-painel`, `.mo-formulario` e `.mo-dialogo` (BASE:317-318) |
| 10 | Estado não depende só da cor | **FALHA** | Medidor e linhas têm frase (OK). Mas o Switch "Aplicar também aos próximos meses" mostra ligado/desligado só pela cor de fundo (`web/switch.tsx`, BASE:357-361; `03 M6`). E o banner vermelho "estourou" contradiz a frase azul "No limite" (F7) |

**Regras de plataforma (CLAUDE.md do DS):**

- Painel lateral de 460 px no web: OK no "Novo item"; quebrado no plano (P1).
- Folha de baixo no celular: **FALHA** (P2, N5).
- Sem FAB no web: OK.
- FAB no celular: **FALHA** (F14).
- Alvos de toque abaixo de 48 px: cabeçalho da categoria (~24 px) e chips (~36 px) (F12).

---

## 11. Contagem

| Gravidade | Qtde | Itens |
|---|---|---|
| Alta | 11 | F1, F5, F7, F14, F16 (`03 A2`), P1, P2, R2, N1, N5, V1 |
| Média | 25 | F2, F3, F6, F8, F10, F11, F12, F15, A1, A2, A4, P3, P4, P6, P7, P8, C1, C2, C3, R4, R5, N2, N3, N4, V2 |
| Baixa | 11 | F4, F9, F13, F17, A3, A6, A7, P5, P9, R3, L1 |

Total: 47 achados. Um achado que aparece em mais de um estado (por exemplo, F1 no vazio, F5 no diálogo, A1 em Anuais) entra na conta uma vez só. As linhas marcadas como OK não entram.

**As três mais graves**

1. **P1, a grade lista + painel não funciona** (BASE:287 anula BASE:268-273). O painel de plano cai abaixo da lista, fora da tela, em 1280 e 720, e a lista encolhe para cerca de 305 px.
2. **N5, P2 e R2: abaixo de 720 px não há folha de baixo, e a barra inferior fica por cima de diálogos e painéis.** Os fundos não têm `z-index`. Por isso "Salvar" do Novo item fica inalcançável (a captura falhou), e o painel de plano vai parar no fim da página.
3. **F7, o estado se contradiz.** Com 100 % do plano, o banner diz "estourou" em vermelho e o medidor diz "No limite do planejado" em azul (`alertas.ts:103` × `formatters.ts:95-96`). Junto vêm F5 (Arquivar na linha) e V1 (o vazio nunca aparece).

## 12. O que não pôde ser verificado

- **Carregando:** as capturas `carregando-orcamento__*` foram descartadas (não mostravam o esqueleto). Só o código foi lido (L1).
- **Copiar ano anterior:** a captura não mostra o resultado desse botão; o passo do roteiro provavelmente clicou "Copiar mês anterior" (C3). O comportamento foi lido só no código.
- **Novo item com erro em 719 e 390:** só existem as capturas `FALHA_`, sem o erro na tela. O erro nessas larguras não foi visto.
- **Contraste numérico no escuro:** não foi medido (é pendência de TEMA-ESCURO.md). A avaliação foi só visual.
- **Foco, hover, teclado e leitor de tela:** não testados sem navegador. O foco foi avaliado pelo CSS e pelas capturas com o campo focado.
- **Lateral cortada em y = 800 nas capturas de página inteira de 1280/720:** a navegação é `sticky` com `100vh` (BASE:223-226). Parece artefato da captura de página inteira, não um defeito, mas não foi confirmado com rolagem real.
- **Painel de plano no artboard de app:** não existe artboard de app do plano nem do Novo item; a folha de baixo foi cobrada pela regra (DEC §6 e CLAUDE.md do DS), não por imagem.
- **Erro de rota (`error.tsx`):** fora do roteiro desta área; não há captura.

---

## Área: Telas · Lançamentos

Revisão em 2026-11-29, pelo roteiro `/revisar-tela`. Somente leitura: nenhum arquivo de `src/` ou `packages/` foi alterado.

**Código revisado**
- Tela: `src/components/lancamentos-tela.tsx` (809 linhas), `src/app/app/lancamentos/page.tsx`, `loading.tsx` e `error.tsx`.
- Design system: `packages/design-system/src/web/base.css`, além de `tabela.tsx`, `formulario-container.tsx`, `dialogo.tsx`, `switch.tsx`, `snackbar.tsx`, `campo-busca.tsx` e `select.tsx`.
- Formatadores: `src/domain/lancamentos-lista.ts`.

**Referências**
- Web, 1280 × 800: `capturas/referencia/telas-web/web-lanc-*.png`.
- App, 390 × 844: `capturas/referencia/telas-app/lancamentos.png` e `lancamentos-vazio.png`.

**Site**
- Capturas em `capturas/site/telas/<cenário>__<tema>-<largura>.png`.
- As capturas são de página inteira. Por isso, nas capturas com mais de 800 px de altura, a lateral e o fundo escurecido terminam na altura da janela.

**Dados**
- Novembro de 2026. Os números diferem do artboard, por isso não foram comparados.

**Achados já registrados que esta tela herda.** Eles aparecem citados nas tabelas e não são contados de novo:
- 03-componentes: A2 (barra inferior transborda em 390), A3 (valores à esquerda), M7 (CampoBusca), M14 (Tabela), M23 (raio dos cartões), B7 (foco sem raio) e B14 (sombra do snackbar).
- 05-textos: T46, T47, T48, T51, T52, T54, T55 e T56.

Abreviações:
- REF = referência; SITE = captura do site.
- BASE = `packages/design-system/src/web/base.css`.
- TELA = `src/components/lancamentos-tela.tsx`.

---

## 1. Lista (`lancamentos-lista`)

REF `telas-web/web-lanc-lista.png`, `telas-app/lancamentos.png`

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| L01 | Barra de filtros | Uma linha logo abaixo do título: busca com 360 px de largura, seguida de "Todos os itens ›" e "Todos os pagamentos ›" | Os filtros ficam empilhados e alinhados à direita. A busca ocupa cerca de 360 px de **altura**, o que deixa uns 300 px vazios entre a busca e os selects. A regra fora da media query `.mo-lancamentos__filtros { flex-direction: column }` (BASE:395) vem depois da regra de ≥ 720 px `flex-direction: row` (BASE:274) e a anula. Com isso, `flex: 1 1 360px` (BASE:275) passa a valer no eixo vertical, e `align-items: flex-end` empurra tudo para a direita | lista, busca vazia, editar, excluir e corrigir · 1280 e 720 · claro e escuro | componente do DS (ordem das regras em `base.css`) | **alta** | REF `web-lanc-lista.png` · SITE `lancamentos-lista__claro-1280.png`, `__claro-720.png`, `__escuro-1280.png` |
| L04 | Lista no celular | Lista de cartões com descrição em negrito e valor à direita, e uma linha secundária "data · item · pagamento" (`telas-app/lancamentos.png`). O DS tem `LinhaLancamento` para isso | A tabela de 5 colunas é a mesma do desktop. A página fica com 575 px de largura e rolagem horizontal. Os valores quebram em duas linhas ("R$" e "254,70") porque `textoValor` usa espaço comum (`src/domain/lancamentos-lista.ts:68`), não espaço inseparável. Descrições longas ocupam até 6 linhas | lista e todos os estados com a lista ao fundo · 390 · claro e escuro (em 719 os valores também quebram) | montagem da tela (não troca a Tabela por `LinhaLancamento` abaixo de 720) | **alta** | REF `telas-app/lancamentos.png` · SITE `lancamentos-lista__claro-390.png`, `__claro-719.png` |
| L05 | Coluna Valor | Valores e o cabeçalho "Valor" à direita, com dígitos tabulares | À esquerda (achado A3 do 03: `.mo-tabela th, .mo-tabela td` em BASE:280 vence `.mo-tabela__numero` em BASE:281) | todas as larguras · claro e escuro | componente do DS | média (A3) | REF `web-lanc-lista.png` · SITE `lancamentos-lista__claro-1280.png` |
| L06 | Aparência da tabela | Cartão branco com raio, cabeçalho com fundo de campo em 12 px no tom secundário, descrição em negrito, link "Editar" em cada linha e rodapé "Mostrando 12 de 14 lançamentos do mês." | Tabela sem cartão nem fundo. Cabeçalho em 16 px negrito, legenda "Lançamentos de novembro de 2026" visível, descrição em peso normal. Não tem "Editar" (a linha inteira é o alvo) nem rodapé de contagem | 1280, 720 e 719 · claro e escuro | componente do DS (M14) e montagem da tela (sem contagem; TELA:583-609) | média | REF `web-lanc-lista.png` · SITE `lancamentos-lista__claro-1280.png` |
| L07 | Campo de busca | Placeholder "Buscar por descrição" dentro do campo, sem rótulo acima e sem botão | Rótulo visível acima e botão "Limpar busca" sempre visível, mesmo com o campo vazio. Com texto, aparece também o × nativo do `type="search"`, então há duas formas de limpar lado a lado | todas · claro e escuro | componente do DS (M7; `campo-busca.tsx:9-19`) | média | REF `web-lanc-busca-vazia.png` · SITE `lancamentos-busca-vazia__claro-1280.png` |
| L11 | Cabeçalho em 390 | App: "‹ novembro de 2026 ›" centralizado para trocar de mês, e "+ Registrar" flutuante | O título "Lançamentos · novembro de 2026" ocupa 2 linhas, com "Registrar" no cabeçalho. **Não há como trocar de mês** em nenhuma largura (o artboard web também não tem setas). Não ter botão flutuante no web segue a regra; a falta de seletor de mês, não | 390 · claro e escuro | montagem da tela e falta de referência web em 390 | média | REF `telas-app/lancamentos.png` · SITE `lancamentos-lista__claro-390.png` |
| L27 | Barra inferior | 5 abas inteiras | "Ajustes" cortado à direita (A2 do 03) | 390 · claro e escuro | componente do DS (A2) | média (A2) | SITE `lancamentos-vazio__escuro-390.png` |
| L28 | Altura da linha da tabela | Linha clicável com pelo menos 48 px | Cerca de 39 px (`padding: var(--space-2)` em BASE:280). A linha é o único alvo para editar | 1280 a 719 | componente do DS | média | SITE `lancamentos-lista__claro-1280.png` |
| L24 | Coluna Pagamento | Artboard: "Crédito" | Mostra o apelido do cartão ("Nubank") (`rotuloPagamento`, TELA:168-174) | todas | montagem da tela (mais informativa; registrar como diferença intencional) | baixa | SITE `lancamentos-lista__claro-1280.png` |
| L25 | Descrição de parcela | Artboard: só o nome | A célula diz "Loja de roupas · Parcela 1 de 3 · restam 2 · Fatura 11/2026" (TELA:176-183): texto longo, sem selo | todas | falta de referência | baixa | SITE `lancamentos-lista__claro-1280.png` |

**Tema escuro (lista).** As cores seguem `TEMA-ESCURO.md`:
- "Registrar" em azul claro com texto escuro.
- Item ativo da lateral em azul escuro.
- Texto claro sobre fundo #111318.

Não há problema de contraste visível. Os problemas de L01 a L06 se repetem iguais no escuro.

**720 contra 719.** Em 720, a lateral (240 px) aparece e a tabela fica com cerca de 560 px. A descrição quebra em até 6 linhas e os valores quebram em duas. Em 719, a barra inferior entra e a tabela ocupa a largura toda (os valores ainda quebram). A troca acontece no ponto certo. O que falta é uma grade intermediária.

## 2. Busca vazia (`lancamentos-busca-vazia`)

REF `telas-web/web-lanc-busca-vazia.png`

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| L08 | Estado vazio da busca | Cartão branco centralizado, com o título "Nenhum resultado para "uber99"" em negrito, a frase em cinza e o botão secundário "Limpar busca" | Dois `<p>` soltos em 16 px, sem cartão nem hierarquia, separados por cerca de 50 px (margens padrão do `<p>`, mais o `gap`). **Sem ação** no corpo (T46). TELA:602-607 não usa `CartaoVazio` | 1280, 720, 719 e 390 · claro e escuro | montagem da tela | média | REF `web-lanc-busca-vazia.png` · SITE `lancamentos-busca-vazia__claro-1280.png`, `__escuro-390.png` |
| L09 | Filtro sem resultado | Mesmo padrão de vazio (título, frase e ação) | Só "Nenhum lançamento com esses filtros." (TELA:608; T47) | não capturado | montagem da tela | baixa | — |
| L23 | Selects de filtro visíveis | Artboard: só a busca aparece quando o resultado é vazio | Os selects continuam visíveis (e quebrados por L01) | 1280 | montagem da tela | baixa | SITE `lancamentos-busca-vazia__claro-1280.png` |

## 3. Mês vazio (`lancamentos-vazio`, conta sem dados)

REF `telas-web/web-lanc-vazio.png`, `telas-app/lancamentos-vazio.png`

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| — | Cartão vazio | Título "Nenhum lançamento em novembro", frase e "Registrar lançamento" | Igual em texto, hierarquia e cor (TELA:538-543 usa `CartaoVazio`) | 1280 · claro | — | OK | REF `web-lanc-vazio.png` · SITE `lancamentos-vazio__claro-1280.png` |
| L10 | Respiro e botões do cartão | Artboard: cerca de 40 px de respiro em cima e embaixo, raio de 20 px. App: título "Nenhum lançamento neste mês" e nenhum botão no cartão | Cerca de 24 px de respiro e raio de 16 (M23). Em 390 aparecem dois botões preenchidos: "Registrar" no cabeçalho e "Registrar lançamento" no cartão. O web faz igual ao artboard web | 1280 e 390 · claro e escuro | componente do DS (M23) e referência divergente entre web e app | baixa | REF `telas-app/lancamentos-vazio.png` · SITE `lancamentos-vazio__escuro-390.png` |

## 4. Registrar com erro (`lancamentos-registrar-erro`)

REF `telas-web/web-lanc-registrar.png`

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| L02 | Cancelar e Salvar abaixo de 720 | Botões visíveis e clicáveis | **A barra inferior cobre Cancelar e Salvar**, e o roteiro de captura não conseguiu clicar em "Salvar" (arquivos `FALHA_`). `.mo-formulario-fundo` (BASE:87) e `.mo-dialogo-fundo` (BASE:67) não têm `z-index`, enquanto a barra inferior tem `z-index: 2` (BASE:215). As ações ficam no fim do painel (`margin-top: auto`, BASE:90), justo atrás da barra. **Não dá para salvar um lançamento no celular** | registrar e corrigir parcelamento · 719 e 390 · claro e escuro | componente do DS | **alta** | SITE `FALHA_lancamentos-registrar-erro__claro-390.png`, `FALHA_…__escuro-719.png`, `FALHA_lancamentos-corrigir-parcelamento__claro-390.png` |
| L03 | Formulário no celular | Folha de baixo abaixo de 720 (regra do DS; `FormularioContainer` tem a opção `folhaNaEstreita`) | A tela não passa `folhaNaEstreita` (TELA:611-618). Em 719 aparece um painel lateral de 460 px sobre a lista. Em 390 aparece um painel de altura total, com a lista visível ao lado (a página tem 575 px de largura, por L04) | 719 e 390 · claro e escuro | montagem da tela | **alta** | SITE `FALHA_lancamentos-registrar-erro__escuro-719.png`, `__claro-390.png`, `lancamentos-parcelado__escuro-390.png` |
| L12 | Fundo escurecido | O fundo escurece a tela inteira, inclusive a lateral | A lateral continua clara sobre o fundo escuro. Ela é `position: sticky` com `z-index: 2` (BASE:215 e 224), e o fundo é `fixed` sem `z-index` | painel e diálogos · ≥ 720 · claro e escuro | componente do DS | média | REF `web-lanc-registrar.png` · SITE `lancamentos-registrar-erro__claro-1280.png`, `lancamentos-corrigir-parcelamento__escuro-1280.png` |
| L14 | Grade do formulário | "Valor (R$)" e "Data" lado a lado. Cerca de 16 px entre os campos. Erro com respiro antes do próximo rótulo. "Cancelar" e "Salvar" em duas metades logo abaixo do último campo | Um campo por linha. O `<div key>` que envolve os campos (TELA:619) anula o `gap` de `.mo-formulario` (BASE:88). Por isso, cada rótulo encosta no campo de cima e a mensagem de erro ("Selecione o item.") gruda no rótulo "Valor (R$)". As ações ficam compactas, à direita e no **fim** do painel (BASE:90). `RodapeAcoes` não é usado (README-USO:67) | registrar, parcelado e editar · 1280 · claro e escuro | montagem da tela e componente do DS | média | REF `web-lanc-registrar.png` · SITE `lancamentos-registrar-erro__claro-1280.png` |
| L17 | Campo Data | Campo de texto "15/11/2026" | Data nativa do navegador, com ícone de calendário (`CampoData`). Formato pt-BR correto | todas | falta de referência (decisão de usar o controle nativo) | baixa | SITE `lancamentos-registrar-erro__claro-1280.png` |
| — | Texto e cor do erro | "Informe um valor maior que zero." em vermelho, com borda vermelha | Igual. Também valida o Item ("Selecione o item."), porque o roteiro deixou o item vazio | 1280 | — | OK | — |

## 5. Parcelado (`lancamentos-parcelado`)

REF `telas-web/web-lanc-parcelado.png`

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| L15 | Controle "Parcelar" | Linha com o rótulo à esquerda e um interruptor (trilho e botão) à direita | Pílula "Parcelar" com fundo de seleção, sem trilho (`switch.tsx:6-18`, BASE:357-363). Não parece um interruptor | 1280 e 390 · claro e escuro | componente do DS | média | REF `web-lanc-parcelado.png` · SITE `lancamentos-parcelado__claro-1280.png` |
| L16 | Prévia das parcelas | Cartão com fundo de campo e raio, linhas compactas em 14 px ("Prévia: 3 parcelas de…", "Nov/2026 · R$ 1.000,00"…) | `<p>` soltos (TELA:718-722) com margens padrão: cerca de 58 px entre as linhas, sem fundo e sem `tabular-nums` (BASE:397). A prévia passa da altura de 800 px e esconde Cancelar e Salvar (é preciso rolar o painel) | 1280 e 390 · claro e escuro | montagem da tela | média | REF `web-lanc-parcelado.png` · SITE `lancamentos-parcelado__claro-1280.png`, `__escuro-390.png` |
| L29 | Quando "Parcelar" aparece | Artboard: "Parcelar" visível com Pagamento "Pix" | Só aparece com Crédito e cartão (TELA:697). Esse é o comportamento certo do domínio; o artboard é que está incoerente | todas | falta de referência (artboard incoerente) | baixa | REF `web-lanc-parcelado.png` |
| — | Campo Cartão | — | Aparece com Crédito, um passo que o artboard não tem. Coerente com o domínio | — | — | OK | — |

Observação: a captura mostra "Parcelas = 2" e não 3. Pode ser o roteiro. Não interfere nos achados.

## 6. Editar (`lancamentos-editar`)

Não há artboard web de edição. Comparado com `web-lanc-registrar.png` e com a regra do DS.

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| L18 | Botão "Excluir lançamento" | Ação destrutiva secundária (texto ou contorno), separada das ações principais | Botão preenchido em vermelho, colado ao último campo (TELA:726-736). Ele disputa com "Salvar", e a tela fica com dois botões fortes. A tela usa `<button className="mo-botao …">` em vez do `Botao` do DS (também em TELA:533) | editar e editar parcela · todas · claro e escuro | montagem da tela e falta de referência | média | SITE `lancamentos-editar__claro-1280.png`, `lancamentos-editar-parcela__claro-390.png` |
| — | Título e campos | "Editar lançamento" com os campos preenchidos e a data no formato pt-BR | OK. L12, L14 e L03 também valem aqui | — | — | — | — |

## 7. Editar parcela (`lancamentos-editar-parcela`)

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| — | Campos de parcela | — | Mostra o Cartão "Nubank" e não mostra "Parcelar" (correto na edição). Nada diz no painel que o lançamento é a parcela 1 de 3 | todas | falta de referência | (dentro de L18) | SITE `lancamentos-editar-parcela__claro-390.png` |
| — | 390 | Folha de baixo | Painel de altura total com a barra inferior por cima do rodapé (mesmos L02 e L03; aqui a captura não falhou porque não houve clique em Salvar) | 390 | — | (L02, L03) | SITE `lancamentos-editar-parcela__claro-390.png` |

## 8. Excluir parcela (`lancamentos-excluir-parcela`)

REF `telas-web/web-lanc-excluir-escopo.png`

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| L19 | Opções de alcance | Três cartões de opção com 48 px de altura, texto em negrito, "Só esta parcela" já selecionada (fundo de seleção) e "Excluir" ativo | Três rádios nativos de cerca de 16 px, com texto normal e linha de cerca de 30 px de altura (TELA:781-796; BASE:398-399). Nenhum vem selecionado, então "Excluir lançamento" abre desativado (rosa-claro). O DS não tem componente de opção única | 1280 e 390 · claro e escuro | componente do DS (falta) e montagem da tela | média | REF `web-lanc-excluir-escopo.png` · SITE `lancamentos-excluir-parcela__claro-1280.png`, `__escuro-390.png` |
| L13 | Fundo escurecido no escuro | O fundo escurece o conteúdo | `rgba(25, 28, 32, 0.32)` fixo (BASE:67 e 87, fora de token) quase não muda o fundo #111318: no escuro, a lista ao fundo parece intacta | diálogos e painel · escuro · todas | token (falta token de fundo escurecido, com valor para o escuro) | média | SITE `lancamentos-excluir-parcela__escuro-390.png`, `lancamentos-corrigir-parcelamento__escuro-1280.png` |
| — | Textos | Título "Excluir parcela?", frase e "Você pode desfazer por 10 segundos." | Igual no título. Descrição e botão diferentes (T49 e T50; o botão segue o MICROCOPY) | — | — | (05) | — |

## 9. Corrigir parcelamento (`lancamentos-corrigir-parcelamento`)

REF `telas-web/web-lanc-editar-escopo.png`

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| L20 | Onde aparece | Dentro do painel lateral de 460 px, no lugar do formulário, com 3 cartões de opção e "Cancelar / Salvar" logo abaixo | `Dialogo` centralizado (TELA:741-765), e o painel some (`formularioAberto` fica falso com o diálogo aberto, TELA:302). Só 2 opções (T48), em rádios nativos, sem pré-seleção, então "Salvar" abre desativado. Em 719 e 390, o "Salvar" do painel fica atrás da barra inferior e o diálogo nem chega a abrir (L02) | 1280 e 720 · claro e escuro; 719 e 390 falham | montagem da tela | média | REF `web-lanc-editar-escopo.png` · SITE `lancamentos-corrigir-parcelamento__escuro-1280.png`, `FALHA_…__claro-390.png` |

Na captura `__escuro-1280`, o texto "Loja de roupas centro" foi parar na **busca**, e não na Descrição. Isso parece ser do roteiro de captura (o rótulo "Buscar por descrição" também contém "descrição"), não da tela. Por isso o fundo mostra a busca vazia. Não foi contado como achado.

## 10. Snackbar "Lançamento excluído" com Desfazer (não capturado)

| # | Item | Esperado | Encontrado (código) | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| L21 | Posição do snackbar | "Na base da tela" (DECISOES §55), fixo no canto inferior esquerdo, sobre o conteúdo (`web-lanc-lista.png`) | `.mo-snackbar` (BASE:43-49) não tem `position: fixed` nem `z-index`. O `Snackbar` é o último filho do `<main>` (TELA:801-806), então aparece **depois da tabela**, fora da área visível sempre que a lista for maior que a tela. Em 390 ele ainda ficaria atrás da barra inferior. Com isso, o "Desfazer por 10 s" fica, na prática, invisível | lista · todas | componente do DS e montagem da tela | **alta** (não verificado na tela) | REF `web-lanc-lista.png` · SITE — |
| — | Duração e texto | 10 s; "Lançamento excluído." e "Desfazer" | Exclusão: `ate: Date.now() + 10000` (TELA:471-477). Salvo: 5 s (TELA:317). Texto e ação estão certos (TELA:219-223, 804), e a falha no desfazer tem mensagem própria | — | — | OK no código | — |

## 11. Carregando (não verificado) e erro

| # | Item | Esperado | Encontrado (código) | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| L30 | Esqueleto | Mesma silhueta da tela (título, busca e tabela), sem zero falso | `loading.tsx` tem 3 linhas e 1 cartão `Skeleton` sem a forma da tabela, com alturas em número solto (`altura={40|48|72}`, `loading.tsx:6-9`). Não mostra zero nem vazio falso | todas | montagem da tela | baixa (só pelo código) | capturas `carregando-*` descartadas |
| — | Erro | `EstadoErro` com `role="alert"` | `error.tsx` usa `EstadoErro` com "Tentar novamente". O texto não sugere ação (T56) | — | — | (05) | — |

---

## CHECKLIST (`packages/design-system/CHECKLIST.md`)

| # | Item | Resultado | Evidência |
|---|---|---|---|
| 1 | Só componentes do DS e tokens (sem hex, px, rem ou dp) | **FALHA** | Botões feitos à mão com classe do DS em vez de `Botao`: TELA:533 e 726-736. Rádios nativos sem componente: TELA:756-761 e 783-792. Vazio de busca e de filtro com `<p>` soltos em vez de `CartaoVazio`: TELA:604-608. Valores fora de token: `rgba(25,28,32,0.32)` (BASE:67 e 87) e `width: 460px` (BASE:88). `altura={40}`/`{48}`/`{72}` soltos em `loading.tsx:6-9`. `LinhaLancamento` existe e não é usado abaixo de 720 px (L04) |
| 2 | No máximo um botão principal por área | **FALHA** | No painel de edição há "Excluir lançamento" preenchido em vermelho e "Salvar" preenchido (TELA:726-736 e `formulario-container.tsx:98`). No vazio em 390, "Registrar" e "Registrar lançamento" aparecem preenchidos na mesma tela (no web, igual ao artboard) |
| 3 | Ação destrutiva fora da linha e com confirmação | OK | A exclusão só existe dentro do painel (TELA:725). A confirmação usa `Dialogo` destrutivo (TELA:767-799), com alcance para parcelas e desfazer por 10 s (TELA:473). Ressalvas: a confirmação de lançamento único não diz o nome (T51), e o snackbar não fica visível (L21) |
| 4 | Textos seguem glossário e MICROCOPY | **FALHA** | Busca vazia sem ação (T46, TELA:604-605); filtro vazio incompleto (T47, :608); Corrigir com 2 opções (T48); exclusão única sem o nome do objeto (T51, :770-773); erros do servidor repassados crus (T52); prévia sem fechamento (T54); "Nenhum cartão ativo." sem ação (T55, :678) |
| 5 | Valores em pt-BR e dígitos tabulares em tabela | **FALHA** | O formato está certo: `R$ 1.800,00` (`lancamentos-lista.ts:61-68`) e datas `dd/mm/aaaa` (:72-76). Problemas: a coluna de valor está alinhada à esquerda (A3, BASE:280-281); "R$" quebra de linha por usar espaço comum (:68); a prévia de parcelas não usa `tabular-nums` (BASE:397); a tela duplica `formatarBRL`/`formatarDataBR` do DS (`core/formatters.ts:17,57`) |
| 6 | Todo ícone sem texto tem nome acessível | OK | A tela não tem botão só com ícone. As linhas da tabela têm `aria-label="Editar {descrição}"` (TELA:590; `tabela.tsx:27`). O × nativo da busca é do navegador e duplica "Limpar busca" (L07) |
| 7 | Estados completos (padrão, foco, desabilitado, erro, vazio) | **FALHA** | Os vazios de busca e de filtro estão incompletos (L08, L09). Os rádios vêm sem pré-seleção, e por isso o botão abre desativado (L19, L20). O carregando não foi verificado na tela (L30). O erro está OK (`error.tsx`; `role="alert"` em TELA:724) |
| 8 | Foco visível e contraste de 4,5:1 | OK | `:focus-visible` nas linhas (BASE:284), na busca (BASE:355), no switch (BASE:362) e no snackbar (BASE:51). O foco fica preso no painel e no diálogo (`prenderFoco`). O contraste dos pares de texto passa (02, seção de contraste). Ressalvas: foco da linha sem raio (B7) e fundo escurecido sem efeito no escuro (L13) |
| 9 | Funciona com "reduzir movimento" | OK | BASE:317-318 zera a transição de `.mo-formulario` e `.mo-dialogo`. A tela não tem animação própria |
| 10 | Mensagem de estado não depende só da cor | OK | Os erros de campo têm texto (`select.tsx:51`, `erro` nos Campos). O erro de ação tem texto com `role="alert"` (TELA:724). O snackbar tem texto com `role="status"` |

**Itens adicionais pedidos no roteiro**

| Item | Resultado | Evidência |
|---|---|---|
| Componentes do Material 3 | OK | Nenhum componente do Material 3. Os campos Select e Data são nativos do navegador (seta e calendário do sistema) |
| Datas em pt-BR | OK | `textoData` (`lancamentos-lista.ts:72-76`); data nativa exibida como 28/11/2026 |
| Alvos de toque < 48 px | **FALHA** | Linha da tabela com cerca de 39 px (L28, BASE:280); rádios de cerca de 16 px com linha de cerca de 30 px (L19, BASE:398-399). "Limpar busca" tem 48 (BASE:352) |
| Formulário: painel de 460 px no web e folha de baixo no celular | **FALHA** | 460 px no web está OK (BASE:88). Sem folha no celular (L03, TELA:611) e com ações escondidas atrás da barra inferior (L02) |
| Ação destrutiva com confirmação e desfazer por 10 s | OK no código / **FALHA** de exibição | 10 000 ms (TELA:473); snackbar sem posição fixa (L21) |

---

## Contagem

Novos nesta tela: **28 achados**.

| Gravidade | Quantidade | Achados |
|---|---|---|
| Alta | 5 | L01, L02, L03, L04, L21 |
| Média | 15 | L05, L06, L07, L08, L11, L12, L13, L14, L15, L16, L18, L19, L20, L27, L28 |
| Baixa | 8 | L09, L10, L17, L23, L24, L25, L29, L30 |

L05 e L27 repetem A3 e A2 do 03. Entram na contagem porque mudam a montagem desta tela, mas a correção é uma só.

## O que não pôde ser verificado

1. **Snackbar "Lançamento excluído" com Desfazer.** Exige excluir um dado. Posição e duração foram avaliadas só pelo código (L21).
2. **Carregando (skeleton).** As capturas `carregando-*` foram descartadas porque não mostravam o skeleton. Avaliado só pelo código (L30).
3. **Erro de rota** (`error.tsx`): exige falha no banco.
4. **Registrar com erro e Corrigir parcelamento em 719 e 390.** Só existem as capturas `FALHA_`. O estado de erro do formulário e o diálogo de corrigir nessas larguras não foram vistos, porque o clique em "Salvar" é bloqueado pela barra inferior (L02).
5. **Filtro sem resultado** (Item ou Pagamento sem linhas), **cartão sem cartões ativos** e **erro de ação** ("Não foi possível salvar…"): sem cenário de captura.
6. **Tema escuro contra referência.** Não há artboard escuro. O escuro foi comparado com a tabela de `TEMA-ESCURO.md`.
7. **Edição web e lista web em 390.** Não há artboard. A lista em 390 foi comparada com o artboard do app.
8. **Capturas com possível falha do roteiro.** Em `lancamentos-parcelado`, há 2 parcelas e não 3. Em `lancamentos-corrigir-parcelamento__escuro-1280`, o texto foi parar na busca. Os achados não dependem desses valores.

---

## Área: Telas Ano e Ajustes

Auditoria de montagem de `/app/ano` e de `/app/ajustes/*` contra os artboards `web-ano-*`, `web-categorias`, `web-ajustes-*`, `web-sair` e `telas-app/{ano,ajustes,categorias,excluir-conta-passo1}`. Segue `/revisar-tela`. A checagem do CHECKLIST foi feita direto no código, sem subagente. Somente leitura. Nada foi corrigido.

## Fontes

- **Código:**
  - Ano: `src/components/ano-tela.tsx`, `src/app/app/ano/{page,loading,error}.tsx`.
  - Moldura e subpáginas: `src/components/ajustes-moldura.tsx`, `src/app/app/ajustes/{page,layout,loading,error}.tsx`, `src/components/{conta-tela,dialogo-sair,categorias-tela,cartoes-tela,limites-tela,exportar-tela,exemplo-tela,excluir-tela,simulador-tela}.tsx`.
  - Importação: `src/components/{import-planilha-panel,import-pdf-panel,file-field,controles-ajuste}.tsx`.
  - Estilos: `packages/design-system/src/web/base.css` (**BASE**) e `src/app/globals.css` (**GLOB**).
- **Referências:** `auditoria-visual/capturas/referencia/telas-web/*.png` (1280×800) e `telas-app/*.png` (390×844).
- **Site:** `auditoria-visual/capturas/site/telas/<cenário>__<tema>-<largura>.png`. Por exemplo, "SITE `cartoes` claro-720" é `capturas/site/telas/cartoes__claro-720.png`.
- **Achados já registrados que esta etapa só cita, sem repetir:**
  - **02-fundamentos:**
    - título das subpáginas com 20 px em vez de 26 px (§2);
    - menu com 240 px em vez de 250 px (§5);
    - seta "›" de texto em Categorias (§4);
    - foco invisível no campo de arquivo (§7, alta);
    - estilos inline na importação (§9);
    - falta de `tabular-nums` em `.imp-tbl` e `.mo-ajustes__tabela` (§2).
  - **03-componentes:** A2 (barra inferior transborda em 390), M2 (texto do botão quebra), M4 (chips segmentados), M15 e B15 (TabelaMeses), M17 e M18 (FormularioContainer), M24 (Avatar com 32 px), B3 e B4 (Select e CampoData nativos), B10 (fundo escurecido), B12 (chip com 35 px).
  - **05-textos:** T07, T09, T57, T58, T59, T61 a T97.

**Artefatos de captura (não são achados):**
- As capturas são de página inteira. Por isso a barra lateral termina em y = 800, e a barra inferior aparece no meio da página nas larguras 390 e 719.
- O selo "N" no canto da importação é o indicador de desenvolvimento do Next.

**Contagem:** 61 achados (7 altos, 32 médios e 22 baixos), além de 4 conferências OK.

Gravidade: **A** alta · **M** média · **B** baixa. Causa: **token**, **componente** (do design system), **montagem** (da tela) ou **referência** (falta de referência ou referência inconsistente).

---

## 1. Ano (`/app/ano`): realizado, planejado, vazio e 2027

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| AN1 | Layout no celular | App: cartão azul "Sobra no ano · 2026 / R$ 3.388,20 / Receitas menos despesas, realizadas até novembro" e, abaixo, uma lista de meses (Janeiro… com "Receitas —") | A mesma tabela de 14 colunas do desktop, com rolagem horizontal. Só Jan a Abr ficam visíveis, e novembro, o mês atual, fica fora da tela. A "Sobra no ano" existe só como a última linha de uma página com cerca de 3.270 px. Não há variação estreita: `ano-tela.tsx:97` sempre desenha `TabelaMeses` | realizado e planejado · 390 · claro e escuro | montagem (sem layout estreito) e componente (TabelaMeses sem modo lista) | **A** | REF `telas-app/ano.png` · SITE `ano-realizado` claro-390 e escuro-390 |
| AN2 | Chips Realizado / Planejado e dica | Dois chips soltos, com a dica "Valores em R$…" na mesma linha, à direita | A faixa cinza do grupo de chips ocupa a largura toda da página. A dica desce para uma linha própria. `.mo-ano` é coluna flex (BASE:190), por isso `.mo-chips` estica. O visual segmentado é o M4 | todos · 1280 e 720 · ambos | montagem e componente (M4) | M | REF `web-ano-dados.png` · SITE `ano-realizado` claro-1280 |
| AN3 | Hierarquia da tabela | Linhas de tipo com fundo de campo, itens em tom secundário, coluna Total em negrito, cabeçalho "Nov" | Linhas de tipo sem fundo, todos os rótulos em negrito, Total no mesmo peso. "Nov mês atual" aparece visível, e a legenda "Realizado de 2026" fica acima da tabela | todos · 1280 · ambos | componente (M15, B15, T09) | M | REF `web-ano-dados.png` · SITE `ano-realizado` claro-1280 |
| AN4 | Ano vazio | Banner com "…Copie o planejamento de 2026 para começar." e um caminho para fazer isso | Só "Nenhum planejamento nem lançamento em 2026." (`ano-tela.tsx:43`). Não há ação nem link para o Orçamento | vazio · todas · ambos | montagem (T57) | M | REF `web-ano-vazio.png` · SITE `ano-vazio` claro-1280 |
| AN5 | Seletor de ano | Setas redondas, com alvo de 48 px no celular | Setas de 36 px. A tela reaproveita a classe `mo-cabecalho__seta` do CabecalhoTela (`ano-tela.tsx:69-75`, BASE:115) em vez de um componente. Durante a troca (`pendente`), o clique é ignorado em silêncio (`ano-tela.tsx:47`), sem estado desabilitado nem carregando | todos · 390 · ambos | montagem (controle feito à mão) | M | REF `telas-app/ano.png` · SITE `ano-realizado` claro-390 |
| AN6 | Mês destacado em outro ano | O artboard de 2027 destaca Nov | Em 2027 nenhuma coluna é destacada, porque `mesAtivo` só vale no ano corrente | `ano-2027` · 1280 · ambos | referência (o artboard destaca um mês que não é o atual) | B | REF `web-ano-vazio.png` · SITE `ano-2027` claro-1280 |
| AN7 | Linhas sem valor | — (o artboard tem um catálogo pequeno) | Todos os itens do catálogo aparecem, inclusive os que só têm "—" no ano, cerca de 90 linhas. A página passa de 3.100 px em 1280 | todos · 1280 · ambos | referência (não há regra para ocultar linhas vazias) | B | SITE `ano-realizado` claro-1280 |
| AN8 | Rolagem horizontal em 720 | — | A tabela rola dentro do cartão sem coluna de rótulo fixa. Ao rolar, some o nome da linha | planejado · 720 e 719 · ambos | referência | B | SITE `ano-planejado` claro-720 |
| AN9 | Cores no escuro | TEMA-ESCURO: selected #00458F com on-selected #D8E2FF | O banner info e a coluna do mês atual seguem os tokens. "Sobra no ano" é o nome usado no banner e na última linha (`src/domain/ano-grade.ts:41`) | todos · escuro | — | OK | SITE `ano-realizado` escuro-390 |

## 2. Moldura e menu de Ajustes

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| AJ1 | Entrada no celular | App: tocar em Ajustes abre o **menu**, com o cartão "Conta / e-mail", os grupos Dia a dia e Dados e arquivos, "Sair da conta" e "Excluir conta" | `/app/ajustes` redireciona para Categorias (`src/app/app/ajustes/page.tsx:18`), e a moldura começa em "só página" (`ajustes-moldura.tsx:86`). O menu só aparece depois de tocar em "Voltar" | `ajustes` · 390 e 719 · ambos | montagem | **A** | REF `telas-app/ajustes.png` · SITE `ajustes` claro-390, `categorias` claro-719 |
| AJ2 | Grade em 720 | Página legível. O menu interno só deveria aparecer quando couber | Em 720, a barra lateral (240) + o menu (240) deixam cerca de 180 px para a página. A página transborda até 817 px, com rolagem horizontal. Os textos quebram palavra a palavra, e "Adicionar cartão" quebra em 2 linhas. O menu lateral liga em 720 sem contar a barra lateral (BASE:340-346) | todas as subpáginas · 720 · ambos | montagem (breakpoint) | **A** | SITE `cartoes` claro-720 |
| AJ3 | Respiro no topo | Título "Ajustes" e título da página a cerca de 50 px do topo | "AJUSTES" e o h2 da página colados no topo (y ≈ 10). `.mo-ajustes` (BASE:321) não tem `padding-top`, ao contrário de `.mo-ano` (BASE:190, 242) | todas · 1280 e 720 · ambos | montagem | M | REF `web-ajustes-conta.png` · SITE `ajustes-conta` claro-1280 |
| AJ4 | Itens do menu web | Lista compacta de cerca de 39 px, sem chevron, sobre o fundo da coluna, com item atual em pílula `selected` e coluna separada por linha | Cartões `LinhaAjuste` de 56 px com chevron, fundo de cartão e divisórias, ou seja, o padrão do app levado ao web. O menu passa da altura da janela (833 px em 800), e "Sair da conta" fica abaixo da dobra. O item atual só fica em negrito | todas · 1280 · ambos | componente (LinhaAjuste sem variação web) e montagem | M | REF `web-ajustes-arquivados.png` · SITE `arquivados` claro-1280 |
| AJ5 | "Excluir conta" isolado no fim | DECISAO §2: "Excluir conta isolado no fim, em vermelho". Artboard web: "Sair da conta" no rodapé da coluna | "Excluir conta" está em vermelho, mas "Sair da conta" vem depois dele, com chevron (`ajustes-moldura.tsx:102-109`) | menu · todas · ambos | montagem | M | REF `web-ajustes-conta.png`, `telas-app/ajustes.png` · SITE `ajustes-conta` claro-1280 |
| AJ6 | Espaço entre os elementos da página | Espaços de 8 a 16 px entre frase, campo e botão | Cada tela devolve um `<section>` sem classe. O `gap` de `.mo-ajustes__pagina` (BASE:325) só alcança a `section`, e os filhos ficam com as margens padrão de `<p>` ou sem margem nenhuma. Exemplos: "Exportar CSV" colado na frase de cima; "Adicionar cartão" colado na linha do Nubank; frase de apoio de Limites colada ao erro | Conta, Categorias, Cartões, Limites, Exportar, Exemplo, Excluir, Simulador · todas · ambos | montagem | M | SITE `exportar` claro-1280, `cartoes` claro-390, `limites-erro` claro-1280 |
| AJ7 | Conteúdo em cartão | Cada bloco em cartão branco com raio 20 (Conta, Cartões, Limites, Exportar, Exemplo, Excluir, Arquivados, Categorias) | Nenhuma subpágina usa cartão: o conteúdo fica solto sobre o fundo. O DS não tem um cartão genérico (03, "Peças pedidas") | todas · 1280 e 390 · ambos | componente (falta Cartão) e montagem | M | REF `web-ajustes-*.png` · SITE `ajustes-conta` claro-1280 |
| AJ8 | Tipografia do corpo | Frases de apoio em 14 px, no tom secundário | Exportar, Exemplo, Limites e Excluir usam `<p>` sem `mo-ajustes__apoio`, então ficam em 16 px no tom principal. O título fica em 20 px em vez de 26 (02 §2) | várias · 1280 · ambos | montagem | M | REF `web-ajustes-exemplo.png` · SITE `exemplo-armado` claro-1280 |
| AJ9 | Fundo escurecido do diálogo | O fundo escurece a tela inteira, inclusive a barra lateral | A barra lateral fica branca, acima do fundo escurecido, em Sair e em Desativar cartão | `sair-dialogo` e `cartoes-desativar` · 1280 · claro | componente (empilhamento ShellApp × Dialogo) | M | REF `web-ajustes-cartoes.png` · SITE `cartoes-desativar` claro-1280 |
| AJ10 | Troca de tema | TEMA-ESCURO: "pode ser trocado manualmente em Ajustes" | O menu não tem essa opção | menu · todas | referência (nenhum artboard) e montagem | M | — |
| AJ11 | Botão "Voltar" no celular | App: seta "‹" ao lado do título da página | Botão de texto "Voltar" sozinho acima do título (`ajustes-moldura.tsx:113`), sem dizer para onde volta (T62) | todas · 390 e 719 · ambos | montagem | B | REF `telas-app/categorias.png` · SITE `ajustes` claro-390 |
| AJ12 | Simulador no menu | DECISAO §2 não lista o Simulador. Web: em Dados e arquivos. App: em Dia a dia | Em Dados e arquivos, com o nome quebrando em 2 linhas | menu · 1280 · ambos | referência (T61) | B | REF `web-ajustes-conta.png`, `telas-app/ajustes.png` |
| AJ13 | Menu do artboard web | — | Os artboards web empilham os títulos "DIA A DIA" e "DADOS E ARQUIVOS" antes de todos os itens, e "Conta" não fica em nenhum grupo | todos os `web-ajustes-*` | referência (artboard com erro) | B | REF `web-ajustes-conta.png` |

## 3. Conta e diálogo Sair

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| CO1 | Link "Esqueci a senha" | Link de ação em `--md-action`, em negrito, sem sublinhado | `<a>` sem classe (`conta-tela.tsx:19`), com o azul padrão do navegador (#0000EE) e sublinhado. No escuro dá **cerca de 2,0:1** sobre #111318, abaixo de 4,5:1 | conta · todas · claro e **escuro** | montagem | **A** | REF `web-ajustes-conta.png` · SITE `ajustes-conta` escuro-1280 |
| CO2 | Estrutura da página | Três cartões: identidade (avatar de 48 px, nome, e-mail e link), "Sessão" e "Zona de risco" (título vermelho) | Parágrafos soltos fora de ordem: "Dados da sua conta…" aparece depois do e-mail. "Sair da conta" é um botão de texto. Não há títulos de seção, e o avatar tem 32 px (M24, T63) | conta · 1280 · ambos | montagem | M | REF `web-ajustes-conta.png` · SITE `ajustes-conta` claro-1280 |
| CO3 | Botões do artboard Conta | — | O artboard mostra dois botões vermelhos sem rótulo, inclusive o de Sair | referência | referência quebrada | B | REF `web-ajustes-conta.png` |
| CO4 | Diálogo Sair | Artboard: "Sair" em vermelho | "Sair" em azul primário (`dialogo-sair.tsx:15`). Sair não apaga nada, então o azul segue o MICROCOPY melhor que o artboard. O título e a frase batem | `sair-dialogo` · 1280 · claro | referência | B | REF `web-sair.png` · SITE `sair-dialogo` claro-1280 |
| CO5 | Duplicação | — | "Sair da conta" e "Excluir conta" aparecem no menu e repetidos na página Conta | conta · 1280 | montagem (o artboard também repete) | B | SITE `ajustes-conta` claro-1280 |

## 4. Categorias e itens, Nova categoria

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| CA1 | Lista de categorias | Lista plana em cartão: nome, "Despesas fixas · 2 itens", Renomear (azul) e Arquivar (vermelho) | Acordeão por tipo, **todo fechado** ao abrir, então nenhuma categoria aparece sem clique (`categorias-tela.tsx:138-185`). O cenário pedia Fixas e Variáveis abertas | `categorias` · todas · ambos | montagem | M | REF `web-categorias.png`, `telas-app/categorias.png` · SITE `categorias` claro-1280 e claro-390 |
| CA2 | Botões da linha | `Botao` de texto. "Arquivar" em vermelho. O nome da categoria no nome acessível | Botões feitos à mão com as classes `mo-botao mo-botao--texto` (`categorias-tela.tsx:164-177`), os dois em azul. O nome acessível é só "Renomear" e "Arquivar", repetido em cada linha. Não pôde ser visto: nenhuma captura abre um tipo | linhas · todas | montagem (componente refeito) | M | REF `web-categorias.png` |
| CA3 | Ação "+ Nova categoria" | Web: botão **primário** no cabeçalho, à direita do título. App: FAB | Botão secundário depois da lista (`:186-196`). Além disso, DECISAO §5 diz que "Criar categoria sem item fica para a próxima versão", e o artboard também tem o botão | `categorias` · 1280 e 390 · ambos | montagem e referência | M | REF `web-categorias.png`, `telas-app/categorias.png` · SITE `categorias` claro-1280 |
| CA4 | Abas Categorias / Itens arquivados | Seletor segmentado em 2 metades iguais, abaixo da frase | Chips do tamanho do texto, acima da frase (M4). A aba "Itens arquivados" repete o item de menu de mesmo nome | `categorias` · 1280 e 390 · ambos | componente (M4) e montagem | B | REF `web-categorias.png` · SITE `categorias` claro-1280 |
| CA5 | Folha "Nova categoria" no celular | Folha com topo arredondado, puxador e Cancelar / Salvar visíveis | A folha passa por baixo da barra inferior. Os botões Cancelar / Salvar ficam **escondidos** atrás da barra, e o topo é reto (M18). O mesmo acontece em "Adicionar cartão" | `categorias-nova`, `cartoes-adicionar` · 390 · ambos | componente (FormularioContainer × barra inferior) | **A** | REF `telas-app/*` · SITE `categorias-nova` claro-390, `cartoes-adicionar` claro-390 |
| CA6 | Painel "Nova categoria" no web | Cancelar e Salvar logo após os campos, painel com sombra | Ações presas no rodapé (M17) e Select nativo (B3). O título "Renomear" não tem objeto (T65) | `categorias-nova` · 1280 · claro | componente | B | SITE `categorias-nova` claro-1280 |
| CA7 | Acordeão | Ícone `expand_more` | "›" de texto girando (GLOB:101-107, 02 §4). O cabeçalho do tipo não tem fundo nem cartão | `categorias` · todas | montagem | B | SITE `categorias` claro-1280 |

## 5. Itens arquivados

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| AR1 | Título | "Itens arquivados" | Continua "Categorias e itens" com a aba selecionada (`categorias-tela.tsx:119`), mesmo quando se chega pelo menu "Itens arquivados" | `arquivados` · todas · ambos | montagem | M | REF `web-ajustes-arquivados.png` · SITE `arquivados` claro-1280 |
| AR2 | Tabela | Tabela dentro de cartão, com o nome do item em negrito | `<table class="mo-ajustes__tabela">` sem cartão e sem negrito (`:243-262`), em vez do componente `Tabela`. Mantém "Tipo · grupo" do artboard (T66) | `arquivados` · 1280 · ambos | montagem (componente refeito) | M | REF `web-ajustes-arquivados.png` · SITE `arquivados` claro-1280 |
| AR3 | Vazio | CartaoVazio com explicação | `<p>Nenhum item arquivado.</p>` (`:241`) (T67) | vazio | montagem | B | — |

## 6. Cartões, Adicionar cartão, Desativar cartão

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| CT1 | Linha do cartão | Cartão por cartão: nome e frase à esquerda, Editar e Desativar alinhados à direita | `.mo-ajustes__linha` usa `justify-content: space-between` (BASE:329) com 3 filhos (`cartoes-tela.tsx:129-139`). Por isso "Editar" fica no meio e muda de lugar conforme o tamanho da frase (x ≈ 1040 no Inter e 914 no Nubank). Não há cartão | `cartoes` · 1280, 720 e 390 · ambos | montagem | M | REF `web-ajustes-cartoes.png` · SITE `cartoes-desativar` claro-1280, `cartoes` claro-390 |
| CT2 | "Desativar" | Texto vermelho, como no artboard | Azul (`Botao variante="texto"`, `:137`) | linha · todas | montagem | M | REF `web-ajustes-cartoes.png` · SITE `cartoes-desativar` claro-1280 |
| CT3 | Aviso "sem fechamento" | Cor de atenção (`warn-text`) | Texto comum, com outra frase (T69) | linha Inter · todas | montagem | M | REF `web-ajustes-cartoes.png` · SITE `cartoes` claro-1280 |
| CT4 | Diálogo Desativar | "Desativar {apelido}?", frase de consequência e botão vermelho "Desativar" | Igual ao artboard (`:213-223`) | `cartoes-desativar` · 1280 · claro | — | OK | idem |
| CT5 | Erro no formulário | Erro no campo ou banner de erro | `<p role="alert">` sem cor nem estilo (`:209`), fora do campo | Adicionar e Editar | montagem | B | — |
| CT6 | Vazio e inativos | CartaoVazio com ação | `<p>Nenhum cartão ativo.</p>` (`:126`) (T70). A seção "Inativos" é uma lista crua (T71) | `ajustes-cartoes-vazio` | montagem | B | SITE `ajustes-cartoes-vazio` claro-1280 |

## 7. Limites de alerta (com erro)

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| LI1 | Composição | Campo de cerca de 360 px e "Salvar limites" dentro de um cartão. A frase de apoio fica abaixo do cartão | Campo com a largura toda. Não há cartão. A frase de apoio fica entre o campo e o botão, colada ao erro (AJ6) | `limites-erro` · 1280 · ambos | montagem | M | REF `web-ajustes-limites.png` · SITE `limites-erro` claro-1280 |
| LI2 | Estado de erro | Rótulo, contorno e mensagem em vermelho | Igual ao artboard | `limites-erro` · 1280 · claro | — | OK | idem |
| LI3 | Sucesso | Snackbar no app | Parágrafo `status` (T74) | `limites` | montagem | B | — |

## 8. Exportar (com e sem movimento)

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| EX1 | Hierarquia | Cartão com "Planilha CSV" e **Exportar CSV primário**, depois "JSON" e Exportar JSON secundário | Dois botões secundários, sem títulos e sem cartão (`exportar-tela.tsx:107-113`) (T77) | `exportar` · 1280 · ambos | montagem | M | REF `web-ajustes-exportar.png` · SITE `exportar` claro-1280 |
| EX2 | Sem movimento | Banner de atenção "Não havia movimento…" e, à parte, banner de erro | Um único `<p role="alert">` sem estilo (`:114`) (T76). A captura **não mostra** a mensagem (ver §15) | `exportar-sem-movimento` | montagem | M | REF `web-ajustes-exportar.png` · SITE `exportar-sem-movimento` claro-1280 |

## 9. Dados de exemplo (normal e armado)

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| EM1 | Estado armado | Cartão com o título "Confirmar exemplo?", a frase e o botão **primário** "Confirmar exemplo" | "Confirmar exemplo?" é um parágrafo comum e o botão continua secundário (`exemplo-tela.tsx:35-43`). A troca de estado não é anunciada: não há `role="status"` nem foco no aviso | `exemplo-armado` · 1280 · ambos | montagem | M | REF `web-ajustes-exemplo.png` · SITE `exemplo-armado` claro-1280 |
| EM2 | Sucesso | Banner info | Parágrafo `status` sem estilo (`:44`) | sucesso (não capturado) | montagem | B | REF `web-ajustes-exemplo.png` |

## 10. Excluir conta, passos 1 e 2

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| EC1 | Dois passos com EXCLUIR | Passo 1 de aviso e passo 2 com a frase EXCLUIR | Cumpre: o passo 1 tem frase e botão, e o passo 2 tem o Campo, com "Excluir definitivamente" desativado até a frase bater exatamente (`excluir-tela.tsx:111`, `src/domain/exclusao-conta.ts`) | 390 · claro | — | OK | SITE `excluir-passo2-errado` claro-390 |
| EC2 | Passo 1 | App: cartão "Remover permanentemente a conta {e-mail}" em vermelho, botão de largura total "Quero excluir minha conta…" e "Cancelar" | Frase solta, botão curto "Excluir conta" e nenhum Cancelar. O e-mail não aparece (T80) | `excluir-passo1` · 390 e 1280 · ambos | montagem | M | REF `telas-app/excluir-conta-passo1.png` · SITE `excluir-passo1` claro-390 |
| EC3 | Erro do passo 2 | Mostrar o erro depois de tentar ou de sair do campo | O erro "Frase diferente não apaga…" e o contorno vermelho aparecem enquanto a pessoa ainda digita ("EXC"), porque qualquer texto diferente de EXCLUIR já conta como `diferente` (`excluir-tela.tsx:62`) | passo 2 · 390 · claro | montagem | M | SITE `excluir-passo2-errado` claro-390 |
| EC4 | Composição do passo 2 | Cartão com o campo e o botão. Artboard: Excluir em cima e Cancelar embaixo | Sem cartão. Cancelar fica à esquerda do destrutivo, o que segue o MICROCOPY (T81). O erro de falha é um `<p role="alert">` sem estilo (`:100`) | passo 2 | montagem | B | REF `web-ajustes-excluir.png` |

## 11. Simulador de competência (sem referência)

Sem artboard. Avaliado contra as decisões gerais: cartões, espaços de 8 a 16, vazio com ação e valores em pt-BR.

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| SI1 | Data inicial | Data de hoje | Fixa em `2026-05-26` (`simulador-tela.tsx:131`) | `simulador-dados` · todas | montagem | M | SITE `simulador-dados` claro-1280 |
| SI2 | Resultado | Resultado destacado (cartão ou lista do DS) | "1ª competência" e a lista de parcelas em texto solto. A grade usa `minmax(180px…)` (GLOB:42), um valor fixo fora dos tokens | `simulador-dados` · 1280 · ambos | montagem e referência | B | SITE `simulador-dados` claro-1280 |
| SI3 | Vazio | CartaoVazio com ação "Adicionar cartão" | `<p>Cadastre um cartão ativo para simular.</p>` (`:145`), sem link para Cartões | `simulador` | montagem | B | SITE `simulador` claro-1280 |

## 12. Importar planilha (sem referência)

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| IP1 | Foco no campo de arquivo | Foco visível (DEC:69) | O input fica recortado em 1 px. `.file-field` e `.outline` não têm `:focus-within` (GLOB:65-83, `file-field.tsx:19-33`). Já registrado em 02 §7 | planilha e fatura · todas | montagem | **A** | SITE `importar-planilha` claro-1280 |
| IP2 | Datas da prévia | 05/11/2026 e "novembro de 2026" | "2026-11-05", que quebra em 2 linhas, e "2026-11" (T89) | prévia · 1280 · claro | montagem | **A** | SITE `importar-planilha-previa` claro-1280 |
| IP3 | Controles legados | `Botao`, `Select`, `Checkbox` e `Tabela` do DS | `MdFilledButton`, `MdOutlinedButton` e `MdSelect` (`controles-ajuste.tsx`) refazem Botao e Select à mão. Os checkboxes são nativos (`import-planilha-panel.tsx:314,384,392,478`), a tabela é `.imp-tbl` e há estilos inline com números (02 §9) | todas | montagem (componente refeito) | M | SITE `importar-planilha-previa` claro-1280 |
| IP4 | Hierarquia dos botões | Ação principal destacada e ações secundárias com a largura do conteúdo | "Gerar prévia" e "Limpar" contornados e esticados na largura toda. "Limpar" pesa mais que "Confirmar importação" | prévia · 1280 · claro | montagem | M | SITE `importar-planilha-previa` claro-1280 |
| IP5 | Jargão | MICROCOPY | "hash…", "layout lançamentos", "válida(s)", "competência = regra do cartão/meio…" (T85 a T88) | prévia | montagem | M | idem |
| IP6 | Coluna Valor | Alinhada à direita, com dígitos tabulares | Alinhada à esquerda, sem `tabular-nums` (GLOB:52-53). O status mostra "OK" | prévia | montagem | B | idem |
| IP7 | Topo da página | O mesmo topo das outras subpáginas | `marginTop: 16` inline (`:182`) dá um topo diferente das demais subpáginas | todas · 1280 | montagem | B | idem |

## 13. Importar fatura (sem referência)

| # | Item | Esperado | Encontrado | Onde | Causa | Grav. | Capturas |
|---|---|---|---|---|---|---|---|
| IF1 | Sem cartão | Vazio com ação, com link para Cartões | "Cadastre um cartão acima antes de importar a fatura." em **vermelho de erro** (`import-pdf-panel.tsx:42`, classe `sheet-error`). Não existe cartão "acima" (T96) e não há link | `importar-fatura` · todas · ambos | montagem | M | SITE `importar-fatura` escuro-1280 |
| IF2 | Prévia editável | Campos com rótulo e valor em pt-BR | Os inputs de data, descrição e valor da tabela não têm rótulo: descrição só tem `title` com o próprio valor, e data e valor não têm nada (`:124-160`). O checkbox nativo usa `title="Importar"`. O valor é editado como "12.34" (`toFixed(2)`, `:149`). Não foi visto: falta captura com PDF | prévia | montagem | M | — |

## 14. Carregando (`ano/loading.tsx`, `ajustes/loading.tsx`)

**Não verificado.** As capturas `carregando-*` foram descartadas porque não mostravam o skeleton. Pelo código:
- O skeleton do Ano é uma linha de 40 % e um cartão de 160 px. Ele não antecipa os chips, o banner nem a tabela.
- O de Ajustes troca só a página, porque a moldura fica no `layout.tsx`.

---

## CHECKLIST (`packages/design-system/CHECKLIST.md`) aplicado à área

| # | Item | Resultado | Evidência |
|---|---|---|---|
| 1 | Só componentes do DS e tokens | **FALHA** | `controles-ajuste.tsx` refaz Botao e Select. Botões feitos à mão em `categorias-tela.tsx:164-177`. `<a>` cru em `conta-tela.tsx:19`. Tabelas cruas em `categorias-tela.tsx:243` e `import-*-panel`. Checkboxes nativos na importação. Valores fixos em GLOB:42 (180px), :57 (40px), :76 (44px) e :80 (1.5px). Estilos inline com números em `import-planilha-panel.tsx:182,219,224,313,445…` e `import-pdf-panel.tsx:35,79,175,208`. Não há hex nas telas da área |
| 2 | No máximo um botão principal por área | OK, com ressalva | Nenhuma área tem dois primários. A ressalva é o contrário: Exportar e Exemplo armado não têm primário, e o artboard pede um (EX1, EM1) |
| 3 | Ação destrutiva fora da linha e com confirmação | **FALHA** (parcial) | "Arquivar" (`categorias-tela.tsx:175`) e "Desativar" (`cartoes-tela.tsx:137`) estão na linha, como no artboard. Os dois abrem um Dialogo com o nome do objeto (`:221`, `:215`). Excluir conta tem dois passos, com EXCLUIR (`excluir-tela.tsx:93-113`). "Excluir conta" fica isolado em vermelho no menu, mas não no fim (AJ5) |
| 4 | Textos seguem glossário e padrões | **FALHA** | 05-textos: T57, T58, T63, T66, T69, T70, T76, T80 e T85 a T97. "Grupo" visível em `ano-tela.tsx:87` e `categorias-tela.tsx:247`. "Sobra no ano" está correto (`ano-tela.tsx:10`, `ano-grade.ts:41`) |
| 5 | Valores em pt-BR e dígitos tabulares em tabela | **FALHA** | Datas ISO na prévia da planilha (IP2). Valor "12.34" na fatura (`import-pdf-panel.tsx:149`). `.imp-tbl` e `.mo-ajustes__tabela` sem `tabular-nums`. TabelaMeses está OK (BASE:180) |
| 6 | Ícone sem texto tem nome acessível | OK | As setas do ano têm `aria-label` "Ano anterior" e "Próximo ano" (`ano-tela.tsx:69,73`). Os ícones do menu acompanham o rótulo da LinhaAjuste. Ressalva fora do item: os inputs da prévia da fatura não têm rótulo (IF2), e "Renomear", "Arquivar", "Editar" e "Desativar" se repetem sem o nome do objeto (CA2) |
| 7 | Estados completos | **FALHA** | Vazios como `<p>` sem ação (AR3, CT6, SI3, IF1, AN4). Erros sem estilo (`cartoes-tela.tsx:209`, `exportar-tela.tsx:114`, `excluir-tela.tsx:100`). Seletor de ano sem estado desabilitado ou carregando (AN5). Carregando não verificado |
| 8 | Foco visível e contraste de 4,5:1 | **FALHA** | O campo de arquivo não tem foco visível (IP1). O link "Esqueci a senha" dá cerca de 2,0:1 no escuro (CO1). O texto da coluna de rótulo de `.mo-ajustes__linha-texto` tem foco só por `:focus` programático (BASE:331), o que está OK |
| 9 | Funciona com "reduzir movimento" | OK | BASE:317-319 cobre painel, formulário e diálogo. A rotação da seta do acordeão (GLOB:107) não tem transição |
| 10 | Mensagem de estado não depende só da cor | OK | Os erros têm texto. "Sem dia de fechamento" é frase. A coluna do mês atual tem o texto "mês atual" (mesmo que visível em excesso, M15) |

**Itens específicos pedidos:**
- "Sobra no ano": OK.
- Ajustes em dois grupos: OK, com ressalva em AJ5.
- Confirmação destrutiva: OK.
- Excluir conta em dois passos com EXCLUIR: OK.
- Alvos de toque menores que 48 px:
  - setas do ano com 36 px (BASE:115);
  - chips com 35 px (B12);
  - campo de arquivo com 44 px (GLOB:76);
  - `.imp-inline` com 40 px (GLOB:57).
- Ícone sem nome: OK.
- Foco no campo de arquivo: FALHA.
- Material 3 e controles legados: `Md*` em `controles-ajuste.tsx`, usados nas duas importações.

---

## 15. O que não pôde ser verificado

- **Carregando** (Ano e Ajustes): as capturas foram descartadas porque não mostravam o skeleton.
- **Linhas abertas em Categorias:** nenhuma captura expande um tipo. A cor e a posição de Renomear e Arquivar foram avaliadas só pelo código (CA2).
- **Exportar sem movimento:** a captura não mostra a mensagem. O passo `clicarRole ["button","Exportar"]` pode ter batido em "Exportar CSV" ou "Exportar JSON" sem esperar a resposta, ou pode ter baixado um arquivo. O banner (EX2) foi avaliado só pelo código.
- **Excluir conta, passo 2, em 1280:** a captura mostra o passo 1 com o foco no item "Excluir conta" do menu. O clique por papel acertou a LinhaAjuste do menu e não o botão da página. Vale o passo 2 em 390.
- **Sucesso da importação de planilha:** `importar-planilha-sucesso__claro-1280.png` mostra a tela de Lançamentos depois da navegação. O relatório final (T94) não foi visto.
- **Prévia da fatura em PDF:** não há captura com arquivo carregado (IF2 vem só do código).
- **Exemplo aplicado (sucesso):** não foi capturado porque altera os planos.
- **Erro de rota** (`ano/error.tsx`, `ajustes/error.tsx`) e erro ao trocar de ano: não há como chegar por clique.
- **Contraste do link no escuro (CO1):** é uma estimativa a partir de #0000EE (padrão do Chromium) sobre #111318, não uma medição de pixel.

---

