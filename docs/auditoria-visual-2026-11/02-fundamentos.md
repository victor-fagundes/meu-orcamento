# Etapa 2 · Fundamentos (tokens, tipografia, forma, grade, movimento, contraste)

Data: 2026-11-28 · Somente leitura em `src/`, `packages/` e `docs/`. Scripts usados: `auditoria-visual/scripts/etapa2/` (`contraste.mjs`, `varrer.mjs`, `artboards.mjs`, `icones.mjs`, `sync.mjs`), com as saídas `*-saida.*` e `artboards-*.txt` na mesma pasta.

Abreviações das fontes:
- **DEC** = `docs/identidade-visual/decisoes/DECISOES_identidade_visual.md`
- **ESC** = `docs/identidade-visual/decisoes/TEMA-ESCURO.md`
- **PAD** = `docs/identidade-visual/decisoes/DECISAO_padroes_de_interface.md`
- **MIC** = `docs/identidade-visual/decisoes/MICROCOPY.md`
- **ICO** = `docs/design/ICONES.md`
- **idCSS** = `docs/identidade-visual/design-system-canvas/tokens.css`
- **cv:nome** = canvas `design-system-canvas/ds-nome.dc.html`
- **ab** = artboards de `telas-web/` (levantamento em `scripts/etapa2/artboards-web.txt`)
- **TS** = `packages/design-system/src/core/tokens.ts` · **CSS** = `packages/design-system/src/core/tokens.css` (gerado) · **BASE** = `packages/design-system/src/web/base.css` · **GLOB** = `src/app/globals.css`

Status: OK · DIFERENTE · FALTA NO CÓDIGO · FALTA NA IDENTIDADE. Gravidade: alta / média / baixa.

---

## 0. Achados estruturais (antes das tabelas)

| # | Achado | Onde | Gravidade |
|---|---|---|---|
| E1 | `tokens.css` foi editado à mão. Tem `--entrada-largura: 400px` (CSS:71), mas `css.ts` não gera essa variável (css.ts:48-59 não tem `entradaLargura`). O `sync.mjs` confirma: a única diferença entre o arquivo e o que o gerador produz é essa linha. O teste `tests/tokens-sync.test.ts:8` (`toBe(buildCss())`) **falha**. Se alguém rodar `gen:css`, a variável some e `.mo-entrada__formulario { max-width: var(--entrada-largura) }` (BASE:414) fica sem limite: o formulário de entrada passa a ocupar a largura toda. | CSS:71, css.ts:48-59, BASE:414 | **alta** |
| E2 | No tema escuro, o símbolo da marca **some** na entrada. `.mo-entrada__marca-tinta` usa `--md-text` e `.mo-entrada__marca-acao` usa `--md-action` (BASE:409-410). No escuro isso dá #E2E2E9 e #ADC6FF sobre o amarelo #FFE600: 1,02:1 e 1,35:1. A regra diz "Amarelo da marca não muda no escuro: a marca é a mesma" (ESC:28). A barra lateral faz certo, com hex fixo (`web/navegacao-principal.tsx:12-14`), mas sem token. Falta `--md-brand-ink` e `--md-brand-blue` no código (existem em idCSS:13-14). | BASE:408-410, `src/components/entrada-moldura.tsx:6-10` | **alta** |
| E3 | Existe uma segunda implementação web, órfã: `src/base/*.web.tsx`, `src/modulos/*.web.tsx` e `index.web.ts`. Ela usa 13 nomes de variável que não existem (`--md-text-primary`, `--md-text-secondary`, `--md-border`, `--md-border-strong`, `--md-surface-muted`, `--md-font-family`, `--md-overlay`, `--md-shadow-lg`, `--md-info`, `--md-info-bg`, `--md-on-info-bg`, `--md-warn`, `--md-duration-*`, `--md-easing-standard`). O site não importa esse código (`package.json` → `src/web.ts`), mas quem copiar dele herda cores vazias. Lista completa em `scripts/etapa2/varrer-saida.txt`. | `packages/design-system/src/base/`, `src/modulos/` | média |
| E4 | O tema escuro da identidade se contradiz. ESC:3 diz "proposta a validar", mas cv:tema-escuro tem o rótulo "CONTRASTE VALIDADO". A regra `.dark{{…}` dos canvases tem chave dupla, então é CSS inválido (cv:tokens e cv:tema-escuro, no bloco `<style>`). O navegador descarta a regra, e o canvas "escuro" provavelmente aparece com as cores claras. | cv:tokens, cv:tema-escuro | média |
| E5 | O comentário de TS:86 diz "reduzir movimento… aplicado em css.ts e no hook de tema". No web vale só pelo CSS. No nativo nada é aplicado: `native/dialogo.tsx:10`, `native/formulario-container.tsx:10` e `native/select.tsx:26` usam `animationType="fade"/"slide"` sem consultar `AccessibilityInfo.isReduceMotionEnabled`. | TS:86, `packages/design-system/src/native/*` | média |

