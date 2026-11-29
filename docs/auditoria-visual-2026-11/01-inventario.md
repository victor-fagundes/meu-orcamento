# Etapa 1 · Inventário

Data: 2026-11-28. Somente leitura. Fontes: `docs/identidade-visual/` (LEIA-ME, decisões, 10 canvases do sistema, 38 artboards web, 20 artboards do app), `packages/design-system/` (README-USO, CHECKLIST, `src/`) e o site (`src/app`, `src/components`).

Como os artboards foram lidos: script Node que tira as fontes base64, os `<style>` e os `<svg>` e extrai título, textos visíveis, `aria-label` e marcadores (`<aside>`, `role="dialog"`, `role="alert"`, `role="status"`, `<table>`, `<nav>`). Os artboards são HTML estático. Quase não têm semântica, então o tipo de cada elemento foi deduzido pelo texto e pelo estilo inline.

Convenção: `arquivo:linha` aponta a linha de início do elemento. Caminhos do site são relativos à raiz do repositório.

---

## 1. Componentes do design system

O pacote `@meu-orcamento/design-system` resolve `browser`/`default` para `src/web.ts` e `react-native` para `src/native.ts` (`package.json`). Os contratos de props estão em `src/base/contratos.ts`. Web e native implementam as mesmas props.

Atenção: existe uma **segunda implementação, legada**, em `src/base/*.web.tsx`, `src/base/*.native.tsx` e `src/modulos/*.web.tsx`/`*.native.tsx`. Ela é exportada por `src/index.web.ts` e `src/index.native.ts`, que o `package.json` não usa. O site não importa nada dela. A tabela abaixo usa só a implementação ativa (`src/web/`, `src/native/`). A legada aparece no fim da seção.

### 1.1 Componentes base

| Componente | Web (`packages/design-system/src/…`) | Native | Variantes / estados | Props principais |
|---|---|---|---|---|
| Botao | `web/botao.tsx` | `native/botao.tsx` | `variante`: primario, secundario, texto, destrutivo. Estados: disabled, loading. `largura`: total, conteudo | `variante`, `children` (string), `onPress`, `disabled`, `loading`, `largura`, `acessibilidade` |
| BotaoIcone | `web/botao-icone.tsx` | — (só web) | desabilitado | `nome` (IconName), `rotulo`, `onPress`, `desabilitado` |
| Campo | `web/campo.tsx` | `native/campo.tsx` | erro, invalido, desabilitado. `tipo`: texto, email, senha. `teclado`: texto, decimal, numerico | `id`, `rotulo`, `valor`, `onMudar`, `erro`, `invalido`, `desabilitado`, `placeholder`, `teclado`, `tipo`, `completar` |
| CampoMoeda | `web/campo-moeda.tsx` | `native/campo-moeda.tsx` | erro, desabilitado | `id`, `rotulo`, `valor` (centavos ou null), `onMudar`, `erro`, `desabilitado` |
| CampoBusca | `web/campo-busca.tsx` | — (só web) | com botão limpar | `id`, `rotulo`, `valor`, `onMudar`, `controlesId`, `rotuloLimpar` (padrão "Limpar") |
| CampoData | `web/campo-data.tsx` | — (só web) | erro, desabilitado | `id`, `rotulo`, `valor` (AAAA-MM-DD), `onMudar`, `erro`, `desabilitado` |
| Select | `web/select.tsx` | `native/select.tsx` | erro, desabilitado. Grupos viram `<optgroup>` | `id`, `rotulo`, `valor`, `grupos[{rotulo, opcoes}]`, `onMudar`, `placeholder`, `erro`, `desabilitado` |
| Checkbox | `web/checkbox.tsx` | `native/checkbox.tsx` | marcado, desabilitado | `id`, `rotulo`, `marcado`, `onMudar`, `desabilitado` |
| Switch | `web/switch.tsx` | — (só web) | marcado, desabilitado | `id`, `rotulo`, `marcado`, `onMudar`, `desabilitado` |
| Chips | `web/chips.tsx` | `native/chips.tsx` | selecionado / não selecionado (grupo de escolha única) | `rotuloGrupo`, `opcoes[{valor, rotulo}]`, `selecionado`, `onSelecionar` |
| Medidor | `web/medidor.tsx` | `native/medidor.tsx` | `estado` (EstadoConsumo): sem-plano, ok, atencao, estourou, no-limite | `rotulo`, `valor` (%), `estado`, `frase` (obrigatória) |
| Banner | `web/banner.tsx` | `native/banner.tsx` | `tipo`: info, atencao, erro | `tipo`, `children` (string) |
| Snackbar | `web/snackbar.tsx` | `native/snackbar.tsx` | com ou sem Desfazer | `mensagem`, `onDesfazer`, `rotuloDesfazer` |
| Skeleton | `web/skeleton.tsx` | `native/skeleton.tsx` | `forma`: bloco, linha, cartao | `altura`, `largura`, `forma` |
| EstadoErro | `web/estado-erro.tsx` | `native/estado-erro.tsx` | único | `mensagem`, `onTentarNovamente`, `textoAcao` |
| Dialogo | `web/dialogo.tsx` | `native/dialogo.tsx` | `tipoConfirmar`: primario, destrutivo. `confirmarDesabilitado`. Aceita filhos (radios de alcance) | `aberto`, `titulo`, `descricao`, `textoCancelar`, `textoConfirmar`, `tipoConfirmar`, `onCancelar`, `onConfirmar`, `children` |
| FormularioContainer | `web/formulario-container.tsx` | `native/formulario-container.tsx` | web: painel lateral 460 px (padrão), `folhaNaEstreita` (folha abaixo de 720 px), `encaixado` (ao lado da lista). Native: bottom sheet com puxador | `aberto`, `titulo`, `children`, `textoCancelar`, `textoSalvar`, `salvarDesabilitado`, `onCancelar`, `onSalvar`, `folhaNaEstreita`, `encaixado` |
| Painel | `web/painel.tsx` | — (só web) | lateral com "Fechar" | `aberto`, `titulo`, `onFechar`, `children` (tipo `PainelProps` local, fora de `contratos.ts`) |
| Tabela | `web/tabela.tsx` | — (só web) | linha selecionada (`aria-selected`), linha clicável | `caption`, `colunas[{id, rotulo, tipo}]`, `linhas[{id, celulas, nomeAcao}]`, `selecionadaId`, `onSelecionar` |
| MenuAcoes | `web/menu-acoes.tsx` | — (só web) | ação destrutiva | `rotulo`, `acoes[{id, rotulo, destrutivo, onEscolher}]` |
| Avatar | `web/avatar.tsx` | — (só web) | com ou sem nome ao lado | `iniciais`, `nome`, `comNome` |
| Icone | `web/icone.tsx` | `native/icone.tsx` | `tamanho`: 20, 24. Decorativo sem `rotulo` | `nome` (IconName), `tamanho`, `rotulo` |
| Fab | `web/fab.tsx` (retorna `null`) | `native/fab.tsx` | só celular | `rotulo`, `onPress` |
| NavegacaoPrincipal | `web/navegacao-principal.tsx` (barra lateral 240 px com marca) | `native/navegacao-principal.tsx` (barra inferior com pílula) | aba ativa (`aria-current="page"`) | `abas[{id, rotulo, icone}]`, `ativa`, `onNavegar` |
| ShellApp | `web/shell-app.tsx` | — (só web) | abaixo de 720 px, barra inferior; a partir de 720 px, lateral | `abas`, `ativa`, `onNavegar`, `cabecalho`, `children` |
| ThemeProvider / useTema | `web/tema.tsx` | `native/tema.tsx` (+ `useCores`) | `ModoTema`: light, dark, system | — |
| (CSS base) | `web/base.css`, `core/tokens.css` | `native/cores.ts` | claro e escuro | — |

### 1.2 Módulos

