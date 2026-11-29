# Etapa 3 · Componentes do design system

Data: 2026-11-28. Somente leitura em `src/` e `packages/`. Tudo o que foi criado está em `auditoria-visual/`.

## Como foi feito

- **Galeria isolada:** `auditoria-visual/galeria/` (`index.html`, `main.tsx`, `vite.config.mjs`). Ela importa os componentes de `packages/design-system/src/web.ts`, os estilos `core/tokens.css` e `web/base.css`, e a fonte `packages/design-system/fonts/Manrope-VariableFont_wght.ttf`. A fonte foi carregada e confirmada com o status `loaded`.
- **Tema escuro:** o design system usa o atributo `data-theme="dark"` no `<html>` (`ThemeProvider`, `tokens.css`). Na galeria, `?tema=escuro` grava esse atributo antes da página aparecer. `?so=<id>` abre uma seção sozinha. As sobreposições (diálogo, painéis, shell) só aparecem nesse modo.
- **Captura:** `auditoria-visual/scripts/capturar-galeria.mjs` usa Playwright com o Chrome do sistema, `deviceScaleFactor` 1 e movimento reduzido. Os estados de cada alvo `[data-alvo]` saem assim:
  - passar o mouse: `page.hover`;
  - foco pelo teclado: `Tab` até o alvo, que foi alcançado em todos;
  - pressionado: `mouse.down` sem soltar.

  Foram 270 PNGs em `auditoria-visual/capturas/site/componentes/<componente>-<estado>-<tema>-<largura>.png`.
- **Medições auxiliares:** `scripts/medir-galeria.mjs` (estilos computados e transbordo da barra inferior) e `scripts/medir-fonte.mjs`.
- **Referências:** `capturas/referencia/design-system-canvas/*.png`, `telas-web/*.png` (1280) e `telas-app/*.png` (390). Valores exatos foram extraídos dos `.dc.html` com grep.

Abaixo, `REF/` = `auditoria-visual/capturas/referencia/` e `SITE/` = `auditoria-visual/capturas/site/componentes/`.

## Componentes cobertos e estados capturados

Larguras e temas: 1280 px em claro e escuro em todos. 390 px em claro e escuro nos componentes que mudam com a largura ou podem quebrar: campo, chips, medidor, banner, snackbar, cabeçalho, bloco de saldo, grade de totais, grupo, linha de lançamento, cartão vazio, rodapé, tabela, tabela de meses, shell, diálogo, formulário e painel.

| Componente (export de `web.ts`) | Estados capturados |
|---|---|
| Icone | 36 ícones, 24 px decorativo e 20 px com rótulo |
| Botao: primario, secundario, texto, destrutivo | padrão, hover, foco, pressionado, desativado, carregando, texto longo (largura do conteúdo), largura total |
| BotaoIcone | padrão, hover, foco, pressionado, desativado |
| Campo | vazio com placeholder, preenchido, erro com frase, inválido sem frase, desativado, valor longo (corte), rótulo e erro longos (quebra), hover, foco |
| CampoMoeda (não há CampoNumero) | vazio, com valor, erro, desativado, valor grande, hover, foco |
| CampoData | com data, vazio, erro, desativado, hover, foco |
| CampoBusca | vazio, com texto, hover, foco |
| Select | placeholder, com valor, erro, desativado, opção longa, hover, foco |
| Chips | selecionado e não selecionado, curto, longo (quebra), hover, foco, pressionado |
| Checkbox | desmarcado, marcado, desativado, rótulo longo, hover, foco |
| Switch | desligado, ligado, desativado, hover, foco, pressionado |
| Medidor | ok, no limite, atenção, estourou (>100%), sem plano |
| Banner | info, atenção, erro, texto longo |
| Snackbar | com Desfazer, sucesso sem ação, texto longo, hover, foco e pressionado do Desfazer |
| Skeleton | bloco, linha, cartão |
| EstadoErro | padrão, hover, foco, pressionado do botão |
| Fab | web devolve `null`, conforme a decisão §5 |
| Avatar | só iniciais, com nome, nome longo |
| MenuAcoes | fechado, hover, foco, pressionado, aberto, confirmação destrutiva |
| CabecalhoTela | com setas, mês no título sem setas, voltar, título longo, hover, foco, pressionado |
| BlocoSaldo | 87% atenção, ocultado, 40% sem olho, estourou negativo, sem plano, valor muito grande |
| GradeTotais | estática, botões, ocultado, planejado nulo, valores longos, hover, foco, pressionado |
| GrupoComMedidor | aberto com LinhaItem, fechado, perto do limite, estourou, dentro, ocultado, nome longo, hover, foco, pressionado |
| LinhaItem | dentro, no limite, atenção, estourou, sem plano, ocultado, nome longo, hover, foco, pressionado |
| LinhaLancamento | botão, com selo de fatura, sem abrir (div), ocultado, texto longo, hover, foco, pressionado |
| CartaoVazio | com ação, sem ação, hover, foco, pressionado |
| LinhaAjuste | simples, com apoio, atual, rótulo longo, destrutivo, hover, foco, pressionado |
| RodapeAcoes | padrão, destrutivo, principal desativado, hover, foco, pressionado |
| CabecalhoSheet | com e sem subtítulo |
| Tabela | linha selecionada, texto longo, hover, foco, pressionado de linha |
| TabelaMeses | mês ativo, níveis tipo/categoria/item/sobra, ocultado, rolagem em 390 |
| GraficoSemanas | padrão com semanas zeradas |
| NavegacaoPrincipal | solta (hover, foco, pressionado) e dentro do ShellApp: lateral em 1280 e barra inferior em 390 |
| ShellApp | 1280 e 390, claro e escuro |
| Dialogo | destrutivo (1280 e 390), primário com conteúdo e confirmar desativado |
| FormularioContainer | painel lateral (1280 e 390), folha na estreita (390), encaixado com salvar desativado |
| Painel | 1280 e 390 |