---

## 1. Cores

### 1.1 Tema claro

| Item | Identidade (fonte) | Código (arquivo:linha) | Status | Grav. |
|---|---|---|---|---|
| Ação | #0058BE (DEC:14, idCSS:17) | TS:4, CSS:5 | OK | — |
| Texto sobre ação | #FFFFFF (idCSS:18) | TS:5 | OK | — |
| Texto principal | #191C20 (DEC:15) | TS:6 | OK | — |
| Texto secundário | #43474E (DEC:16) | TS:7 | OK | — |
| Fundo da tela | #F8F9FF (DEC:17) | TS:8 | OK | — |
| Cartões e sheets | #FFFFFF (DEC:18) | TS:9 | OK | — |
| Linhas e divisórias | #E3E6EF (DEC:19) | TS:10 | OK. Os artboards do Ano usam #EEF0F6 nas linhas da tabela (`web-ano-*`, `<style>` td,th), fora do token | baixa |
| Campo e chip inativo | #ECEEF6 (DEC:20) | TS:11 | OK | — |
| Seleção | #D7E3FF / texto #001B3F (DEC:21) | TS:12-13 | OK | — |
| Sucesso / "Dentro do planejado" | #2E7D32 (DEC:24, PAD:17) | TS:14 | OK no código. Nenhum artboard web usa #2E7D32 (0 ocorrências). A "passada de verde" está pendente (PAD:26) | baixa |
| Atenção: texto / barra / fundo | #6B4B00 / #9A6B00 / #FFF3C4 (DEC:22) | TS:15-17 | OK. Mas a frase do medidor usa a cor da **barra** como texto (`web/medidor.tsx:6,22`, via `base/estado.ts:7`), enquanto `linha-item.tsx:9` usa `warnText`. O artboard faz o mesmo que o medidor (#9A6B00 em "Perto do limite", `web-orc-dados`). O contraste passa (4,69:1), por pouco | baixa |
| Erro: texto / fundo / barra e botão | #410002 / #FFDAD6 / #BA1A1A (DEC:23) | TS:18,20,21 | OK | — |
| Texto sobre botão destrutivo | não definido (cv:estados-botoes-campos usa `#fff` literal) | `onError` #FFFFFF, TS:19 | FALTA NA IDENTIDADE | baixa |
| "No limite do planejado" | azul de ação (DEC:25, PAD:19) | `base/estado.ts:6`, `linha-item.tsx:8` | OK | — |
| Snackbar: fundo / texto | #2F3033 / claro (DEC:36), #F1F0F4 (idCSS:37) | TS:22-23 | OK | — |
| Ação do snackbar | #ADC6FF (idCSS:38) | TS:24 | OK. Não aparece na tabela da DEC | baixa |
| Info (banner azul claro) | "info (azul claro)" (DEC:54), **sem valor nem token**. cv:estados-outros e cv:componentes usam `--md-selected`/`--md-on-selected` | Não há token `info`. `.mo-banner--info` reaproveita `selected` (BASE:39) | FALTA NO CÓDIGO (token semântico) e FALTA NA IDENTIDADE (valor). Visualmente bate com o canvas | baixa |
| Foco | `--state-focus-width` 2px em `--md-action` (cv:estados-botoes-campos; idCSS:89-90) | TS:98-99; BASE:16,27 e outras 22 regras | OK | — |
| Marca: amarelo | #FFE600 (DEC:7, idCSS:12) | TS:52, CSS:4 | OK | — |
| Marca: tinta e azul | `--md-brand-ink` #191C20, `--md-brand-blue` #0058BE (idCSS:13-14) | não existem. Hex fixo em `web/navegacao-principal.tsx:12-14`; `--md-text`/`--md-action` na entrada (BASE:409-410) | FALTA NO CÓDIGO (provoca o E2) | **alta** |
| Fundo escurecido (scrim) | rgba(25,28,32,.32) nos artboards (`web-sair`, `web-lanc-*`), sem token | fixo em BASE:67, BASE:87, `native/dialogo.tsx:36`, `native/formulario-container.tsx:37`, `native/select.tsx:63` | FALTA NOS DOIS | baixa |

### 1.2 Tema escuro (proposta ESC:7-25)