| Módulo | Web | Native | Variantes / estados | Props principais |
|---|---|---|---|---|
| CabecalhoTela | `web/modulos/cabecalho-tela.tsx` | `native/modulos/cabecalho-tela.tsx` | com setas de mês (`mostrarSetas`), com voltar (`onVoltar`) | `titulo`, `navegacaoMes{rotulo, onAnterior, onProximo}`, `mostrarSetas`, `onVoltar` |
| BlocoSaldo | `web/modulos/bloco-saldo.tsx` | `native/modulos/bloco-saldo.tsx` | ocultado, sem plano (`valorCentavos` null), olho embutido ou não (`exibirOcultar`). Usa Medidor | `rotulo`, `valorCentavos`, `percentualUsado`, `fraseApoio`, `ocultado`, `onAlternarOcultar`, `exibirOcultar` |
| GradeTotais | `web/modulos/grade-totais.tsx` | `native/modulos/grade-totais.tsx` | cartões clicáveis (`onAbrir`), ocultado | `itens[{rotulo, realizadoCentavos, planejadoCentavos}]`, `onAbrir`, `ocultado` |
| GrupoComMedidor | `web/modulos/grupo-com-medidor.tsx` | `native/modulos/grupo-com-medidor.tsx` | aberto / fechado, estados do medidor, ocultado | `rotulo`, `realizadoCentavos`, `planejadoCentavos`, `aberto`, `onAlternar`, `children`, `limiteAtencao`, `ocultado` |
| LinhaItem | `web/modulos/linha-item.tsx` | `native/modulos/linha-item.tsx` | estados do consumo, ocultado | `nome`, `realizadoCentavos`, `planejadoCentavos`, `onAbrir`, `limiteAtencao`, `ocultado` |
| LinhaLancamento | `web/modulos/linha-lancamento.tsx` | `native/modulos/linha-lancamento.tsx` | botão ou estática, selo de fatura, ocultado | `descricao`, `valorCentavos`, `dataIso`, `item`, `meio`, `badgeFatura`, `onAbrir`, `ocultado` |
| LinhaAjuste | `web/modulos/linha-ajuste.tsx` | `native/modulos/linha-ajuste.tsx` | destrutivo, atual (`aria-current`) | `icone`, `rotulo`, `apoio`, `onAbrir`, `destrutivo`, `atual` |
| CartaoVazio | `web/modulos/cartao-vazio.tsx` | `native/modulos/cartao-vazio.tsx` | com ou sem ação | `titulo`, `frase`, `acao{rotulo, onPress}` |
| RodapeAcoes | `web/modulos/rodape-acoes.tsx` | `native/modulos/rodape-acoes.tsx` | principal destrutivo, desabilitado | `textoPrincipal`, `onPrincipal`, `textoCancelar`, `onCancelar`, `principalDestrutivo`, `principalDesabilitado` |
| CabecalhoSheet | `web/modulos/cabecalho-sheet.tsx` | `native/modulos/cabecalho-sheet.tsx` | com subtítulo | `titulo`, `subtitulo` |
| TabelaMeses | `web/modulos/tabela-meses.tsx` | — (só web, como em MODULOS.md) | níveis tipo, categoria, item, sobra; mês ativo; ocultado | `legenda`, `linhas[{id, rotulo, nivel, valoresPorMes[12]}]`, `mesAtivo`, `ocultado` |
| GraficoSemanas | `web/modulos/grafico-semanas.tsx` | — (só web) | ocultado; botão "Ver detalhes da semana N" | `semanas[{nome, valorCentavos}]`, `mediaCentavos`, `ocultado`, `onVerDetalhes` (tipo local) |

Lógica compartilhada: `src/modulos/logica.ts` (`fraseDoEstado`, `estadoDoSaldo`, `textoDoSaldo`), `src/modulos/tabela-meses.ts`. Núcleo: `src/core/tokens.ts`, `tokens.css`, `formatters.ts` (`formatarBRL`, `lerBRL`), `icons-paths.ts`, `types.ts` (`Centavos`, `TipoItem`, `EstadoConsumo`), `css.ts`.

### 1.3 Implementação legada (não usada pelo site)

`src/base/`: Banner, Botao, Campo, CampoMoeda, Checkbox, Chips, Dialogo, EstadoErro, FAB, FormularioContainer, Icone, Medidor, Select, Skeleton, Snackbar, ThemeProvider (cada um com `.web.tsx` e `.native.tsx`), mais `estado.ts`. `src/modulos/`: BlocoSaldo, CabecalhoTela, CartaoVazio, GradeTotais, GrupoComMedidor, LinhaAjuste, LinhaItem, LinhaLancamento, NavegacaoPrincipal, TabelaMeses (`.web`/`.native`). São 34 arquivos em `src/base` mais 20 em `src/modulos`. Só `index.web.ts` e `index.native.ts` os exportam. Fica como risco de divergência para a etapa 3.

### 1.4 Controles fora do DS dentro do site

| Controle | Arquivo | Observação |
|---|---|---|
| MdFilledButton, MdOutlinedButton, MdSelect, MdOption | `src/components/controles-ajuste.tsx:13,21,29,61` | Botões e select "legados" que reaproveitam as classes `mo-botao`/`mo-select`. Só as importações usam |
| FileField | `src/components/file-field.tsx:5` | Campo de arquivo (`file-field`, `outline`) |
| ArquivarItemButton | `src/components/arquivar-item-button.tsx:7` | Arquivar em dois toques. **Nenhum arquivo o importa** (código morto) |
| CampoNome (local) | `src/components/orcamento-tela.tsx:75` | `<input>` à mão com classes do DS, fora do componente Campo |
| Campo Categoria com `datalist` | `src/components/orcamento-tela.tsx:383` | `<input list>` à mão |
| Radios de alcance | `src/components/lancamentos-tela.tsx:754,781` | `<fieldset>` com `<input type="radio">`. O DS não tem Radio |
| Botões `mo-botao mo-botao--texto` à mão | `orcamento-tela.tsx:317,360-368`, `categorias-tela.tsx:163,174`, `lancamentos-tela.tsx:533,726` | `<button>` com classe do DS em vez de `Botao` |
| Olho e sino do cabeçalho | `src/components/resumo-tela.tsx:97,106` | Botões à mão (`mo-cabecalho__olho`, `mo-resumo__sino` com contador) |
| Seletor de ano | `src/components/ano-tela.tsx:68-76` | Setas à mão com classe `mo-cabecalho__seta` |
| Tabela de arquivados | `src/components/categorias-tela.tsx:243` | `<table>` à mão (`mo-ajustes__tabela`), fora de `Tabela` |
| Tabelas de prévia de importação | `import-pdf-panel.tsx:100`, `import-planilha-panel.tsx:531` | `<table class="imp-tbl">` |
| Marca (SVG) | `src/components/entrada-moldura.tsx:5` | Logo desenhado à mão; a barra lateral tem outro em `web/navegacao-principal.tsx` |
| Skip link | `src/components/casca-app.tsx:33` | "Ir para o conteúdo" |

---

## 2. Elementos visuais nos artboards

### 2.1 Design system canvas (`docs/identidade-visual/design-system-canvas/`)

