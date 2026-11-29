# Etapa 4 · Tela Resumo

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