| Item | Identidade (ESC) | Código (TS) | Status | Grav. |
|---|---|---|---|---|
| action / onAction | #ADC6FF / #002E6B | TS:28-29 | OK | — |
| text / textMuted | #E2E2E9 / #C4C6D0 | TS:30-31 | OK | — |
| surface / card / line / field | #111318 / #1B1C20 / #44474E / #282A2F | TS:32-35 | OK | — |
| selected / onSelected | #00458F / #D8E2FF | TS:36-37 | OK | — |
| success | #81C784 | TS:38 | OK | — |
| warnText / warnBar / warnBg | #FFD966 / #FFD966 / #3D3000 | TS:39-41 | OK | — |
| error / errorText / errorBg | #FFB4AB / #FFDAD6 / #93000A | TS:42,44,45 | OK | — |
| onError | não existe | #690005 (TS:43) | FALTA NA IDENTIDADE | baixa |
| snackbar / snackbarText | #E2E2E9 / #2F3033 | TS:46-47 | OK | — |
| snackbarAction | não existe (ESC e a regra `.dark` dos canvases não trazem) | #0058BE (TS:48) | FALTA NA IDENTIDADE | baixa |
| Marca no escuro | "não muda" (ESC:28) | a entrada muda: tinta → #E2E2E9, aba → #ADC6FF (BASE:409-410) | DIFERENTE | **alta** |
| Sombras no escuro | "somem" (ESC:30) | o bloco escuro (CSS:80-127) só troca cores; `--elevation-1/2` continuam valendo | DIFERENTE | baixa |
| Status da paleta | "proposta a validar" (ESC:3) × "contraste validado" (cv:tema-escuro) | aplicada quando a pessoa escolhe Escuro/Sistema (`src/app/layout.tsx:15`) | Identidade inconsistente (E4) | média |

### 1.3 `idCSS` × `CSS` do código (diferenças de arquivo)

| Variável | idCSS | CSS do código | Status |
|---|---|---|---|
| `--font-family` | `"Manrope", "Segoe UI", sans-serif` (65) | `var(--font-manrope), "Segoe UI", sans-serif` (3) | equivalente (next/font) |
| `@font-face` | `url("fonts/Manrope-VariableFont_wght.ttf")` (1-7), pasta que não existe em `design-system-canvas/` | `next/font/local` em `src/app/layout.tsx:8-13` | caminho quebrado na identidade (baixa) |
| `--md-brand-ink`, `--md-brand-blue` | 13-14 | ausentes | FALTA NO CÓDIGO (alta, ver E2) |
| `--md-on-error` | ausente | 20 (claro), 96 (escuro) | FALTA NA IDENTIDADE |
| Tema escuro | ausente ("pendente", 9) | CSS:80-127 (`[data-theme="dark"]` e `prefers-color-scheme`) | FALTA NA IDENTIDADE (o arquivo de tokens não traz o escuro) |
| `--bottom-bar-height` 76 | ausente | 69 | FALTA NA IDENTIDADE (o artboard do app usa 76, `telas-app/*`) |
| `--content-max-width` 960 | ausente | 70 | FALTA NA IDENTIDADE |
| `--entrada-largura` 400 | ausente (os artboards usam 400, `web-entrar` etc.) | 71, **não gerado por css.ts** | FALTA NA IDENTIDADE + E1 |
| Demais (espaço, raio, elevação, tipo, movimento, estados, grade) | 40-107 | 26-77 | OK, valores iguais |

---

## 2. Tipografia

