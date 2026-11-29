# Etapa 4 · Telas · Orçamento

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