| Artboard | O que mostra |
|---|---|
| `ds-tokens.dc.html` | 16 tokens de cor claros (action, text, text-muted, surface, card, line, field, selected, success, warn-text, warn-bar, warn-bg, error, error-text, error-bg, snackbar). Tipo Manrope: Display 40/44, Título 28/32, Corpo 16/24, Apoio 14/20, Legenda 12/16. Espaço 4, 8, 12, 16, 24, 32, 48. Raio e elevação |
| `ds-tema-escuro.dc.html` | Os mesmos 16 tokens no escuro. Marca amarela #FFE600 igual |
| `ds-grid.dc.html` | Celular 390 px, 4 colunas, margem 16, espaço 16. Desktop 1280 px, barra 240, 12 colunas, margem 40, espaço 24 |
| `ds-icones.dc.html` | 16 ícones Material filled 24 px: dashboard, assignment, list, calendar_month, settings, person, category, credit_card, notifications, archive, table_chart, description, upload, event_available, science, delete |
| `ds-componentes.dc.html` | Botões (Salvar, Cancelar, Esqueci a senha, Excluir), campos (padrão, foco, erro), chips (Fixas, Variáveis), medidores (dentro, perto 81 %, estourou), banners (informação, atenção, erro), snackbar com Desfazer, FAB e barra de navegação do celular |
| `ds-estados-botoes-campos.dc.html` | Botões 4 variações × 6 estados (padrão, hover, foco, pressionado, desabilitado, carregando). Campo em 5 estados (padrão, foco, erro, desabilitado, somente leitura). Chips em 4 estados. Cartões e linhas (padrão, foco, hover) |
| `ds-estados-outros.dc.html` | Banners com texto (`role="alert"` / `status`), snackbar, FAB (padrão, hover, desabilitado), medidor em 5 estados (no limite, perto 92 %, perto 81 %, estourou, dentro), barra de navegação do celular |
| `ds-modulos.dc.html` | Módulos 1 Cabeçalho, 2 Bloco de saldo, 3 Grade de totais, 4 Grupo com medidor, 6 Linha de lançamento, 7 Seletor de tipo, 8 Formulário, 9 Rodapé de ações, 11 Cartão de vazio, 12 Banner de estado, 13 Linha de ajuste, 16 Snackbar. Faltam no canvas os números 5, 10, 14 e 15 |
| `ds-web-componentes.dc.html` | Barra lateral web, tabela com linha selecionada, painel lateral 460 px ("Editar item"), diálogo de confirmação ("Arquivar Lazer?") |
| `ds-style-guide.dc.html` | Índice do sistema: fundamentos, componentes, módulos, padrões (uma ação principal por área; sheet no celular e painel no web; diálogo para confirmação curta; FAB no celular e cartão no web; desfazer em 10 s), conteúdo |

### 2.2 Elementos por artboard (telas-web e telas-app)

Legenda dos artboards: **W** = `telas-web/web-*.dc.html`, **A** = `telas-app/*.dc.html`.

| Elemento | Artboards em que aparece |
|---|---|
| Barra lateral 240 px (marca + 5 áreas) | Todos os W de área logada (resumo-*, orc-*, lanc-*, ano-*, categorias, ajustes-*) |
| Barra inferior com 5 abas (celular) | A: ajustes, ano, lancamentos, lancamentos-vazio, orcamento, resumo. DS: componentes, estados-outros |
| Moldura de entrada (coluna com marca, "O que ainda cabe neste mês.") | W: entrar, entrar-erro, criar-conta, esqueci, esqueci-enviado, sessao-expirada, sair. A: entrar, entrar-erro |
| Cabeçalho com título "Área · mês" | W: resumo-*, orc-*, lanc-* |
| Seletor de mês ‹ › | W: resumo-* (setas no cabeçalho). A: resumo, resumo-vazio, orcamento*, lancamentos* |
| Seletor de ano ‹ 2026 › | W: ano-dados, ano-planejado, ano-vazio. A: ano |
| Botão olho "Ocultar valores" | W: resumo-dados, -alertas, -erro, -filtro, -tipo, -vazio |
| Sino "Alertas, 2 novos" com contador | W: resumo-dados, -alertas, -erro, -vazio. Sem contador: resumo-filtro, -tipo |
| Bloco de saldo "Disponível neste mês" com medidor | W: resumo-dados, -alertas, -tipo, -filtro ("—"), -vazio (R$ 0,00). A: resumo, resumo-vazio. DS: modulos |
| Grade de totais (Receitas, Fixas, Variáveis, Anuais) | W: resumo-dados, -alertas, -tipo, -filtro. A: resumo. DS: modulos |
| Gráfico "Gasto por semana" + média diária | W: resumo-dados, -alertas |
| Chips de filtro do Resumo ("Cartão: Nubank", "Tipo: Fixas", "Todos os tipos/cartões", "Limpar filtros") | W: resumo-filtro, resumo-tipo |
| Nota explicativa do filtro (status) | W: resumo-filtro, resumo-tipo |
| Lista "Fixas por grupo" com valores | W: resumo-tipo |
| Painel lateral "Alertas" com itens e "Ver detalhes" | W: resumo-alertas |
| Banner de atenção ou erro no topo | W: resumo-dados, resumo-alertas, orc-dados, orc-alertas, entrar-erro, sessao-expirada, esqueci-enviado. A: orcamento-alerta, entrar-erro, criar-conta |
| Estado de erro com "Tentar de novo" | W: resumo-erro |
| Cartão de vazio (título + frase + ação) | W: resumo-vazio ("Comece pelas receitas"), orc-vazio, lanc-vazio, lanc-busca-vazia. A: resumo-vazio, orcamento-vazio, lancamentos-vazio. DS: modulos |
| Chips de tipo (Receitas, Fixas, Variáveis, Anuais) | W: orc-*. A: orcamento, orcamento-vazio. DS: modulos (seletor de tipo) |
| Botão "Novo item em Fixas" no cabeçalho | W: orc-* |
| Total do tipo "R$ x de R$ y" | W: orc-* |
| Grupo com medidor + linhas de item | W: orc-dados, orc-alertas, orc-arquivar, orc-copiar, orc-novo-item. A: orcamento, orcamento-alerta, componentes |
| Painel de plano encaixado ao lado da lista ("Plano (R$)", "Realizado", "Arquivar Mercado") | W: orc-dados, orc-copiar |
| Botões "Aplicar a todos os meses", "Copiar mês anterior", "Copiar ano anterior" | W: orc-copiar |
| Painel lateral "Novo item em Despesas fixas" (Nome, Grupo) | W: orc-novo-item |
| Diálogo de confirmação | W: orc-arquivar, ajustes-cartoes, sair, lanc-editar-escopo, lanc-excluir-escopo. DS: web-componentes |
| Radios de alcance (Só esta parcela, Esta e as próximas, Todas do parcelamento) | W: lanc-editar-escopo, lanc-excluir-escopo |
| Status/snackbar de sucesso | W: orc-arquivar ("Item arquivado…"), ajustes-exemplo, lanc-lista (snackbar "Lançamento excluído. Desfazer"). A: feedback. DS: componentes, estados-outros, modulos |
| Botão "Registrar" no cabeçalho | W: lanc-* |
| Campo de busca + filtros "Todos os itens ›", "Todos os pagamentos ›" | W: lanc-lista |
| Tabela de lançamentos (Data, Descrição, Item, Pagamento, Valor, Editar) | W: lanc-lista, lanc-editar-escopo, lanc-excluir-escopo, lanc-parcelado, lanc-registrar. DS: web-componentes |
| Contador "Mostrando 12 de 14 lançamentos do mês." | W: lanc-lista |
| Painel lateral "Registrar lançamento" (Item, Valor, Data, Descrição, Pagamento, Parcelar) | W: lanc-registrar (erro no valor), lanc-parcelado (prévia de parcelas) |
| Switch "Parcelar" | W: lanc-registrar, lanc-parcelado |
| Prévia de parcelas | W: lanc-parcelado |
| Linha de lançamento (lista em cartões) | A: lancamentos. DS: modulos |
| Chips Realizado / Planejado | W: ano-* |
| Tabela de meses (tipo › grupo › item, Jan…Dez, Total) | W: ano-dados, ano-planejado, ano-vazio |
| Banner "Sobra no ano…" / aviso de ano vazio | W: ano-* |
| Lista de meses com "Sobra no ano" em destaque | A: ano |
| Abas "Categorias / Itens arquivados" | W: categorias. A: categorias |
| Linha de categoria com Renomear e Arquivar | W: categorias. A: categorias |
| Menu de Ajustes em dois grupos (Dia a dia, Dados e arquivos) + Excluir conta + Sair | W: ajustes-* (todos). A: ajustes |
| Linha de ajuste (ícone, rótulo, ›) | W: ajustes-*. A: ajustes. DS: modulos |
| Avatar com iniciais | W: ajustes-conta |
| "Zona de risco" | W: ajustes-conta |
| Linha de cartão com Editar e Desativar + aviso sem fechamento | W: ajustes-cartoes |
| Tabela de arquivados (Item, Tipo · grupo, Lançamentos) | W: ajustes-arquivados |
| Campo com erro inline | W: ajustes-limites, ajustes-excluir, lanc-registrar, orc-novo-item. A: componentes, feedback |
| Mensagem de erro (`role="alert"`) em tela de Ajustes | W: ajustes-exportar, ajustes-excluir |
| Botões de exportação CSV/JSON | W: ajustes-exportar |
| Confirmação em dois toques ("Confirmar exemplo") | W: ajustes-exemplo |
| Tela 404 | W: 404. A: app-404 |
| FAB "+ Novo item" / "+ Registrar" | A: orcamento, orcamento-vazio, orcamento-alerta, lancamentos, lancamentos-vazio. DS: componentes, estados-outros |
| Cabeçalho de subtela com ‹ voltar | A: categorias, criar-conta, esqueci-senha, excluir-conta-passo1, app-404 |
| Excluir conta, passo 1 | A: excluir-conta-passo1 |
| Feedback (snackbars, cancelamento neutro, sucesso de importação, erro não salvo) | A: feedback |
| Marca, paleta, componentes | A: Main, paleta, componentes |