| Item | Identidade (fonte) | Código | Status | Grav. |
|---|---|---|---|---|
| Família | Manrope em tudo (DEC:28; pendente de confirmação, DEC:74) | `--font-family` CSS:3; fonte variável 200-800 em `layout.tsx:8-13` | OK | — |
| Pesos | os canvases e artboards usam 400/500/700/800 | `typography.weights` TS:72 (400/500/700/800). No CSS os pesos são literais (`font-weight: 800` etc. em BASE, 60+ vezes), sem variável | FALTA NO CÓDIGO (variáveis de peso no CSS) | baixa |
| Peso do título 28/32 | cv:tokens mostra 700; os artboards usam 800 (`web-orc-dados` "Orçamento · novembro") | 800 (BASE:113) | identidade inconsistente; o código segue o artboard | baixa |
| Display web 56/60 | DEC:29; ab `web-resumo-*` 56/60, -0.04em | TS:65; BASE:128,258-259 com -0.04em | OK | — |
| Display app 40/44 | DEC:29 | TS:66; BASE:128 | OK | — |
| Título 28/32 | DEC:29 | TS:67; BASE:234-235 (desktop) | OK | — |
| Título médio 20/24 | ausente da DEC (só em idCSS:69) | TS:68; BASE:69,113,157 | FALTA NA IDENTIDADE (na decisão escrita) | baixa |
| Corpo 16/24 · apoio 14/20 · legenda 12/16 | DEC:29 | TS:69-71 | OK | — |
| Tamanhos fora da escala nos artboards | — | ab: 13px (41×, 18 arquivos), 15px (16×), 18px (34×, marca da barra), 26px (27×, título das subpáginas de Ajustes), 44/48 (frase da entrada), 17px, 72px (404) | DIFERENTE: o artboard diverge da decisão | média |
| Título das subpáginas de Ajustes | ab `web-ajustes-*`: 26px, -0.02em | `.mo-ajustes__pagina h2` 20/24 (BASE:326) | DIFERENTE | média |
| Frase da entrada (desktop) | ab `web-entrar`: 44/48, -0.03em | display-md 40/44, sem letter-spacing (BASE:429-430) | DIFERENTE | média |
| Marca na barra lateral | ab: 18px/800 | 18px/24px fixos (BASE:97) | OK no valor, fora de token | baixa |
| Letter-spacing | ab: -0.02em (títulos), -0.03em (entrada), -0.04em (saldo); cv: .08em (sobretítulos) | -0.02em (BASE:113,240), -0.04em (BASE:128), 0.04em (BASE:324, `.mo-ajustes__titulo`, maiúsculas) | FALTA NOS DOIS (sem token). 0.04em não aparece na identidade | baixa |
| Alturas de linha | a decisão define pares; os artboards quase não declaram `line-height` (só 48, 60 e 72) | 28 declarações em BASE; botão, chip, item de navegação e linha herdam `normal` | DIFERENTE (parcial) | baixa |
| Dígitos tabulares | "em todos os valores de tabela" (MIC:31); "colunas alinhadas" (DEC:30); nenhum artboard usa `tabular-nums` | `font-variant-numeric: tabular-nums` em BASE:128,137,144,152,163,180,281,311. Falta em `.imp-tbl` (GLOB:52-53) e `.mo-ajustes__tabela` (BASE:332-335) | OK, com lacunas | baixa |
| Números de tabela 12px | DEC:30 | `.mo-tabela-meses` caption-size (BASE:180). `.mo-tabela` genérica sem tamanho, herda 16 (BASE:278) | DIFERENTE em `.mo-tabela` | baixa |

---

## 3. Espaço, raio, sombra e borda

| Item | Identidade (fonte) | Código | Status | Grav. |
|---|---|---|---|---|
| Escala de espaço 4·8·12·16·24·32·48 | LEIA-ME:15; idCSS:41-47; cv:tokens | TS:57; CSS:26-32 | OK | — |
| Passos 20 / 40 / 56 | os artboards usam 40 (margem), 48 (entrada) e padding 2 px (badge) | 40 só como `--grid-margin-desktop`; fixos: 2px (BASE:154), 92px (FAB, BASE:74 = 76+16), 36px (BASE:115), 40px (BASE:112,292; GLOB:57), 44px (BASE:119; GLOB:76), 20px (BASE:172) | FALTA NO CÓDIGO (sem `--space-5/10`; valores fixos) | baixa |
| Cartão app 16 | DEC:33 | `--radius-xl` (TS:60) | OK | — |
| Cartão web 20 | DEC:33; ab: 20px (46×). 16px aparece em `web-resumo-*` e `web-ano-*` (19×), então o próprio artboard mistura | só `.mo-bloco-saldo` usa 20 (BASE:123). `.mo-total` (133), `.mo-grupo` (140), `.mo-cartao-vazio` (156), `.mo-tabela-meses-wrapper` (179) e `.mo-skeleton--cartao` (108) usam 16 também no desktop; não há troca a partir de 720 | DIFERENTE | média |
| Campos e botões 14 | DEC:34 | `--radius-lg` (BASE:5,23,81) | OK | — |
| Chips de filtro 12 | DEC:34; cv:estados 12px | `.mo-chip` `--radius-md` 12 (BASE:55) | OK. O artboard usa **10px** no seletor segmentado (`web-orc-*`, `web-categorias`, 25×) | baixa (o artboard diverge) |
| Sheet 28 + puxador | DEC:35 | nativo OK (`native/formulario-container.tsx:38-39`). No web estreito (PWA), `.mo-formulario--folha` não tem raio superior nem puxador (BASE:92-93) | DIFERENTE (web/PWA) | média |
| Diálogo | ab: raio 28, largura 440 (`web-sair`, `web-orc-arquivar`) | `--radius-sheet` e 440 fixo (BASE:68) | OK no valor; 440 fora de token | baixa |
| Snackbar 14 | DEC:36 | BASE:45 | OK | — |
| FAB | cv:estados-outros: raio 16, `--elevation-fab` | `border-radius: 16px` fixo (BASE:75; `native/fab.tsx:28`), em vez de `--radius-xl` | OK no valor, fora de token | baixa |
| Alvo de toque 48 | DEC:37 | botão 48 (BASE:5); botão-ícone 48 (BASE:380); seta do mês 36×36 (BASE:115); sino 40×40 (BASE:292); botões do cabeçalho 44 (BASE:119) | DIFERENTE no celular (36 e 40 < 48) | média |
| Altura do campo | cv:estados-botoes-campos 48; ab: 52 (entrada), 48 e 46 (painéis) | 52 (BASE:23,81; nativos 52) | DIFERENTE (a identidade também é inconsistente) | baixa |
| Elevação 1 / 2 / FAB | idCSS:60-62; ab `0 1px 2px rgba(25,28,32,.06)` (56×), `0 8px 24px …16` | TS:81-83 | OK | — |
| Espessura de borda | linha 1px, contorno 1,5px, foco 2px (cv:estados) | 1px, 1.5px (BASE:12,28,85; GLOB:80), foco `--state-focus-width` | FALTA NOS DOIS (sem token de borda); valores coerentes | baixa |

