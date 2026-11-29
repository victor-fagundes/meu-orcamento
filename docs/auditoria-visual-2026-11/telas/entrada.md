# Etapa 4 · Telas · Entrada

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