### Peças pedidas e o que existe

| Peça | Situação |
|---|---|
| Avatar | **Existe** no DS (`web/avatar.tsx`). Capturado. |
| MenuAcoes | **Existe** no DS (`web/menu-acoes.tsx`). Capturado. |
| Abas | **Não existe no DS.** O seletor de tipo usa `Chips`, e o menu de Ajustes está em `src/components/ajustes-moldura.tsx` (`mo-ajustes__menu`). |
| Seletor de mês | **Não existe como componente.** Faz parte de `CabecalhoTela` (`navegacaoMes`). O seletor de ano fica em `src/components/ano-tela.tsx` (`mo-ano__ano`). |
| Cartões (genérico) | **Não existe no DS.** Cada módulo tem seu próprio cartão (`mo-total`, `mo-grupo`, `mo-cartao-vazio`, `mo-bloco-saldo`). |
| Selos | **Não existe no DS.** Só há `mo-linha__badge`, dentro de LinhaLancamento. Os selos "Em curso" e "Planejado" do Ano não aparecem no código web. |
| Máscara de valores | **Não existe como componente.** É a prop `ocultado` dos módulos ("R$ •••••"). |
| Folha de baixo | **Não existe no web como componente próprio.** É a variação `folhaNaEstreita` do FormularioContainer. No nativo existe `native/formulario-container.tsx`. |
| Painel lateral | **Existe:** `Painel` (`web/painel.tsx`) e `FormularioContainer`. |
| Menu lateral | **Existe:** `NavegacaoPrincipal` e `ShellApp`. O submenu de Ajustes está em `src/components/ajustes-moldura.tsx`. |
| CampoNumero | **Não existe no DS.** Só CampoMoeda e `Campo teclado="numerico"`. |

## Diferenças

A gravidade segue o pedido. **Alta** muda a marca ou a leitura. **Média** é perceptível. **Baixa** é detalhe.

### Alta (5)

**A1. GrupoComMedidor repete o nome do grupo.** Afeta todos os estados, 1280 e 390, claro e escuro.
- **Referência:** o nome aparece uma vez, no cabeçalho, com o valor à direita; abaixo vêm a barra e a frase.
- **Código:** o nome aparece no cabeçalho e de novo logo abaixo, porque `Medidor` sempre desenha `mo-medidor__cabecalho`. `base.css` só esconde esse cabeçalho dentro de `.mo-bloco-saldo`. A tela Orçamento usa este módulo (`src/components/orcamento-tela.tsx:289`), então a repetição chega ao produto.
- **Causa:** componente do DS (`web/medidor.tsx` e `base.css`).
- **Capturas:** REF `design-system-canvas/ds-modulos.png` (4) e `telas-web/web-orc-dados.png` · SITE `grupo-com-medidor-padrao-claro-1280.png`.