---

## 4. Ícones

| Item | Identidade | Código | Status | Grav. |
|---|---|---|---|---|
| Conjunto | Material Icons **filled**, 24×24, sem traço (ICO:6; cv:icones "MATERIAL ICONS FILLED · 24 PX") | `icons-paths.ts:1` (filled); `fill: currentColor` (BASE:104,106) | OK | — |
| Caminhos | 16 ícones em cv:icones | `icones.mjs`: **os 16 são idênticos** | OK | — |
| Ícones só no código | ICO:35-45 lista edit, add, search, close, filter_list, logout, more_vert, expand_more/less, arrow_upward/downward (ausentes do canvas). `visibility` e `visibility_off` não estão nem no ICO nem no canvas | `icons-paths.ts:18-19` (olho do saldo, `resumo-tela.tsx:104`) | FALTA NA IDENTIDADE (catálogo e canvas) | baixa |
| Tamanhos 24 (navegação/botões) e 20 (linhas) | ICO:8 | `.mo-icone { width: var(--icone-tamanho, 24px) }` (BASE:106) sobrepõe o atributo `width={tamanho}` de `web/icone.tsx:10-11`. `tamanho={20}` em `src/components/resumo-tela.tsx:104,112` **não tem efeito**: renderiza 24 | DIFERENTE | média |
| Cor | sempre a cor do texto da área (ICO:9) | `currentColor` | OK | — |
| Seta "›" em Categorias | — | caractere de texto em vez de `expand_more` (GLOB:101-107) | DIFERENTE (fora do conjunto) | baixa |

---

## 5. Grade e larguras

