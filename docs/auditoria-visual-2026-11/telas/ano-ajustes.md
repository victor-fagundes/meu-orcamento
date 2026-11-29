# Etapa 4 · Telas Ano e Ajustes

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