---

## 3. Telas e peças do site

Raiz: `src/app/layout.tsx` (Manrope local, script de tema antes da pintura, `ThemeProvider`). Não existe `not-found.tsx`, `global-error.tsx` nem `error.tsx` na raiz nem em `/app`.

### 3.1 Rotas de entrada (sem casca)

| Rota | Tela | Peças e estados |
|---|---|---|
| `/` | `src/app/page.tsx` | Só redireciona: com sessão para `/app/resumo`, sem sessão para `/login` |
| `/login` | `src/components/entrar-form.tsx` em `EntradaMoldura` (`src/components/entrada-moldura.tsx:1`) | Banner atenção sessão expirada (`?sessao=expirada`, vindo de `src/lib/session.ts:13`) `entrar-form.tsx:66`. Banner erro credencial ou falha `:67`. Título "Entrar" `:68`. Campos E-mail `:69` e Senha `:79` com erro inline. Link "Esqueci a senha" `:89`. Botão Entrar `:92` (desabilitado enquanto envia). Link "Criar conta" `:95` |
| `/cadastro` | `src/components/criar-conta-form.tsx` | Banner erro (e-mail já usado, falha) `:68`. Título "Criar conta" `:69`. Campos Nome `:70`, E-mail, Senha com erros inline. Botão Cadastrar `:89`. Link "Já tenho conta" `:92` |
| `/esqueci-senha` | `src/components/esqueci-senha-form.tsx` | Formulário: banner erro `:67`, título `:68`, frase `:69`, campo E-mail `:70`, botão Enviar link `:79`, link voltar. Enviado: banner erro `:51`, banner atenção "Enviamos o link…" `:52`, título "Verifique seu e-mail" `:53`, prazo `:54`, "Voltar para entrar" `:55`, botão texto "Reenviar link" `:58` |

### 3.2 Casca da área logada

`src/app/app/layout.tsx` exige sessão e monta `CascaApp` (`src/components/casca-app.tsx`): skip link `:33`, `ShellApp` com `NavegacaoPrincipal` (5 áreas de `src/components/casca-abas.ts:3`) `:36`, `CabecalhoTela` `:57` (título "Área · mês", setas só no Resumo, sem cabeçalho em Ano e Ajustes) e ponto de encaixe das ações do cabeçalho (`AncoraCabecalho`, `src/components/slot-cabecalho.tsx:18`). Abaixo de 720 px a navegação vira barra inferior (`ShellApp`).

### 3.3 `/app/resumo` · `src/components/resumo-tela.tsx`

Query: `mes=AAAA-MM`, `tipo=R|F|V|E`, `pagamento=todas|deb|pix|din|cartao:<id>`, `categoria=<grupo>`.

| Peça | Linha |
|---|---|
| Olho Ocultar/Mostrar valores no cabeçalho (`aria-pressed`) | `:97` |
| Sino "Alertas, N" com contador | `:106` |
| **Vazio**: BlocoSaldo R$ 0 com "Ainda não há planejamento para este mês." `:122`, CartaoVazio "Comece pelas receitas" / "Definir receitas" `:131`, nota "Sem lançamentos neste mês…" `:136` | `:117-138` |
| Botão secundário "Filtros" (filtros fechados) | `:184` |
| Filtros abertos: Chips Tipo `:157`, Chips Pagamento `:158`, Select Categoria `:164`, "Limpar filtros" `:177` | `:155-180` |
| Banner de alerta (atenção ou erro) | `:189` |
| BlocoSaldo "Disponível neste mês" | `:191` |
| GradeTotais (cartões clicáveis levam ao Orçamento do tipo) | `:200` |
| GraficoSemanas ("Ver detalhes da semana N") | `:213` |
| Painel lateral "Alertas" (vazio "Nenhum alerta neste mês." `:221`, lista de links) | `:219` |
| Painel lateral da semana (vazio "Nenhum lançamento nesta semana." `:234`, LinhaLancamento estática `:237`) | `:232` |
| Carregando: `src/app/app/resumo/loading.tsx` (4 Skeleton) | — |
| Erro: `src/app/app/resumo/error.tsx` ("Não foi possível carregar o mês." + Tentar de novo) | — |

### 3.4 `/app/orcamento` · `src/components/orcamento-tela.tsx`

Query: `mes`, `tipo=R|F|V|E` (padrão F), `aberta=<categoria>` (repetível).

| Peça | Linha |
|---|---|
| Botão primário "Novo item em {Tipo}" no cabeçalho | `:256` |
| Chips de tipo | `:261` |
| Banner do alerta principal + texto "demais alertas" | `:269`, `:270` |
| Total do tipo "R$ x de R$ y planejados" | `:272` |
| **Vazio**: CartaoVazio "Nenhum item neste tipo" / "Crie um item para planejar o mês." / "Criar primeiro item" | `:277` |
| GrupoComMedidor (acordeão via `aberta`) | `:289` |
| LinhaItem (abre o plano) | `:304` |
| Botão texto "Arquivar" na linha | `:317` |
| Painel de plano encaixado (FormularioContainer `encaixado`): título = nome do item, CampoMoeda "Valor do mês" `:346`, Switch "Aplicar também aos próximos meses" `:354`, botões "Copiar mês anterior", "Aplicar a todos os meses", "Copiar ano anterior" `:360-368`, "Salvar plano"; erros no campo ("Janeiro não tem mês anterior neste ano.", "Não há plano do ano anterior para copiar.") | `:335` |
| Painel lateral "Novo item": campo Nome (à mão) `:382`, Categoria com `datalist` `:383`, erro `role="alert"` `:400` | `:372` |
| Diálogo "Arquivar {nome}?" destrutivo | `:403` |
| Carregando: `src/app/app/orcamento/loading.tsx`. Erro: `src/app/app/orcamento/error.tsx` | — |

### 3.5 `/app/lancamentos` · `src/components/lancamentos-tela.tsx`

Query: `mes`, `q` (busca), `item=<id>`, `pagamento=deb|pix|din|cartao`.