| Item | Identidade (fonte) | Código | Status | Grav. |
|---|---|---|---|---|
| Ponto de quebra 720 | DEC:41; idCSS:96 | TS:105; media queries com 720/719 fixos (BASE:91,221,340,424), o que é inevitável em CSS | OK | — |
| Barra lateral 240 | LEIA-ME:16; cv:grid; ab 240 (30 arquivos) | TS:106; BASE:96,224 | OK | — |
| Menu interno de Ajustes | ab `web-ajustes-*`: 250px, fundo `surface` | `.mo-ajustes__menu { width: var(--sidebar-width) }` = 240 (BASE:342) | DIFERENTE | baixa |
| Painel lateral de formulário 460 | DEC:48; LEIA-ME:17; ab 460 (`web-lanc-registrar`, `web-orc-novo-item`…) | `.mo-formulario { width: 460px }` (BASE:88), fixo, sem token | OK no valor; FALTA token | baixa |
| Painel genérico (`Painel`: Alertas, Semana) | ab `web-resumo-alertas`: **popover** de 360px, `right:40 top:92`, raio 20, `elevation-2` | `.mo-painel { max-width: calc(var(--content-max-width) / 2) }` = **480px**, altura total (BASE:299; `resumo-tela.tsx:219,232`) | DIFERENTE (nem 460 nem 360) | média |
| Conteúdo máximo | DEC:41: "1280 px no artboard"; cv:grid: 1280 − 240 − 2×40 = **960 úteis** | `contentMaxWidth: 960` (TS:108), mas `.mo-shell__conteudo { max-width: none }` (BASE:247). O conteúdo cresce sem limite em telas > 1280; o token só serve para o painel (/2) | DIFERENTE (o token existe e não limita o conteúdo); FALTA NA IDENTIDADE (regra para telas > 1280) | média |
| Entrada 400 | ab 400 (`web-entrar`, `web-criar-conta`…) | TS:109; BASE:414 (ver E1) | OK, com risco E1 | alta (E1) |
| Painel de marca da entrada | ab: coluna de 560px, fundo `field`, padding 48 | `.mo-entrada__marca-bloco { flex: 1 }`, sem fundo (BASE:426) | DIFERENTE | média |
| Colunas 4 / 12 | idCSS:100,105 | TS:110-111; BASE:206,253 | OK | — |
| Margens 16 / 40 | idCSS:101,106; ab `padding:32px 40px` (27 arquivos) | BASE:208,249; topo 32 (BASE:251) | OK | — |
| Gutters 16 / 24 | idCSS:102,107 | BASE:207,254 | OK | — |
| Barra inferior | DEC:40 (5 abas); app artboard `height:76px` | `bottomBarHeight: 76` (TS:107; BASE:213); FAB em `bottom: 92px` fixo (BASE:74) em vez de `calc(var(--bottom-bar-height) + var(--space-4))` | OK no valor; FALTA token na identidade | baixa |
| Diálogo 440 | ab 440 | BASE:68 | OK | — |
| Filtros | ab: campos de 360 (`web-lanc-lista`), selects de 240 | 360 (BASE:275), 240 fixo (BASE:295) | OK no valor, fora de token | baixa |

---

## 6. Movimento

| Item | Identidade | Código | Status | Grav. |
|---|---|---|---|---|
| Durações 150 / 200 / 300 | idCSS:75-77 | TS:88-90; CSS:58-60 | OK | — |
| Curva | `cubic-bezier(0.2, 0, 0, 1)` (idCSS:78) | TS:91 | OK | — |
| Reduzir movimento (web) | durações a 0 (idCSS:81-83) | CSS:130-136 zera os três. A única transição real (`.mo-botao`, BASE:7) usa `--motion-fast`, então **vai a 0 de fato**. BASE:317-319 e 433-435 desligam transições que nem existem (painel, formulário e diálogo não animam) | OK | — |
| Reduzir movimento (nativo) | mesma regra | sem tratamento; `Modal animationType` fixo (E5) | FALTA NO CÓDIGO | média |
| Uso dos tokens | — | `--motion-base` e `--motion-slow` não são usados em lugar nenhum; painel e diálogo aparecem sem transição | baixa (a decisão não exige animação) | baixa |
| Pressionado `scale(.98)` | idCSS:88 | BASE:15 (continua com reduzir movimento, mas sem duração) | OK | — |

---

## 7. Contraste (WCAG 2.x, luminância relativa)

Script: `scripts/etapa2/contraste.mjs`; tabela completa (84 linhas) em `scripts/etapa2/contraste-saida.md`. Mínimos: 4,5:1 para texto e 3:1 para foco e componentes.

### 7.1 Texto

| Par | Claro | Escuro | Status |
|---|---|---|---|
| text / surface | 16,27 | 14,41 | OK |
| text / card | 17,10 | 13,20 | OK |
| text / field | 14,76 | 11,14 | OK |
| textMuted / surface | 8,88 | 10,91 | OK |
| textMuted / card | 9,33 | 10,00 | OK |
| textMuted / field | 8,06 | 8,43 | OK |
| action / surface | 6,37 | 10,88 | OK |
| action / card | 6,69 | 9,97 | OK |
| action / field | 5,77 | 8,41 | OK |
| onAction / action | 6,69 | 7,67 | OK |
| onError / error | 6,46 | 7,72 | OK |
| success / card | 5,13 | 8,46 | OK |
| success / surface | 4,88 | 9,23 | OK (no claro, perto do limite) |
| warnText / card | 7,98 | 12,46 | OK |
| **warnBar / card** (frase do medidor) | **4,69** | 12,46 | OK, por pouco: margem de 0,19 |
| warnText / warnBg | 7,17 | 9,48 | OK |
| error / card | 6,46 | 10,03 | OK |
| error / surface | 6,15 | 10,94 | OK |
| error / field | 5,58 | 8,46 | OK |
| errorText / errorBg | 13,26 | 7,24 | OK |
| text / errorBg (linha com erro na importação) | 13,23 | 7,26 | OK |
| onSelected / selected (inclui banner info) | 13,28 | 7,23 | OK |
| snackbarText / snackbar | 11,63 | 10,24 | OK |
| snackbarAction / snackbar | 7,73 | 5,19 | OK |