**A2. A barra inferior de navegação transborda em 390 px.** Afeta NavegacaoPrincipal dentro do ShellApp, claro e escuro.
- **Referência:** as 5 abas cabem na largura. A pílula de seleção fica só em volta do ícone (cerca de 56×32), com o rótulo em negrito embaixo.
- **Código:**
  - A barra tem `scrollWidth` 403 px numa janela de 390. "Ajustes" fica cortado na borda direita: o item vai de x 334 a x 403.
  - O item ativo recebe o fundo selecionado inteiro, com 69 px de altura.
- **Causa:** componente do DS (`.mo-shell__nav .mo-nav__item` com `flex: 1` sem `min-width: 0`, padding de 12 px e rótulo de 12 px que não encolhe).
- **Capturas:** REF `telas-app/resumo.png` e `telas-app/orcamento.png` · SITE `shell-app-padrao-claro-390.png` e `shell-app-padrao-escuro-390.png`.

**A3. A coluna de valores da Tabela fica alinhada à esquerda.** Afeta Tabela em todos os estados e larguras.
- **Referência:** "Valor" e os números ficam alinhados à direita. A decisão §3 pede números com colunas alinhadas.
- **Código:** `text-align: left` medido nas células numéricas. A regra `.mo-tabela th, .mo-tabela td` (especificidade 0,1,1) vence `.mo-tabela__numero` (0,1,0).
- **Causa:** componente do DS (`base.css`).
- **Capturas:** REF `design-system-canvas/ds-web-componentes.png` e `telas-web/web-lanc-lista.png` · SITE `tabela-padrao-claro-1280.png`.

**A4. A confirmação destrutiva do MenuAcoes não diz nada.** Afeta o estado "confirmação".
- **Referência:** a pergunta tem o nome do objeto, "Arquivar Mercado?". A frase explica a consequência, "Ele sai do Orçamento e de novos lançamentos…". O botão é "Arquivar" (MICROCOPY, "Confirmação destrutiva").
- **Código:** título, descrição e botão de confirmar repetem o rótulo da ação, "Arquivar Mercado". Não há ponto de interrogação nem consequência.
- **Causa:** componente do DS (`web/menu-acoes.tsx`). O contrato `AcaoMenu` não tem campos de pergunta e consequência.
- **Capturas:** REF `telas-web/web-orc-arquivar.png` · SITE `menu-acoes-confirmacao-claro-1280.png`.

**A5. GraficoSemanas não segue o artboard.** Afeta o padrão em 1280.
- **Referência:**
  - Cartão com o título "Gasto por semana".
  - Barras verticais com raio.
  - Rótulos "Sem 1 · R$ 3.652,90" e "Sem 3 · —" no eixo.
  - "Média diária: R$ 283,05 em 17 dias" no canto.
- **Código:**
  - Lista de barras horizontais.
  - Um link "Ver detalhes da semana n" abaixo de cada barra.
  - Semanas sem gasto aparecem como "R$ 0,00".
  - A média sai como "Média diária R$ 283,05", sem os dias.
  - Não há cartão nem título visível.
- **Causa:** componente do DS (`web/modulos/grafico-semanas.tsx`).
- **Capturas:** REF `telas-web/web-resumo-dados.png` · SITE `grafico-semanas-padrao-claro-1280.png`.

### Média (24)