| Peça | Linha |
|---|---|
| Botão primário "Registrar" no cabeçalho (`<button>` à mão) | `:533` |
| **Vazio do mês**: CartaoVazio "Nenhum lançamento em {mês}" / "Registrar lançamento" | `:539` |
| CampoBusca "Buscar por descrição" ("Limpar busca") | `:546` |
| Select Item ("Todos os itens") e Select Pagamento ("Todos os pagamentos") | `:557`, `:564` |
| Tabela (linha abre edição) | `:585` |
| **Busca sem resultado**: "Nenhum resultado para …" + frase | `:599-604` |
| **Filtro sem resultado**: "Nenhum lançamento com esses filtros." | `:605` |
| Painel lateral "Registrar lançamento" / "Editar lançamento": Select Item `:620`, CampoMoeda Valor `:632`, CampoData `:642`, Campo Descrição `:652`, Select Pagamento `:661`, Select Cartão `:680`, Switch Parcelar `:698`, Campo Parcelas `:705`, prévia de parcelas `:716`, erro `role="alert"` `:724`, botão destrutivo "Excluir lançamento" (só ao editar) `:726` | `:611` |
| Diálogo "Corrigir parcelamento" com 2 radios (Só esta parcela, Esta e as próximas) | `:742` |
| Diálogo "Excluir parcela?" (3 radios + contagem + "Você pode desfazer por 10 segundos.") ou "Excluir lançamento?" (único) | `:768` |
| Snackbar "Lançamento salvo." / "Lançamento excluído." ou "N lançamentos excluídos." + Desfazer / "Não foi possível desfazer. A exclusão continua." | `:802`, textos em `:219` |
| Carregando: `src/app/app/lancamentos/loading.tsx`. Erro: `src/app/app/lancamentos/error.tsx` | — |

### 3.6 `/app/ano` · `src/components/ano-tela.tsx`

Query: `ano=AAAA` (a troca de ano é feita por action e `history.replaceState`).

| Peça | Linha |
|---|---|
| Título "Ano · realizado" / "Ano · planejado" / "Ano · {ano}" (vazio) | `:67` |
| Seletor de ano ‹ › (à mão) | `:68-76` |
| Chips Realizado / Planejado | `:78` |
| Dica "Valores em R$. Nível…" | `:87` |
| Banner info "Sobra no ano…" ou "Nenhum planejamento nem lançamento em {ano}." | `:88` |
| EstadoErro inline ao trocar de ano | `:90` |
| TabelaMeses (máscara quando ocultado em localStorage) | `:97` |
| Carregando: `src/app/app/ano/loading.tsx`. Erro: `src/app/app/ano/error.tsx` | — |

### 3.7 `/app/ajustes/*` · moldura `src/components/ajustes-moldura.tsx`

`/app/ajustes` redireciona para `/app/ajustes/categorias` (`src/app/app/ajustes/page.tsx:18`). A moldura tem menu `nav` "Ajustes" `:98` com grupos "Dia a dia" e "Dados e arquivos" `:100-101`, "Excluir conta" destrutivo `:102`, "Sair da conta" `:109` (abre `DialogoSair`, `src/components/dialogo-sair.tsx:7`, em `:119`), botão "Voltar" para a vista só de menu em tela estreita `:113`. Carregando: `src/app/app/ajustes/loading.tsx`. Erro: `src/app/app/ajustes/error.tsx` ("Não foi possível carregar.").

| Rota | Tela | Peças e estados |
|---|---|---|
| `/app/ajustes/conta` | `src/components/conta-tela.tsx` | Título `:15`, Avatar com nome `:16`, e-mail, link "Esqueci a senha" `:19`, textos de sessão, botão texto "Sair da conta" `:23` → DialogoSair `:30`, texto da zona de risco e botão destrutivo "Excluir conta" `:27` |
| `/app/ajustes/categorias` (`?aba=categorias\|arquivados`, `?tipo=`) | `src/components/categorias-tela.tsx` | Título `:119`, Chips "Categorias / Itens arquivados" `:120`, apoio `:133`, status "Categoria arquivada." `:137`, cabeçalhos de tipo em acordeão `:143`, linhas com Renomear/Arquivar `:163-176`, botão "+ Nova categoria" `:186`, painel lateral "Nova categoria"/"Renomear" (Select Tipo `:209`, Campo Nome com erro `:217`) `:199`, diálogo "Arquivar {nome}?" `:219` |
| `/app/ajustes/categorias?aba=arquivados` | `categorias-tela.tsx:234` (`Arquivados`) | Apoio "Somente leitura…" `:237`, vazio "Nenhum item arquivado." `:241`, tabela Item / Tipo · grupo / Lançamentos `:243` |
| `/app/ajustes/cartoes` | `src/components/cartoes-tela.tsx` | Título `:124`, apoio `:125`, vazio "Nenhum cartão ativo." `:126`, linhas com Editar/Desativar `:127-141`, "Adicionar cartão" `:143`, seção "Inativos" `:147`, painel lateral "Adicionar cartão"/"Editar cartão" (Apelido, Dia de fechamento, Dia de vencimento, Instituição, Últimos 4) `:159`, erro `:209`, diálogo "Desativar {apelido}?" `:213` |
| `/app/ajustes/limites` | `src/components/limites-tela.tsx` | Título `:45`, frase `:46`, Campo "Limite global (%)" com erro `:49`, apoio `:57`, status "Limites salvos." `:58`, "Salvar limites" `:59` |
| `/app/ajustes/importar-planilha` | `src/components/import-planilha-panel.tsx` | Título `:183`, FileField "Escolher planilha" `:188`, mensagens `aj-msg` `:212,524,594`, aviso de várias abas `:220`, botões de aba (MdFilled/MdOutlined) `:225-283`, MdSelect de aba `:290`, MdSelect "Cartão destino" `:326`, aviso "Sem cartão ativo — importação como PIX." `:360`, MdSelect de coluna `:364`, texto do modelo detectado `:424`, erro `:432`, MdSelect "Escolha o grupo" `:456`, "Calculando o grupo…" `:475`, tabela de prévia `:531`, botões confirmar `:485,556`, erro geral `:595`, recomeçar `:597` |
| `/app/ajustes/importar-fatura` | `src/components/import-pdf-panel.tsx` | Título `:36`, aviso sem cartão `:42`, MdSelect "Cartão destino *" `:45`, FileField `:53`, mensagem `:80`, erro `:85`, MdSelect de linha (Ignorar / Importar como receita) `:90`, tabela de prévia `:100`, botão importar `:174`, relatório "PDF: importados…" `:194,205`, erro `:206`, recomeçar `:208` |
| `/app/ajustes/exportar` | `src/components/exportar-tela.tsx` | Título `:35`, frases, "Exportar CSV" `:38`, "Exportar JSON" `:42`, erro `role="alert"` `:45` (ex.: "Não havia movimento para exportar.", `src/domain/export-orcamento.ts:43`) |
| `/app/ajustes/simulador` | `src/components/simulador-tela.tsx` | Título `:24`, apoio `:25`, vazio "Cadastre um cartão ativo para simular." `:29`, Select Cartão `:32`, CampoData `:51`, Campo Parcelas `:52`, "1ª competência" `:55`, lista de parcelas `:60` |
| `/app/ajustes/exemplo` | `src/components/exemplo-tela.tsx` | Título `:33`, frase `:34`, passo armado "Confirmar exemplo?" `:37-38`, botão "Carregar exemplo" / "Confirmar exemplo" `:41`, status de sucesso ou erro `:44` |
| `/app/ajustes/excluir` | `src/components/excluir-tela.tsx` | Passo 1: título, frase, botão destrutivo "Excluir conta" `:30-40`. Passo 2: frase `:45`, Campo "Digite EXCLUIR para confirmar" com erro "Frase diferente não apaga…" `:46`, erro `role="alert"` `:53`, "Cancelar" `:54`, "Excluir definitivamente" `:64` |