Nenhum par de texto fica abaixo de 4,5:1. Os pares do teste `tests/contraste.test.ts` são um subconjunto destes. O teste não cobre `warnBar` como texto, nem `textMuted/field`, `error/card`, `action/card` e `snackbarAction`.

### 7.2 Foco e componentes (3:1)

| Par | Claro | Escuro | Status |
|---|---|---|---|
| foco action / surface | 6,37 | 10,88 | OK |
| foco action / card | 6,69 | 9,97 | OK |
| foco action / field (anel interno) | 5,77 | 8,41 | OK |
| foco action / selected | 5,20 | 5,47 | OK |
| foco action / errorBg · warnBg | 5,18 · 6,01 | 5,48 · 7,59 | OK |
| foco snackbarAction / snackbar | 7,73 | 5,19 | OK |
| borda de erro / field | 5,58 | 8,46 | OK |
| barra warnBar / line | 3,76 | 6,81 | OK |
| barra success / line | 4,11 | 4,62 | OK |
| barra action / line · error / line | 5,36 · 5,18 | 5,45 · 5,48 | OK |
| **limite do campo: field / card** | **1,16** | **1,19** | FALHA (campo sem borda) |
| **limite do campo: field / surface** | **1,10** | **1,29** | FALHA |
| **marca no escuro: text / amarelo** | — | **1,02** | FALHA (E2) |
| **marca no escuro: action / amarelo** | — | **1,35** | FALHA (E2) |

Notas:
- **Limite do campo** (média): o campo sem borda depende da diferença de fundo, de 1,1 a 1,3:1. O rótulo sempre visível atenua o problema, mas o WCAG 1.4.11 pede 3:1 para o indicador visual que identifica o componente. Vale também para o artboard. É uma decisão de identidade a revisar, não um desvio do código.
- **Foco invisível no campo de arquivo** (alta): `.file-field input` fica recortado em 1 px (GLOB:66-72), e nem `.file-field` nem `.outline` têm `:focus-within` ou `:focus-visible`. Quem navega por teclado em Importar planilha e Importar fatura não vê onde está o foco (WCAG 2.4.7; DEC:69 "Foco visível em todos os controles").
- `.mo-fab` não tem regra de `:focus-visible` (BASE:73-77). O contorno padrão do navegador sobre o azul tem contraste incerto (baixa, porque o FAB não aparece no web).

---

## 8. Tokens: identidade × código

**Existem na identidade e faltam no código**
- `--md-brand-ink`, `--md-brand-blue` (idCSS:13-14). **Alta**, por causa do E2.
- Token semântico de **info** (DEC:54 cita o banner info, sem valor). Baixa.
- Remoção das sombras no escuro (ESC:30). Baixa.
- Reduzir movimento no nativo (idCSS:81-83, aplicado só no web). Média.

**Existem no código e faltam na identidade**
- `onError` claro #FFFFFF / escuro #690005 (TS:19,43).
- `snackbarAction` no escuro, #0058BE (TS:48).
- `grid.bottomBarHeight` 76, `grid.contentMaxWidth` 960, `grid.entradaLargura` 400 (TS:107-109).
- `titleMd` 20/24 (TS:68): está em idCSS, mas não na DEC.
- `typography.weights` (TS:72): a identidade não define a escala de pesos por papel.
- Ícones `visibility`, `visibility_off` (`icons-paths.ts:18-19`) e mais 11 que estão no ICO, mas não no canvas.

**Faltam nos dois (valores repetidos sem token)**
- Scrim rgba(25,28,32,.32); letter-spacing (-0.02 / -0.03 / -0.04em); espessuras de borda (1 / 1,5px); larguras de componente (painel 460, diálogo 440, filtro 360/240); puxador 32×4; altura do controle (48/52/44); passos de espaço 2 / 20 / 40.

---

## 9. Valores fixos fora de `tokens.ts` (deveriam ser tokens)

A varredura completa (com ruído de `100%`) está em `scripts/etapa2/varrer-saida.txt`. Abaixo, só os que importam, agrupados por arquivo.