| # | Onde (componente · estado · largura · tema) | Referência mostra | Código mostra | Causa | Capturas (REF · SITE) |
|---|---|---|---|---|---|
| M1 | Botao (4 variantes) · carregando · 1280 · ambos | "Carregando…" com a cor cheia da variante | aparência de desativado (opacidade 0,38), porque `loading` vira `disabled` | componente | `ds-estados-botoes-campos.png` · `botao-primario-padrao-claro-1280.png` |
| M2 | Botao · texto longo · 1280 · ambos | `white-space: nowrap` no botão de 48 px | o texto quebra em 3 linhas e sai para cima e para baixo do botão | componente (`.mo-botao` sem nowrap e sem altura mínima) | `ds-estados-botoes-campos.png` · `botao-primario-padrao-claro-1280.png` |
| M3 | Linhas e cartões clicáveis (LinhaAjuste, LinhaItem, LinhaLancamento, GradeTotais com botão, cabeçalho do Grupo, linha da Tabela, item da Nav, Chip, Switch, BotaoIcone, CabecalhoTela) · hover e pressionado · 1280 · ambos | "Cartões e linhas · Hover" escurece (`filter: brightness(.94)`), e o pressionado reduz a escala | nenhuma mudança: as capturas de hover e de pressionado são idênticas byte a byte à do padrão. Só `.mo-botao` tem esses estados | componente (`base.css`) | `ds-estados-botoes-campos.png` · `linha-ajuste-hover-claro-1280.png`, `grade-totais-hover-claro-1280.png` |
| M4 | Chips · padrão · 1280 · ambos | chips de filtro soltos, cada um com fundo de campo, raio 12, padding 8/16, 13 px, espaço de 8 px (e "Realizado / Planejado" no Ano) | controle segmentado: grupo com fundo de campo, chip inativo transparente, padding 8/12, 14 px | componente. Os chips de filtro e o seletor de tipo são o mesmo componente; falta referência de qual vale onde | `ds-componentes.png`, `ds-estados-botoes-campos.png`, `web-ano-dados.png` · `chips-padrao-claro-1280.png` |
| M5 | Chips · curto · 390 · ambos | seletor de tipo com 4 colunas iguais numa linha (`grid repeat(4,1fr)`) | `flex-wrap`: "Anuais" cai para a segunda linha | componente | `ds-modulos.png` (7), `telas-app/orcamento.png` · `chips-padrao-escuro-390.png` |
| M6 | Switch · todos · 1280 · ambos | "Parcelar" à esquerda e um trilho de interruptor à direita | pílula de 48 px com o texto, sem trilho nem botão; ligado só muda a cor de fundo | componente | `web-lanc-registrar.png` · `switch-padrao-claro-1280.png` |
| M7 | CampoBusca · todos · 1280 · ambos | placeholder "Buscar por descrição" dentro do campo, sem rótulo acima e sem botão Limpar | rótulo visível acima e botão "Limpar" sempre visível ao lado | componente | `web-lanc-lista.png` · `campo-busca-padrao-claro-1280.png` |
| M8 | CampoMoeda · valor grande · 1280 · ambos | R$ 1.234,56, com ponto de milhar (MICROCOPY) | "1234567890,12", sem separador | componente (`textoDoCampoMoeda`) | MICROCOPY · `campo-moeda-padrao-claro-1280.png` |
| M9 | Checkbox · rótulo longo · 1280 · ambos | sem referência de checkbox; a caixa deveria manter 20 px | a caixa encolhe (input espremido) quando o rótulo quebra | componente (input sem `flex: none`) | — · `checkbox-padrao-claro-1280.png` |
| M10 | BlocoSaldo · padrão · 1280 e 390 · ambos | frase de apoio acima da barra, 14 px regular, texto secundário | frase abaixo da barra, 12 px em negrito, na cor do estado (âmbar, verde ou vermelho) | componente (reaproveita Medidor) | `web-resumo-dados.png`, `telas-app/resumo.png` · `bloco-saldo-padrao-claro-1280.png` |
| M11 | BlocoSaldo e GradeTotais · valor grande · 1280 e 390 · ambos | "R$ 8.200" sempre numa linha | "R$" sozinho numa linha e o número na seguinte | componente (sem `white-space: nowrap` no valor) | `telas-app/resumo.png` · `bloco-saldo-padrao-claro-1280.png`, `grade-totais-padrao-escuro-390.png` |
| M12 | GrupoComMedidor e LinhaItem · valores · 1280 · ambos | "R$ 2.100 / R$ 2.100", sem centavos | "R$ 2.100,00 / R$ 2.100,00" | componente (usa `formatarBRL`, não `formatarBRLInteiro`) | `web-orc-dados.png`, `ds-modulos.png` (4) · `grupo-com-medidor-padrao-claro-1280.png` |
| M13 | LinhaLancamento · botão e div · 1280 e 390 · ambos | descrição e valor em 16 px em negrito, iguais em todas as linhas | versão botão em 13,33 px (padrão do navegador para `<button>`, fora da escala); versão div em 16 px e mais larga que o cartão, com o valor cortado ("R$ 32,5") | componente (`.mo-linha` sem `font-size` nem `box-sizing`) | `ds-modulos.png` (6) · `linha-lancamento-padrao-claro-1280.png` |
| M14 | Tabela · padrão · 1280 · ambos | cabeçalho com fundo de campo, rótulos em 12 px no tom secundário, células em 12–13 px, sem legenda visível | cabeçalho branco em 16 px em negrito, células em 16 px, legenda "Lançamentos de novembro" visível. O foco da linha só mostra traços em cima e embaixo | componente | `ds-web-componentes.png`, `web-lanc-lista.png` · `tabela-padrao-claro-1280.png`, `tabela-foco-claro-1280.png` |
| M15 | TabelaMeses · mês ativo · 1280 · ambos | cabeçalho "Nov"; linhas de tipo (Receitas, Despesas fixas) com fundo de campo | cabeçalho "Nov mês atual" em texto visível, o que alarga a coluna; linhas de tipo sem fundo | componente (o texto para leitor de tela está visível) | `web-ano-dados.png` · `tabela-meses-padrao-claro-1280.png` |
| M16 | CabecalhoTela · com setas · 390 · ambos | "‹ novembro de 2026 ›" centralizado, sem o nome da aba | "Resumo · novembro de 2026" à esquerda em 20 px, quebrando em 2 linhas, com dois botões redondos à direita | componente (sem variação estreita) | `telas-app/resumo.png` · `cabecalho-tela-padrao-claro-390.png` |
| M17 | FormularioContainer · painel · 1280 · ambos | Cancelar e Salvar logo depois do último campo, com a mesma largura; painel com sombra | ações presas no rodapé do painel (`margin-top: auto`), com a largura do conteúdo e alinhadas à direita; sem sombra | componente | `web-lanc-registrar.png`, `ds-web-componentes.png` · `formulario-padrao-claro-1280.png` |
| M18 | FormularioContainer · folha · 390 · ambos | sheet com o topo arredondado em 28 px e puxador cinza (decisão §4) | topo reto, sem puxador | componente | DECISOES §4, `telas-app/*` · `formulario-folha-padrao-claro-390.png` |
| M19 | EstadoErro · padrão · 1280 · ambos | banner de erro, blocos cinza e o botão "Tentar de novo" na largura do conteúdo | botão com a largura inteira, colado ao banner. O componente não inclui os blocos de carregamento | componente | `web-resumo-erro.png` · `estado-erro-padrao-claro-1280.png` |
| M20 | Painel (alertas) · padrão · 1280 · ambos | popover ancorado no sino: cartão com raio e sombra, itens com nome e frase de estado colorida, link "Ver detalhes" | painel lateral de 480 px (não 460) com fundo escurecido, links sublinhados e botão "Fechar" | componente e falta de referência para o painel genérico | `web-resumo-alertas.png` · `painel-padrao-claro-1280.png` |
| M21 | Snackbar · Desfazer · 1280 · claro | canvases `ds-componentes`, `ds-estados-outros` e `ds-modulos`: Desfazer em azul de ação (#0058BE) | #ADC6FF (`--md-snackbar-action`), igual a `web-lanc-lista.png` e ao token do próprio canvas | referência inconsistente (os canvases divergem do token e da tela) | `ds-componentes.png` · `snackbar-padrao-claro-1280.png` |
| M22 | NavegacaoPrincipal · lateral · 1280 · ambos | itens só com texto, 16 px em negrito, sem ícone | ícone de 24 px e rótulo em 14 px | componente | `web-resumo-dados.png`, `ds-web-componentes.png` · `shell-app-padrao-claro-1280.png` |
| M23 | Raio de cartões no web (Grupo, CartaoVazio, cartão da GradeTotais, TabelaMeses, Skeleton cartão) · 1280 · ambos | decisão §4: cartões web com 20 px; `ds-modulos` mostra a grade de totais com 20 | 16 px (`--radius-xl`). Só BlocoSaldo e o formulário encaixado usam 20 | token: falta `radius` de cartão web, e os módulos usam `radius-xl` | DECISOES §4, `ds-modulos.png` (3) · `grade-totais-padrao-claro-1280.png` |
| M24 | Avatar · todos · 1280 · ambos | círculo de cerca de 48 px com iniciais | círculo de 32 px; com nome longo o círculo é esmagado ("MA" achatado) | componente | `web-ajustes-conta.png` · `avatar-padrao-claro-1280.png` |

### Baixa (15)

| # | Onde | Referência | Código | Causa | Capturas (REF · SITE) |
|---|---|---|---|---|---|
| B1 | Campo, CampoMoeda, Select · altura · 1280 | 48 px (`ds-componentes`, `ds-estados`); 52 px em `ds-modulos` (8) | 52 px | referência inconsistente | `ds-estados-botoes-campos.png` · `campo-padrao-claro-1280.png` |
| B2 | Campo · somente leitura | o canvas tem o estado "Somente leitura": fundo de superfície e contorno de 1 px na linha | não há prop para esse estado | componente (estado faltando) | `ds-estados-botoes-campos.png` · — |
| B3 | Select · padrão | sem seta, ou chevron "›" no texto ("Pix ›", "Todos os itens ›") | seta nativa do sistema | componente | `web-lanc-registrar.png`, `web-lanc-lista.png` · `select-padrao-claro-1280.png` |
| B4 | CampoData · padrão e vazio | "15/11/2026" em texto simples | ícone nativo de calendário e "dd/mm/aaaa" quando vazio | componente | `web-lanc-registrar.png` · `campo-data-padrao-escuro-1280.png` |
| B5 | Medidor · atenção · claro | frase em `warn-text` (#6B4B00), regular; nome em negrito | frase em `warn-bar` (#9A6B00), negrito; nome regular. O contraste de 4,7:1 passa | componente (`tokenDoEstado`) | `ds-estados-outros.png` · `medidor-padrao-claro-1280.png` |
| B6 | Icone · tamanho 20 | 20 px quando pedido (olho do saldo, ícone da LinhaAjuste) | sai com 24 px: `.mo-icone { width: var(--icone-tamanho, 24px) }` sobrepõe o atributo | componente | — · `icone-padrao-claro-1280.png` |
| B7 | Foco sem raio · Desfazer, cabeçalho do Grupo, "Fechar" do Painel, linhas | o contorno de foco acompanha o raio do elemento | contorno retangular (o elemento não tem raio) | componente | `ds-estados-botoes-campos.png` · `snackbar-foco-claro-1280.png`, `grupo-com-medidor-foco-claro-1280.png`, `painel-padrao-claro-1280.png` |
| B8 | Dialogo · ações | `web-orc-arquivar`: dois botões de mesma largura. `ds-web-componentes`: à direita, com a largura do conteúdo | à direita, com a largura do conteúdo | referência inconsistente | `web-orc-arquivar.png` · `dialogo-padrao-claro-1280.png` |
| B9 | RodapeAcoes · padrão | `ds-modulos` (9): Cancelar e Salvar com a mesma largura (`flex: 1`) | à direita, com a largura do conteúdo | componente e referência inconsistente | `ds-modulos.png` · `rodape-acoes-padrao-claro-1280.png` |
| B10 | Fundo escurecido de Dialogo, FormularioContainer e Painel · escuro | TEMA-ESCURO não define | `rgba(25,28,32,.32)` sobre #111318 quase não aparece; valor fixo, sem token | falta de token e de referência | — · `dialogo-padrao-escuro-1280.png` |
| B11 | Checkbox · desativado | — | só a caixa fica clara; o rótulo mantém a cor cheia | componente | — · `checkbox-padrao-claro-1280.png` |
| B12 | Chip · tamanho | padding 8/16, 13 px; alvo de toque de 48 px no celular | padding 8/12, 14 px; 35 px de altura (medido) | componente | `ds-estados-botoes-campos.png` · `chips-padrao-claro-390.png` |
| B13 | MenuAcoes · aberto | — | a ação destrutiva ("Arquivar Mercado") aparece na lista com a mesma cor das outras | componente | — · `menu-acoes-aberto-claro-1280.png` |
| B14 | Snackbar · sombra | sem sombra | `--elevation-1` | componente | `ds-estados-outros.png` · `snackbar-padrao-claro-1280.png` |
| B15 | TabelaMeses · níveis | itens no tom secundário; coluna Total em negrito | todas as células com o mesmo peso e a mesma cor | componente | `web-ano-dados.png` · `tabela-meses-padrao-claro-1280.png` |

### Conferências sem diferença

- Cores, raios de 14 px e tamanhos dos botões batem com `ds-estados-botoes-campos`: primário, secundário (contorno de 1,5 px), texto, destrutivo, hover (`brightness .94`), pressionado (`scale .98`), foco (contorno de 2 px com afastamento de 2 px) e desativado (0,38).
- Campo: foco (contorno interno de 2 px na cor de ação), erro (1,5 px vermelho), rótulo vermelho no erro e frase de erro em 12 px, como no artboard.
- Cores de banner (info, atenção, erro), raio de 14 px, padding 12/16, `role="alert"` no erro e `role="status"` no aviso.
- Snackbar #2F3033, raio de 14 px, texto #F1F0F4.
- Medidor: sucesso em verde #2E7D32, no limite em azul, estourou em vermelho e trilha de 8 px. Cada estado tem frase.
- Diálogo: 440 px, raio de 28 px, sombra `--elevation-2`, confirmar destrutivo à direita, foco preso e foco inicial em Cancelar.
- Formulário com 460 px de largura no web. Lateral com 240 px a partir de 720 px. Marca (carteira amarela) e nome na lateral.
- No tema escuro, os valores de `tokens.css` são idênticos à tabela de `TEMA-ESCURO.md`. O amarelo da marca não muda, e as sombras somem visualmente. Há dois tokens a mais que a tabela: `--md-on-error` e `--md-snackbar-action`.
- Fab no web não aparece, como pede a decisão §5.

## O que não pôde ser verificado e por quê

1. **Tema escuro contra canvas.** A captura `ds-tema-escuro.png` mostra as cores do tema claro: o canvas não aplica os valores escuros na captura. O escuro foi comparado só com a tabela de `TEMA-ESCURO.md`, que ainda é "proposta a validar". Nenhuma tela de referência tem tema escuro.
2. **Pesos e família da fonte nos canvases.** O `tokens.css` dos canvases aponta para `fonts/Manrope-VariableFont_wght.ttf`, e essa pasta não existe em `docs/identidade-visual/design-system-canvas/`. As capturas de referência usam fonte substituta: os pesos 800 parecem Arial Black, como em "R$ 698,20" e "Como usar o sistema". A galeria usa a Manrope real. Por isso a comparação de forma das letras e de largura de texto é aproximada.
3. **Contraste numérico (WCAG).** Não foi rodado um medidor em todas as combinações; só o caso B5 foi calculado à mão. Os pares de atenção no escuro precisam de teste (pedido em TEMA-ESCURO).
4. **Hover em itens de select nativo, menu do date picker e lista aberta do Select.** São desenhados pelo sistema operacional e não aparecem na captura.
5. **Animação e movimento.** As capturas usam movimento reduzido; transições não foram avaliadas.
6. **Estados sem referência no canvas:** Checkbox, Switch (só aparece na tela), Avatar, MenuAcoes, Painel genérico, Skeleton isolado, LinhaItem, CabecalhoSheet, Tabela em 390 e TabelaMeses em 390. Os achados sobre eles foram tirados das telas ou das decisões. Quando não havia referência, a causa ficou como "falta de referência".
7. **Larguras na galeria.** Algumas seções usam larguras fixas (420 a 460 px) que passam de 390 px. Nas capturas de 390 de `bloco-saldo`, `grupo-com-medidor`, `linha-lancamento` e `cartao-vazio`, o corte na borda direita é da galeria, não do componente. Para 390, as capturas que valem são `shell-app`, `chips`, `grade-totais`, `cabecalho-tela`, `tabela`, `tabela-meses`, `dialogo`, `formulario*` e `painel`.
8. **Componentes nativos (`src/native`).** Ficam fora desta etapa, que é só web.
9. **Composição das telas** (grade do Resumo, cabeçalho com olho e sino, lista do Orçamento num único cartão). É da etapa 4 (Telas). Aqui entrou só o que é responsabilidade do componente.