### 3.8 Peças transversais

| Peça | Onde |
|---|---|
| Diálogo "Sair da conta" | `src/components/dialogo-sair.tsx:9` (aberto a partir de `ajustes-moldura.tsx:109` e `conta-tela.tsx:23`) |
| Skeletons de carregamento | `src/app/app/{resumo,orcamento,lancamentos,ano,ajustes}/loading.tsx` |
| EstadoErro de rota | `src/app/app/{resumo,orcamento,lancamentos,ano,ajustes}/error.tsx` |
| 404 | Nenhum. O Next mostra a página padrão em inglês |
| `SessionTelemetry` | `src/components/session-telemetry.tsx` (não desenha nada) |

---

## 4. Matriz de cobertura

### 4.a Existe no artboard e no código

Telas (artboard web ↔ rota/arquivo). Uma divergência visível já percebida vai entre parênteses, para a etapa 4 conferir.

1. `web-entrar` ↔ `/login`, `entrar-form.tsx`
2. `web-entrar-erro` ↔ `/login` com erro, `entrar-form.tsx:67`
3. `web-sessao-expirada` ↔ `/login?sessao=expirada`, `entrar-form.tsx:66` (o artboard não tem "Esqueci a senha" nem "Criar conta"; o código mostra os dois)
4. `web-criar-conta` ↔ `/cadastro`, `criar-conta-form.tsx`
5. `web-esqueci` ↔ `/esqueci-senha`, `esqueci-senha-form.tsx`
6. `web-esqueci-enviado` ↔ `/esqueci-senha` após enviar, `esqueci-senha-form.tsx:48`
7. `web-sair` ↔ `dialogo-sair.tsx` (o artboard põe o diálogo sobre a moldura de entrada; no código ele abre sobre Ajustes)
8. `web-resumo-dados` ↔ `/app/resumo`, `resumo-tela.tsx` (o código tem um botão "Filtros" que o artboard não tem)
9. `web-resumo-alertas` ↔ `/app/resumo` + Painel "Alertas", `resumo-tela.tsx:219` (o artboard mostra nome + frase e "Ver detalhes"; o código mostra uma lista de links)
10. `web-resumo-vazio` ↔ `/app/resumo` sem plano, `resumo-tela.tsx:117`
11. `web-resumo-erro` ↔ `src/app/app/resumo/error.tsx` (texto diferente: "Não foi possível carregar o mês." contra "…o resumo. Verifique sua conexão e tente de novo.")
12. `web-resumo-filtro` ↔ `/app/resumo?pagamento=cartao:<id>` (parcial: faltam os chips no formato "Cartão: Nubank" e a nota explicativa)
13. `web-resumo-tipo` ↔ `/app/resumo?tipo=F` (parcial: faltam a nota e a lista "Fixas por grupo")
14. `web-orc-dados` ↔ `/app/orcamento` + painel de plano, `orcamento-tela.tsx:335` (o artboard tem subtítulo "Alimentação · plano de novembro", "Realizado: R$…" e "Arquivar Mercado" dentro do painel; o código põe Arquivar na linha)
15. `web-orc-alertas` ↔ `/app/orcamento?tipo=V` com estouro, `orcamento-tela.tsx:269`
16. `web-orc-vazio` ↔ `/app/orcamento?tipo=E` sem itens, `orcamento-tela.tsx:277` (texto genérico: "Nenhum item neste tipo" contra "Nenhum item de anuais" + frase própria do tipo)
17. `web-orc-novo-item` ↔ painel "Novo item", `orcamento-tela.tsx:372` (o artboard usa o título "Novo item em Despesas fixas", "Nome do item" e um Select "Grupo"; o código usa "Novo item", "Nome" e um `datalist` "Categoria")
18. `web-orc-arquivar` ↔ diálogo `orcamento-tela.tsx:403` (o código não mostra o aviso "Item arquivado…" depois de confirmar)
19. `web-orc-copiar` ↔ painel de plano com cópia, `orcamento-tela.tsx:360` (o código tem um Switch a mais e a mensagem tem outro texto)
20. `web-lanc-lista` ↔ `/app/lancamentos`, `lancamentos-tela.tsx` (falta o contador "Mostrando x de y")
21. `web-lanc-vazio` ↔ mês sem lançamentos, `lancamentos-tela.tsx:539`
22. `web-lanc-busca-vazia` ↔ `/app/lancamentos?q=uber99`, `lancamentos-tela.tsx:599` (sem botão "Limpar busca" no corpo; o limpar fica no CampoBusca)
23. `web-lanc-registrar` ↔ painel "Registrar lançamento" com erro de valor, `lancamentos-tela.tsx:611`
24. `web-lanc-parcelado` ↔ mesmo painel, crédito + Parcelar + prévia, `lancamentos-tela.tsx:698-716`
25. `web-lanc-editar-escopo` ↔ diálogo "Corrigir parcelamento", `lancamentos-tela.tsx:742` (o código tem 2 opções; o artboard tem 3, incluindo "Todas do parcelamento")
26. `web-lanc-excluir-escopo` ↔ diálogo "Excluir parcela?", `lancamentos-tela.tsx:768` (botão "Excluir lançamento" contra "Excluir")
27. `web-ano-dados` ↔ `/app/ano`, modo Realizado, `ano-tela.tsx`
28. `web-ano-planejado` ↔ `/app/ano`, chip Planejado
29. `web-ano-vazio` ↔ `/app/ano?ano=2027` (falta a sugestão "Copie o planejamento de 2026 para começar.")
30. `web-categorias` ↔ `/app/ajustes/categorias`, `categorias-tela.tsx` (no artboard é uma página sem o menu de Ajustes, com "+ Nova categoria" no cabeçalho e as categorias soltas; no código fica dentro da moldura, com o botão no fim e acordeão por tipo)
31. `web-ajustes-arquivados` ↔ `/app/ajustes/categorias?aba=arquivados`, `categorias-tela.tsx:234` (o código põe chips acima; o artboard não)
32. `web-ajustes-cartoes` ↔ `/app/ajustes/cartoes` + diálogo Desativar, `cartoes-tela.tsx:213`
33. `web-ajustes-conta` ↔ `/app/ajustes/conta`, `conta-tela.tsx` (sem os títulos "Sessão" e "Zona de risco")
34. `web-ajustes-excluir` ↔ `/app/ajustes/excluir`, passo 2, `excluir-tela.tsx:42`
35. `web-ajustes-exemplo` ↔ `/app/ajustes/exemplo`, armado + status, `exemplo-tela.tsx`
36. `web-ajustes-exportar` ↔ `/app/ajustes/exportar`, `exportar-tela.tsx` (o artboard mostra um aviso neutro e um erro juntos; o código tem uma mensagem `role="alert"` só)
37. `web-ajustes-limites` ↔ `/app/ajustes/limites` com erro "Fora de 1 a 100", `limites-tela.tsx`

Componentes presentes no canvas ou nos artboards e usados no site: Botao (4 variantes), Campo, CampoMoeda, CampoData, CampoBusca, Select, Switch (Parcelar), Chips, Banner (info, atenção, erro), Snackbar com Desfazer, Dialogo (primário e destrutivo), FormularioContainer (painel lateral e encaixado), Painel (Alertas), Tabela, TabelaMeses, NavegacaoPrincipal/ShellApp (barra lateral), CabecalhoTela, BlocoSaldo (com Medidor), GradeTotais, GrupoComMedidor, LinhaItem, GraficoSemanas, CartaoVazio, LinhaAjuste, EstadoErro, Avatar, Icone. São 27.

### 4.b Existe no artboard e NÃO existe no código

Telas:
1. `web-404` / `app-404`: não há `not-found.tsx`. Aparece a página padrão do Next.