**`packages/design-system/src/web/base.css`**
- Alturas de controle: 48px (5, 148, 160, 302, 352, 358, 380), 52px (23, 81), 44px (119), 56px (74, 166), 40px (112, 292), 36px (115).
- Larguras: 440px (68), 460px (88), 420px (158), 360px (275), 240px (295), `calc(var(--content-max-width) / 2)` = 480 (299).
- Raio fixo: 16px (75).
- FAB: `bottom: 92px` (74).
- Scrim: `rgba(25, 28, 32, 0.32)` (67, 87).
- Marca da barra: `gap 12px; padding 0 8px 16px; font-size 18px; line-height 24px` (97).
- Tamanhos de fonte: 22px (115), 20px (172).
- Ícones: 24px (104, 106), checkbox 20px (64).
- Bordas: 1.5px (12, 28, 85); 1px (96, 146, 148, 160, 166, 181, 215, 226, 280, 305, 334).
- Trilha do medidor 8px (34); badge 2px (154).
- Letter-spacing: -0.02em (113, 240), -0.04em (128), 0.04em (324).
- Media queries 719/720px (91, 221, 340, 424). Aceitável.

**`packages/design-system/src/web/navegacao-principal.tsx`**
- `#191c20` (12, 13), `#0058be` (14). Deveriam ser `--md-brand-ink` e `--md-brand-blue`.

**`src/app/globals.css`**
- 180px (42, 50); `min-height: 40px` (57); `height: 44px` (76); 1.5px (80); 1px (53, 68, 69).

**`src/components/import-planilha-panel.tsx`** (estilo inline com número em vez de `var(--space-*)`)
- `marginTop: 16` (182); `marginBottom: 8` (219, 383); `gap: 8, marginBottom: 8` (224); `marginBottom: 12` (313, 391, 477); `8px, 12px` (445); `marginTop: 12` (523, 557); `marginTop: 8` (597).

**`src/components/import-pdf-panel.tsx`**
- `marginTop: 16` (35); `marginTop: 12` (79, 175); `marginTop: 8` (208).

**`packages/design-system/src/native/*`**
- `botao.tsx:43` height 48.
- `campo.tsx:58` e `campo-moeda.tsx:37` height 52.
- `checkbox.tsx:25` 20×20, raio 4.
- `dialogo.tsx:36-43` scrim, maxWidth 440, height 48.
- `fab.tsx:25-28` bottom 92, height 56, raio 16.
- `formulario-container.tsx:37-44` scrim, puxador 32×4, raio 4, height 48.
- `medidor.tsx:25` height 8.
- `modulos/cabecalho-sheet.tsx:11` 32×4.
- `modulos/cabecalho-tela.tsx:28-30` height 56, 40×40, fontSize 22.
- `modulos/linha-ajuste.tsx:11,17` minHeight 56, fontSize 20.
- `modulos/linha-item.tsx:13`, `linha-lancamento.tsx:26` e `grupo-com-medidor.tsx:13` minHeight 48.
- `navegacao-principal.tsx:29` height 76 (já existe `grid.bottomBarHeight`).
- `select.tsx:60-66` height 52, scrim, minHeight 48.

**`packages/design-system/src/base/*` e `src/modulos/*`** (código órfão, E3): 13 variáveis inexistentes e números fixos (`maxWidth: 400/420`, `fontSize: 13/14/16/20/22/24`, `width: 140/96/36`, `156px`). Recomendação: apagar ou isolar.

---

## 10. Resumo por gravidade

**Alta**
1. E2: no escuro, o símbolo da marca some na entrada (1,02:1). Faltam `--md-brand-ink` e `--md-brand-blue`. BASE:409-410.
2. E1: `tokens.css` não bate com `css.ts` (`--entrada-largura`). O teste de sincronia falha, e `gen:css` quebraria a largura da entrada.
3. Foco invisível no campo de arquivo (GLOB:66-83).

**Média**
- Painel genérico com 480px (BASE:299); o artboard de Alertas é um popover de 360.
- Cartões web com raio 16 em vez de 20 (BASE:108, 133, 140, 156, 179).
- Sheet do web estreito sem raio 28 e sem puxador (BASE:92-93).
- `tamanho` do ícone ignorado pelo CSS (BASE:106).
- O conteúdo não usa a largura máxima de 960 (BASE:247).
- Reduzir movimento ausente no nativo.
- Alvos de 36 e 40 px no celular.
- Tamanhos de fonte dos artboards fora da escala (26, 44/48, 13, 15, 18), com divergência no título das subpáginas de Ajustes e na frase da entrada.
- Painel de marca da entrada (560 com fundo `field`) não implementado.
- Limite visual do campo de 1,1 a 1,3:1.
- Tema escuro da identidade contraditório (E4).
- Código órfão com variáveis inexistentes (E3).

**Baixa**: o restante das tabelas (tokens sem par, valores fixos, letter-spacing, pesos, linhas da tabela do Ano, raio 10 do seletor no artboard, menu de Ajustes com 250).