Partes de tela que faltam:
2. Resumo filtrado: nota "Com filtro de cartão, o planejado não se aplica…" (`web-resumo-filtro`) e "Filtrar por tipo muda só o total…" (`web-resumo-tipo`).
3. Resumo por tipo: lista "Fixas por grupo" com valor por grupo (`web-resumo-tipo`).
4. Resumo filtrado: chips de filtro no formato "Cartão: Nubank" / "Tipo: Fixas" / "Todos os tipos" (o código usa grupos de Chips + Select).
5. Resumo filtrado por cartão: frase "Gasto no Nubank neste mês · sem planejado para cartão" e "não se aplica ao cartão" nos totais.
6. Painel de Alertas: item com nome + frase e o botão "Ver detalhes" (`web-resumo-alertas`).
7. Sino com "N novos" (o código diz "Alertas, N").
8. Lançamentos: contador "Mostrando 12 de 14 lançamentos do mês." (`web-lanc-lista`).
9. Corrigir parcelamento: opção "Todas do parcelamento" (`web-lanc-editar-escopo`).
10. Lançamentos busca vazia: botão "Limpar busca" no corpo do estado vazio.
11. Orçamento: aviso de sucesso "Item arquivado. Os lançamentos antigos continuam no histórico." (`web-orc-arquivar`).
12. Painel de plano: subtítulo "{Categoria} · plano de {mês}", "Realizado: R$…" e a ação "Arquivar {item}" dentro do painel (`web-orc-dados`).
13. Novo item: Select "Grupo" e a mensagem "Nome vazio não grava." (`web-orc-novo-item`).
14. Orçamento vazio: frase própria de cada tipo ("Itens anuais são cobranças que vêm uma vez no ano…").
15. Ano vazio: sugestão e ação de copiar o planejamento do ano anterior (`web-ano-vazio`).
16. Conta: subtítulos "Sessão" e "Zona de risco" e o agrupamento em cartões (`web-ajustes-conta`).
17. Exportar: dois avisos distintos, um neutro ("Não havia movimento…") e um de erro ("Arquivo incompleto…").
18. Cartões: aviso de cartão sem dia de fechamento no formato do artboard (conferir `textoLinhaCartao`).
19. Categorias como página própria com "+ Nova categoria" no cabeçalho (`web-categorias`).

Componentes ou elementos de canvas sem par no site:
20. Radio (grupo de alcance): o DS não tem componente. O site usa `<fieldset>` à mão.
21. Estados "hover", "pressionado" e "carregando" do Botao (`ds-estados-botoes-campos`): `loading` existe na prop, mas nenhuma tela o usa.
22. Campo "somente leitura" (`ds-estados-botoes-campos`): a prop não existe no contrato.
23. RodapeAcoes (módulo 9) e CabecalhoSheet: existem no DS, mas o web não os usa. O FormularioContainer desenha os botões dele mesmo.
24. Medidor solto (ds-componentes, ds-estados-outros): só aparece dentro de BlocoSaldo, GrupoComMedidor e LinhaItem.
25. FAB e barra inferior com pílula: são só do celular, como decidido (o `Fab` web retorna `null`). O `ShellApp` vira barra inferior abaixo de 720 px, mas os artboards web não mostram isso.
26. LinhaLancamento como lista (A: lancamentos, ds-modulos 6): no web aparece só no painel da semana do Resumo.

### 4.c Existe no código e NÃO tem artboard (feito sem referência)

Telas e subtelas:
1. `/app/ajustes/importar-planilha` (`import-planilha-panel.tsx`): tela inteira, com controles legados `Md*`, `FileField` e tabela `imp-tbl`.
2. `/app/ajustes/importar-fatura` (`import-pdf-panel.tsx`): tela inteira, mesmos controles.
3. `/app/ajustes/simulador` (`simulador-tela.tsx`): tela inteira e o vazio "Cadastre um cartão ativo para simular."
4. `/app/ajustes/excluir`, passo 1 (`excluir-tela.tsx:30`). Só existe no app (`excluir-conta-passo1`), não no web.
5. `/app/ajustes/exemplo` no estado inicial ("Carregar exemplo") e com erro "Não foi possível aplicar o exemplo."

Painéis, diálogos e formulários:
6. Painel lateral da semana no Resumo (`resumo-tela.tsx:232`) e o vazio "Nenhum lançamento nesta semana."
7. Painel "Alertas" vazio: "Nenhum alerta neste mês." (`resumo-tela.tsx:221`).
8. Painel "Editar lançamento" e o botão "Excluir lançamento" dentro dele (`lancamentos-tela.tsx:613,726`).
9. Diálogo "Excluir lançamento?" para um lançamento único (`lancamentos-tela.tsx:770`).
10. Painéis "Adicionar cartão" / "Editar cartão" (`cartoes-tela.tsx:159`).
11. Painéis "Nova categoria" / "Renomear" e o diálogo "Arquivar {categoria}?" (`categorias-tela.tsx:199,219`).
12. Diálogo "Sair da conta" aberto sobre Ajustes (o artboard só o mostra sobre a moldura de entrada).

Estados e mensagens:
13. Carregando (Skeleton) das 5 áreas (`loading.tsx`). Não há artboard de carregamento.
14. Erro de rota em Orçamento, Lançamentos, Ano e Ajustes (`error.tsx`). Só o Resumo tem artboard.
15. Erro inline do Ano ao trocar de ano (`ano-tela.tsx:90`).
16. Resumo: botão "Filtros", Chips de Pagamento, Select de Categoria (`resumo-tela.tsx:155-184`).
17. Lançamentos: "Nenhum lançamento com esses filtros." (`:605`), snackbar "Lançamento salvo." e "Não foi possível desfazer…" (`:219-223`).
18. Orçamento: texto "demais alertas" (`:270`), erros do painel de plano ("Janeiro não tem mês anterior neste ano.").
19. Orçamento: Switch "Aplicar também aos próximos meses" (`:354`).
20. Cartões: vazio "Nenhum cartão ativo." e a seção "Inativos" (`cartoes-tela.tsx:126,147`).
21. Categorias: status "Categoria arquivada.", acordeão por tipo, vazio "Nenhum item arquivado." (`categorias-tela.tsx:137,143,241`).
22. Limites: status "Limites salvos." (`limites-tela.tsx:58`). Só existe no artboard do app (`feedback`).
23. Criar conta com erro ("Já existe uma conta com esse e-mail.", falha). Só existe no app (`criar-conta`), não no web.
24. Skip link "Ir para o conteúdo" e o botão "Voltar" do menu de Ajustes em tela estreita.
25. Layout abaixo de 720 px (barra inferior, painel de Ajustes "só menu") no web.

Componentes:
26. MenuAcoes, BotaoIcone e Checkbox: estão no DS, sem artboard e sem uso no site.
27. Controles legados `MdFilledButton`, `MdOutlinedButton`, `MdSelect`, `MdOption`, `FileField` (`controles-ajuste.tsx`, `file-field.tsx`).
28. `ArquivarItemButton` (código morto).
29. Implementação legada do DS em `src/base` e `src/modulos`.

---

## 5. Mapa artboard → rota/estado (para as capturas)

Pré-requisitos: sessão ativa (conta de teste da auditoria) e dados do mês de novembro de 2026 parecidos com os do artboard: receitas 8.200, fixas 3.590/3.610, variáveis 1.221/1.400, Lazer estourado, Alimentação acima de 80 %, um parcelamento em crédito e um cartão "Nubank". Viewport 1280 × 800. Mês na query: `mes=2026-11`.

| Artboard (`telas-web/`) | Rota | Estado necessário | Como chegar |
|---|---|---|---|
| `web-entrar.dc.html` | `/login` | Sem sessão, formulário limpo | Abrir a URL deslogado |
| `web-entrar-erro.dc.html` | `/login` | Banner de credencial errada | Preencher um e-mail válido e uma senha errada, clicar "Entrar" |
| `web-sessao-expirada.dc.html` | `/login?sessao=expirada` | Banner de atenção | Abrir a URL deslogado (ou abrir uma rota `/app/*` sem sessão) |
| `web-criar-conta.dc.html` | `/cadastro` | Formulário preenchido, sem erro | Abrir a URL deslogado e preencher Nome, E-mail e Senha |
| `web-esqueci.dc.html` | `/esqueci-senha` | Formulário com e-mail | Abrir a URL e preencher o e-mail |
| `web-esqueci-enviado.dc.html` | `/esqueci-senha` | Depois do envio | Preencher o e-mail e clicar "Enviar link" |
| `web-sair.dc.html` | `/app/ajustes/conta` | Diálogo "Sair da conta" aberto | Clicar "Sair da conta" no menu de Ajustes ou na tela Conta. Não confirmar |
| `web-404.dc.html` | qualquer rota inexistente, ex. `/app/nao-existe` | 404 | Abrir a URL. Hoje mostra a página padrão do Next (lacuna) |
| `web-resumo-dados.dc.html` | `/app/resumo?mes=2026-11` | Mês com plano e lançamentos, um alerta de atenção | Abrir a URL |
| `web-resumo-alertas.dc.html` | `/app/resumo?mes=2026-11` | Painel "Alertas" aberto, com 2 alertas (um estouro) | Clicar no sino do cabeçalho |
| `web-resumo-vazio.dc.html` | `/app/resumo?mes=<mês sem plano>`, ex. `2027-03` | Sem plano e sem lançamentos | Abrir a URL de um mês vazio (ou usar a conta vazia) |
| `web-resumo-erro.dc.html` | `/app/resumo` | `error.tsx` do segmento | Forçar falha de leitura (banco fora do ar ou derrubar o servidor de dados) e recarregar. Não dá para chegar por clique |
| `web-resumo-filtro.dc.html` | `/app/resumo?mes=2026-11&pagamento=cartao:<id do Nubank>` | Filtro de cartão ativo, sem lançamentos no cartão | Abrir a URL, ou clicar "Filtros" e escolher o cartão nos Chips de Pagamento |
| `web-resumo-tipo.dc.html` | `/app/resumo?mes=2026-11&tipo=F` | Filtro de tipo Fixas | Abrir a URL, ou "Filtros" → chip "Fixas" |
| `web-orc-dados.dc.html` | `/app/orcamento?mes=2026-11&tipo=F` | Fixas com grupos; painel de plano aberto num item | Abrir a URL, abrir um grupo e clicar num item (Mercado está em Variáveis: `tipo=V&aberta=Alimentação`) |
| `web-orc-alertas.dc.html` | `/app/orcamento?mes=2026-11&tipo=V&aberta=Alimentação&aberta=Lazer` | Banner de estouro, grupos Alimentação e Lazer | Abrir a URL |
| `web-orc-vazio.dc.html` | `/app/orcamento?mes=2026-11&tipo=E` | Tipo Anuais sem itens | Abrir a URL com uma conta sem itens anuais |
| `web-orc-novo-item.dc.html` | `/app/orcamento?mes=2026-11&tipo=F` | Painel "Novo item" aberto com o erro de nome vazio | Clicar "Novo item em Fixas" e depois "Salvar" sem nome |
| `web-orc-arquivar.dc.html` | `/app/orcamento?mes=2026-11&tipo=F&aberta=Contas` | Diálogo "Arquivar {item}?" aberto | Abrir o grupo e clicar "Arquivar" na linha. Não confirmar |
| `web-orc-copiar.dc.html` | `/app/orcamento?mes=2026-11&tipo=F&aberta=Moradia` | Painel de plano de Aluguel + mensagem "Não há plano de 2025…" | Clicar em Aluguel e depois "Copiar ano anterior" |
| `web-lanc-lista.dc.html` | `/app/lancamentos?mes=2026-11` | Tabela com lançamentos + snackbar "Lançamento excluído" | Abrir a URL. Para o snackbar: abrir um lançamento, "Excluir lançamento", confirmar (exige dado descartável) |
| `web-lanc-vazio.dc.html` | `/app/lancamentos?mes=<mês sem lançamentos>` | Mês vazio | Abrir a URL de um mês sem lançamentos |
| `web-lanc-busca-vazia.dc.html` | `/app/lancamentos?mes=2026-11&q=uber99` | Busca sem resultado | Abrir a URL, ou digitar "uber99" na busca |
| `web-lanc-registrar.dc.html` | `/app/lancamentos?mes=2026-11` | Painel "Registrar lançamento" com erro de valor | Clicar "Registrar", escolher o item, deixar o valor vazio e clicar "Salvar" |
| `web-lanc-parcelado.dc.html` | `/app/lancamentos?mes=2026-11` | Painel com Pagamento Crédito, Parcelar ligado e prévia | Clicar "Registrar", preencher, Pagamento = Crédito, ligar "Parcelar", Parcelas = 3 |
| `web-lanc-editar-escopo.dc.html` | `/app/lancamentos?mes=2026-11` | Diálogo "Corrigir parcelamento" | Clicar numa parcela, alterar um campo e "Salvar" |
| `web-lanc-excluir-escopo.dc.html` | `/app/lancamentos?mes=2026-11` | Diálogo "Excluir parcela?" com 3 opções | Clicar numa parcela e depois "Excluir lançamento". Não confirmar |
| `web-ano-dados.dc.html` | `/app/ano?ano=2026` | Modo Realizado | Abrir a URL |
| `web-ano-planejado.dc.html` | `/app/ano?ano=2026` | Modo Planejado | Abrir a URL e clicar no chip "Planejado" |
| `web-ano-vazio.dc.html` | `/app/ano?ano=2027` | Ano sem plano nem lançamentos | Abrir a URL ou clicar › a partir de 2026 |
| `web-categorias.dc.html` | `/app/ajustes/categorias` | Aba Categorias com Fixas e Variáveis abertas | Abrir a URL e expandir os tipos (ou `?tipo=F`) |
| `web-ajustes-arquivados.dc.html` | `/app/ajustes/categorias?aba=arquivados` | Com 2 itens arquivados | Abrir a URL, ou "Itens arquivados" no menu |
| `web-ajustes-cartoes.dc.html` | `/app/ajustes/cartoes` | Dois cartões (um sem fechamento) e o diálogo "Desativar Nubank?" | Abrir a URL e clicar "Desativar" no Nubank. Não confirmar |
| `web-ajustes-conta.dc.html` | `/app/ajustes/conta` | Padrão | Abrir a URL |
| `web-ajustes-excluir.dc.html` | `/app/ajustes/excluir` | Passo 2 com frase errada | Clicar "Excluir conta", digitar uma frase diferente de EXCLUIR. Não confirmar |
| `web-ajustes-exemplo.dc.html` | `/app/ajustes/exemplo` | Armado (e depois status de sucesso) | Clicar "Carregar exemplo" uma vez. O sucesso exige o segundo toque, que altera os planos (só numa conta descartável) |
| `web-ajustes-exportar.dc.html` | `/app/ajustes/exportar` | Mensagem "Não havia movimento para exportar." | Numa conta sem movimento, clicar "Exportar CSV" |
| `web-ajustes-limites.dc.html` | `/app/ajustes/limites` | Campo com 150 e erro "Fora de 1 a 100" | Digitar 150 e clicar "Salvar limites" |

Telas do código sem artboard que valem captura para o registro (4.c): `/app/ajustes/importar-planilha`, `/app/ajustes/importar-fatura`, `/app/ajustes/simulador`, `/app/ajustes/excluir` (passo 1), painel da semana no Resumo (clicar "Ver detalhes da semana N"), "Editar lançamento" (clicar numa linha), "Adicionar cartão", "Nova categoria", skeletons (rede lenta) e o layout abaixo de 720 px.
