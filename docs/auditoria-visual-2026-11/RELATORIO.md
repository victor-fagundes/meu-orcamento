# Relatório final · Auditoria visual do Meu Orçamento

Data: 2026-11-29. Etapa 6 de 6. Somente leitura: nada em `src/`, `packages/` ou `docs/` foi alterado, e nada foi commitado.

Para quem é: o PM. Cada problema é explicado em linguagem simples e traz um endereço técnico (`arquivo:linha`) para quem for corrigir.

**Como ler as referências**
- `02-E2`, `03-A2`, `05-T11`: achado E2 do `02-fundamentos.md`, A2 do `03-componentes.md`, T11 do `05-textos.md`.
- `Resumo R01`, `Orç P1`, `Lanç L02`, `Entrada EV1`, `Ajustes AJ1`: achado da etapa 4 (`04-telas.md` e `telas/*.md`), com o nome da área na frente.
- Abreviações de arquivo:
  - **BASE** = `packages/design-system/src/web/base.css`
  - **GLOB** = `src/app/globals.css`
  - **OT** = `src/components/orcamento-tela.tsx`
  - **LT** = `src/components/lancamentos-tela.tsx`
  - **RT** = `src/components/resumo-tela.tsx`
- Gravidade: **alta** muda a marca, a leitura ou impede o uso. **Média** é perceptível. **Baixa** é acabamento.
- Causa:
  - **token**: valor de cor, medida ou fonte;
  - **componente**: peça do design system (DS);
  - **montagem**: como a tela foi montada com as peças, incluindo textos e regras da tela;
  - **referência**: falta artboard, ou a identidade se contradiz.

---

## 1. Resumo em números

### 1.1 Por gravidade

| Etapa | Alta | Média | Baixa | Total |
|---|---|---|---|---|
| 02 · Fundamentos (tokens, tipo, grade, contraste) | 3 | 14 | 32 | **49** |
| 03 · Componentes do DS | 5 | 24 | 15 | **44** |
| 04 · Telas: Entrada | 3 | 11 | 6 | 20 |
| 04 · Telas: Resumo | 3 | 14 | 17 | 34 |
| 04 · Telas: Orçamento | 11 | 25 | 11 | 47 |
| 04 · Telas: Lançamentos | 5 | 15 | 8 | 28 |
| 04 · Telas: Ano e Ajustes | 7 | 33 | 22 | 62 |
| **04 · Telas (soma)** | **29** | **98** | **64** | **191** |
| 05 · Textos | 4 | 42 | 49 | **95** |
| **Total** | **41** | **178** | **160** | **379** |

Como foram contados:
- **02:** o arquivo não tinha total. A tabela tem 51 linhas com gravidade. Saíram 5 linhas que repetem os achados estruturais E1, E2, E4 e E5 do próprio arquivo: as duas linhas de marca (E2), a linha "Entrada 400" (E1), "Status da paleta" (E4) e "Reduzir movimento nativo" (E5). Entraram 3 itens das notas de contraste (§7) que não estavam em tabela: o foco do campo de arquivo (alta), o limite visual do campo (média) e o foco do FAB (baixa). O resultado é 49 (3 altas, que batem com o §10 do arquivo).
- **03:** 44, igual ao informado.
- **04:** a recontagem da tabela de **Ano e Ajustes** dá **33 médias (62 achados)**, e não 32 (61), como diz o resumo da área. Foram contadas as linhas de AN2 a IF2 que têm gravidade M. As outras quatro áreas batem com o informado. Por isso o 04 soma **191**, e não 190. Se o PM preferir o número oficial da área, o total geral cai para 378.
- **05:** 95, igual ao informado. São 88 linhas da tabela (a T86 tem barras dentro do texto e foi conferida à mão) mais 7 itens das seções 3 e 4: a página 404, o percentual arredondado, a falta de `global-error`, as exceções cruas, o "1800,00" e o hífen no negativo.
- O script de apoio está em `scripts/etapa6/` (`contar-02.mjs` e `contar-04-05.mjs`).

### 1.2 Por causa

| Etapa | Token | Componente do DS | Montagem da tela | Falta de referência | Total |
|---|---|---|---|---|---|
| 02 | 20 | 9 | 6 | 14 | 49 |
| 03 | 2 | 39 | 0 | 3 | 44 |
| 04 Entrada | 2 | 0 | 18 | 0 | 20 |
| 04 Resumo | 1 | 9 | 20 | 4 | 34 |
| 04 Orçamento | 0 | 12 | 31 | 4 | 47 |
| 04 Lançamentos | 1 | 12 | 12 | 3 | 28 |
| 04 Ano e Ajustes | 0 | 7 | 47 | 8 | 62 |
| 05 | 0 | 7 | 49 | 39 | 95 |
| **Total** | **26** | **95** | **183** | **75** | **379** |

Cruzando gravidade e causa no total:

| | Token | Componente | Montagem | Referência |
|---|---|---|---|---|
| Alta (41) | 3 | 13 | 24 | 1 |
| Média (178) | 5 | 53 | 103 | 17 |
| Baixa (160) | 18 | 29 | 56 | 57 |

**Onde a causa foi classificada neste relatório.** O 02 não tinha coluna de causa. Todos os seus 49 itens foram classificados aqui:
- "FALTA NA IDENTIDADE" e "identidade inconsistente" contaram como **referência**.
- Valores e tokens contaram como **token**.
- Medidor, ícone, sheet, painel, alvos e código órfão contaram como **componente**.
- Campo de arquivo, painel da marca, título de Ajustes, seta de Categorias e tabelas da importação contaram como **montagem**.

No 04 e no 05, quando a coluna citava duas causas (por exemplo "montagem + componente"), valeu a **primeira**. "Microcopy" e "domínio" contaram como montagem, e "sem ref." ou "artboard" como referência.

Atenção: no 04, R01 (Resumo) ficou como montagem, enquanto L01 (Lançamentos) e P1 (Orçamento) ficaram como componente. Os três têm a **mesma causa raiz** no `base.css` (seção 2, grupo 1). A soma de "componente" está, portanto, um pouco subestimada.

### 1.3 Duplicatas e problemas únicos de gravidade alta

Muitos achados aparecem em mais de uma etapa: o mesmo problema visto do componente (03), do token (02), da tela (04) e do texto (05). As etapas 04 e 05 citam os achados anteriores, mas algumas linhas entram de novo na contagem porque mudam a montagem da tela. Exemplos: `Lanç L05` = `03-A3`, `Orç F16` = `03-A2` e `Entrada EN6` = `02-E2`.

Juntando as duplicatas, as **41 altas viram 28 problemas únicos**:

| # | Problema único de gravidade alta | Achados que o compõem |
|---|---|---|
| 1 | Barra inferior por cima de painéis e diálogos: no celular não dá para salvar | Resumo R16, Orç R2, Orç N5, Lanç L02, Ajustes CA5 |
| 2 | Sem folha de baixo no celular | Orç P2, Lanç L03 (e parte do Orç N5) |
| 3 | Regras soltas no `base.css` anulam o layout de desktop | Resumo R01, Orç P1, Lanç L01 |
| 4 | 100 % do plano: banner "estourou" × medidor "No limite" | Orç F7, 05-T11 |
| 5 | Página 404 padrão do Next, em inglês | Entrada N1, 05 (seção 4) |
| 6 | Marca some no tema escuro | 02-E2, Entrada EN6 |
| 7 | Foco invisível no campo de arquivo | 02 §7, Ajustes IP1 |
| 8 | Datas ISO na prévia da importação | Ajustes IP2, 05-T89 |
| 9 | Barra inferior transborda em 390 ("Ajustes" cortado) | 03-A2, Orç F16 |
| 10 | `tokens.css` fora do gerador (teste falhando) | 02-E1 |
| 11 | GrupoComMedidor repete o nome da categoria | 03-A1 |
| 12 | Tabela com números à esquerda | 03-A3 |
| 13 | Confirmação do MenuAcoes sem pergunta nem consequência | 03-A4 |
| 14 | Gráfico de semanas diferente do artboard | 03-A5 |
| 15 | "Link enviado" sem ação principal | Entrada EV1 |
| 16 | Filtro por tipo não mostra "Fixas por grupo" | Resumo R25 |
| 17 | Total do tipo sem hierarquia | Orç F1 |
| 18 | "Arquivar" em cada linha, em azul | Orç F5 |
| 19 | Celular sem FAB, com o título quebrando em 3 linhas | Orç F14 |
| 20 | Erro do Novo item fora do campo (campos feitos à mão) | Orç N1 |
| 21 | Vazio do Orçamento nunca aparece numa conta nova | Orç V1 |
| 22 | Tabela de Lançamentos sem versão de celular | Lanç L04 |
| 23 | Snackbar com Desfazer fora da tela | Lanç L21 |
| 24 | Ano sem versão de celular (mês atual fora da tela) | Ano AN1 |
| 25 | Ajustes no celular abre em Categorias, não no menu | Ajustes AJ1 |
| 26 | Ajustes em 720 px: página com 180 px e rolagem lateral | Ajustes AJ2 |
| 27 | Link "Esqueci a senha" da Conta com cerca de 2:1 no escuro | Ajustes CO1 |
| 28 | Texto do estouro sem o valor excedente e sem ação | 05-T12 |

---

## 2. Primeiro: problemas de token e de design system

Corrigir cada um destes uma vez conserta várias telas. A lista está em ordem de gravidade.

### 2.1 Gravidade alta

**G1. Regras soltas no `base.css` anulam a media query de 720 px**
- **O que é:** três regras sem media query vêm *depois* das regras de desktop e as anulam. Em telas largas, os blocos ficam empilhados e encolhidos.
- **Telas:**
  - Resumo: saldo e totais empilhados, com 600 px vazios à direita.
  - Orçamento: o painel de plano cai abaixo da lista, fora da tela.
  - Lançamentos: a busca fica com 360 px de *altura* e os filtros vão para a direita.
- **Gravidade:** alta.
- **Onde corrigir:**
  - BASE:290 (`.mo-resumo__topo`) anula BASE:261-266.
  - BASE:287 (`.mo-orcamento__corpo`) anula BASE:268-273.
  - BASE:395 (`.mo-lancamentos__filtros`) anula BASE:274-275.
  - A correção é mover as três regras para `@media (max-width: 719px)` ou para antes do bloco de 720.
- **Achados:** Resumo R01 e R13 · Orç P1 e C4 · Lanç L01 e L23 · 04 "Padrões" 1.

**G2. A barra inferior fica por cima de painéis e diálogos**
- **O que é:** abaixo de 720 px, a barra de navegação cobre "Cancelar" e "Salvar". **Não dá para salvar um lançamento, um item, uma categoria ou um cartão no celular.** O roteiro de captura falhou ao clicar em Salvar (arquivos `FALHA_*`). A partir de 720 px, o mesmo empilhamento deixa a barra lateral clara por cima do fundo escurecido.
- **Telas:**
  - Lançamentos: registrar, editar e corrigir parcelamento.
  - Orçamento: Novo item e diálogo de arquivar.
  - Resumo: painéis Alertas e Semana.
  - Ajustes: Nova categoria e Adicionar cartão.
  - Diálogos Sair e Desativar.
- **Gravidade:** alta. É o que mais bloqueia o uso.
- **Onde corrigir:** `.mo-dialogo-fundo` (BASE:67) e `.mo-formulario-fundo` (BASE:87) não têm `z-index`. `.mo-nav` tem `z-index: 2` (BASE:215), e a barra lateral é `sticky` com `z-index: 2` (BASE:224). Falta uma escala de camadas em token (por exemplo navegação < fundo < painel < snackbar).
- **Achados:** Resumo R16 · Orç R2 e N5 · Lanç L02 e L12 · Ajustes CA5 e AJ9 · 04 "Padrões" 2.

**G3. Falta a folha de baixo no celular**
- **O que é:** no celular, os formulários abrem como painel lateral de altura total, ou ficam encaixados no fim da página. O certo é uma folha que sobe de baixo, com topo arredondado de 28 px e puxador. O componente até tem a opção (`folhaNaEstreita`), mas nenhuma tela a usa. E a própria folha do web não tem o raio nem o puxador.
- **Telas:** Orçamento (plano e Novo item), Lançamentos (registrar e editar), Categorias e Cartões.
- **Gravidade:** alta.
- **Onde corrigir:**
  - Componente: `packages/design-system/src/web/formulario-container.tsx` e BASE:92-93 (raio e puxador). Vale tornar a folha o **padrão** abaixo de 720 px.
  - Telas que não passam a opção: OT:372 e LT:611-618.
  - Painel de plano: OT:335-337 usa `encaixado`, que no celular vai para o fim da página.
- **Achados:** 02 §3 "Sheet 28" · 03-M18 · Orç P2 e N5 · Lanç L03 · Ajustes CA5 · 04 "Padrões" 3.

**G4. A marca muda no tema escuro**
- **O que é:** no escuro, o símbolo amarelo da entrada fica com a carteira cinza-clara e a aba azul-clara, com contraste de 1,02:1. Ele praticamente some. A regra da identidade é "a marca não muda no escuro". A barra lateral acerta, mas com cor escrita direto no código.
- **Telas:** todas as de entrada (Entrar, Criar conta, Esqueci, Sessão expirada).
- **Gravidade:** alta.
- **Onde corrigir:**
  - Criar `--md-brand-ink` (#191C20) e `--md-brand-blue` (#0058BE) em `packages/design-system/src/core/tokens.ts`, `css.ts` e `tokens.css`, iguais nos dois temas.
  - Usar os tokens em BASE:408-410 e em `packages/design-system/src/web/navegacao-principal.tsx:12-14`.
  - De quebra, transformar o SVG duplicado em um componente de marca do DS. Hoje há dois desenhos: `src/components/entrada-moldura.tsx:5-11` e `navegacao-principal.tsx:10-16`.
- **Achados:** 02-E2 e 02 §1.1, §1.2, §7.2 · Entrada EN6.

**G5. `tokens.css` foi editado à mão e saiu do gerador**
- **O que é:** o arquivo de tokens tem uma variável (`--entrada-largura: 400px`) que o gerador não produz, e o teste de sincronia **falha**. Se alguém regerar os tokens, a variável some e o formulário de entrada passa a ocupar a largura toda.
- **Telas:** todas as de entrada. Hoje o problema está latente.
- **Gravidade:** alta.
- **Onde corrigir:** incluir `entradaLargura` em `packages/design-system/src/core/css.ts:48-59` e regerar `tokens.css` (CSS:71). O teste é `tests/tokens-sync.test.ts:8`, e o uso está em BASE:414.
- **Achados:** 02-E1.

**G6. A barra inferior transborda em 390 px**
- **O que é:** as 5 abas não cabem. "Ajustes" fica cortado na borda direita (a barra mede 403 px numa tela de 390). O item ativo recebe o fundo inteiro, com 69 px de altura, e não a pílula em volta do ícone.
- **Telas:** todas as da área logada no celular.
- **Gravidade:** alta.
- **Onde corrigir:** a regra `.mo-shell__nav .mo-nav__item` no bloco da barra inferior do `base.css` (perto de BASE:213-215) usa `flex: 1` sem `min-width: 0`, com padding de 12 px e um rótulo que não encolhe. A pílula precisa ficar só em volta do ícone.
- **Achados:** 03-A2 · Orç F16 · Lanç L27 · Resumo (cita A2).

**G7. Regra de estado em 100 % do plano**
- **O que é:** com o gasto **igual** ao plano, o banner diz "Moradia: estourou" em vermelho, e o medidor da mesma categoria diz "No limite do planejado" em azul. São duas leituras opostas na mesma tela. As frases dos alertas também não seguem o artboard:
  - não mostram o valor do estouro nem o que fazer;
  - usam o formato "{categoria}: …";
  - têm erro de concordância ("Despesas do mês estourou");
  - usam "orçamento" no lugar de "plano";
  - arredondam o percentual de um jeito diferente do medidor: 82 % no alerta e 81 % no medidor.
- **Telas:** Resumo (banner e painel Alertas) e Orçamento (banner de todos os tipos).
- **Gravidade:** alta.
- **Onde corrigir:** em `src/domain/alertas.ts:103-108`, o teste é `pct >= 100` (e o do total, em `:76-79`). O DS usa `realizado > planejado` (`packages/design-system/src/core/formatters.ts:95-96`). As frases estão em `alertas.ts:79,85,96,108,115`, e o arredondamento `toFixed(0)` em `:85,115`. Uma correção nesse arquivo resolve 05-T11 a T15 nas duas telas.
- **Achados:** Orç F7, F8 e A4 · Resumo R09 e R18 · 05-T11, T12, T13, T14 e T15 · 05 §3 (percentual) · 04 "Padrões" 5.

**G8. Foco invisível no campo de arquivo**
- **O que é:** quem usa o teclado não vê onde está o foco ao escolher a planilha ou a fatura.
- **Telas:** Importar planilha e Importar fatura.
- **Gravidade:** alta (acessibilidade).
- **Onde corrigir:** em GLOB:65-83 e `src/components/file-field.tsx:19-33`, o input fica recortado em 1 px, e nem `.file-field` nem `.outline` têm `:focus-within`. O ideal é levar o FileField para o DS, com o foco padrão.
- **Achados:** 02 §7 · Ajustes IP1.

**G9. GrupoComMedidor repete o nome**
- **O que é:** "Moradia" aparece no cabeçalho do grupo e de novo logo acima da barra.
- **Telas:** Orçamento, em todas as categorias.
- **Gravidade:** alta no componente e média na tela.
- **Onde corrigir:** o `Medidor` sempre desenha o rótulo (`packages/design-system/src/web/medidor.tsx:10`) quando é chamado em `web/modulos/grupo-com-medidor.tsx:102`. O `base.css` só esconde esse cabeçalho dentro de `.mo-bloco-saldo`. Vale criar uma prop para esconder o rótulo.
- **Achados:** 03-A1 · Orç F3 · 05-T10.

**G10. Tabela com os números à esquerda**
- **O que é:** a coluna "Valor" fica alinhada à esquerda, e os números não formam coluna.
- **Telas:** Lançamentos. As tabelas da importação e de arquivados têm o mesmo defeito, e ainda não usam dígitos tabulares.
- **Gravidade:** alta.
- **Onde corrigir:** `.mo-tabela th, .mo-tabela td` (BASE:280) vence `.mo-tabela__numero` (BASE:281) por especificidade. Também `.imp-tbl` (GLOB:52-53) e `.mo-ajustes__tabela` (BASE:332-335).
- **Achados:** 03-A3 · Lanç L05 · Ajustes IP6 · 02 §2 "Dígitos tabulares".

**G11. Snackbar sem posição fixa**
- **O que é:** o aviso "Lançamento excluído · Desfazer" aparece no fim da página, depois da tabela, fora da área visível. No celular ainda ficaria atrás da barra. Na prática, o "desfazer por 10 segundos" fica invisível.
- **Telas:** Lançamentos (e qualquer tela que use o Snackbar).
- **Gravidade:** alta. Vista só no código.
- **Onde corrigir:** `.mo-snackbar` (BASE:43-49) não tem `position: fixed` nem `z-index`. O Snackbar é o último filho do `<main>` em LT:801-806.
- **Achados:** Lanç L21.

**G12. Gráfico de semanas**
- **O que é:** o artboard mostra um cartão "Gasto por semana" com barras verticais e "Média diária: R$ x em N dias". O site mostra barras horizontais, um link "Ver detalhes da semana N" em cada barra, "R$ 0,00" nas semanas vazias, nenhum título visível e nenhum cartão.
- **Telas:** Resumo.
- **Gravidade:** alta.
- **Onde corrigir:** `packages/design-system/src/web/modulos/grafico-semanas.tsx:24,36,42`.
- **Achados:** 03-A5 · Resumo R07 e R33 · 05-T17 e T18.

**G13. Confirmação do MenuAcoes**
- **O que é:** título, frase e botão repetem "Arquivar Mercado", sem pergunta e sem dizer a consequência. A ação destrutiva também tem a mesma cor das outras ações.
- **Telas:** nenhuma hoje, porque o componente não é usado no site. Mas quem o usar herda o problema.
- **Gravidade:** alta.
- **Onde corrigir:** `packages/design-system/src/web/menu-acoes.tsx`. O contrato `AcaoMenu` precisa de campos de pergunta e de consequência.
- **Achados:** 03-A4 e B13.

### 2.2 Gravidade média

| # | O que é | Telas afetadas | Onde corrigir | Achados |
|---|---|---|---|---|
| G14 | **Raio de cartão 16 em vez de 20 no web.** Só o bloco do saldo usa 20. Falta um token de raio de cartão web (o artboard também mistura 16 e 20) | Resumo, Orçamento, Lançamentos (vazio), Ano | BASE:108, 133, 140, 156, 179 | 02 §3 · 03-M23 · Lanç L10 |
| G15 | **Interruptor (Switch) sem trilho.** É uma pílula que só muda de cor: o estado depende só da cor (CHECKLIST 10) | Lançamentos (Parcelar), Orçamento (Aplicar aos próximos meses) | `packages/design-system/src/web/switch.tsx:6-18`, BASE:357-363 | 03-M6 · Lanç L15 · Orç P8 |
| G16 | **Chips:** um só componente faz o papel de chip de filtro e de seletor segmentado; os 4 tipos não ficam em 4 colunas iguais; o chip tem 35 px de altura (abaixo de 48); a seleção aparece pouco no claro | Orçamento, Resumo (filtros), Ano, Categorias | `packages/design-system/src/web/chips.tsx`, BASE:53-55 | 03-M4, M5, B12 · Orç F10, F12 · Resumo R22, R28 · Ano AN2 · Ajustes CA4 |
| G17 | **Ações do formulário presas no rodapé do painel** (`margin-top: auto`), à direita e sem sombra. `RodapeAcoes` existe e não é usado | Novo item, Registrar, Nova categoria, plano | BASE:90; `web/formulario-container.tsx` | 03-M17, B9 · Orç N4, P9 · Lanç L14 · Ajustes CA6 |
| G18 | **Painel genérico com 480 px de altura total** em vez de popover de 360 | Resumo (Alertas, Semana) | BASE:299; `web/painel.tsx` | 02 §5 · 03-M20 · Resumo R15, R32 |
| G19 | **Valores quebram a linha** ("R$" de um lado e o número do outro): falta `nowrap`, e a lista usa espaço comum | Resumo (saldo, totais, semana), Lançamentos | `web/modulos/bloco-saldo.tsx`, `grade-totais.tsx`, `linha-lancamento.tsx`; `src/domain/lancamentos-lista.ts:68` | 03-M11 · Resumo R31 · Lanç L04 |
| G20 | **CabecalhoTela sem versão estreita nem intermediária.** O título quebra em 2 ou 3 linhas em 390 e em 720, e não há "‹ mês ›" centralizado | Resumo, Orçamento, Lançamentos | `web/modulos/cabecalho-tela.tsx`; BASE:233 | 03-M16 · Resumo R03 · Orç F14 · Lanç L11 |
| G21 | **Alvos de toque abaixo de 48 px:** setas 36, sino e olho 40, cabeçalho do grupo cerca de 24, linha da tabela cerca de 39, rádios cerca de 16, campo de arquivo 44 | Resumo, Orçamento, Lançamentos, Ano, Importação | BASE:115, 119-120, 141, 280, 292, 398-399; GLOB:57, 76 | 02 §3 · Resumo R04 · Orç F12 · Lanç L19, L28 · Ano AN5 |
| G22 | **Fundo escurecido sem token** e quase invisível no escuro: rgba fixo, sem valor para o tema escuro | Diálogos e painéis no escuro | BASE:67, 87 | 02 §1.1 · 03-B10 · Lanç L13 |
| G23 | **Tamanho 20 do ícone é ignorado:** o CSS força 24 | Resumo (olho), linhas de ajuste | BASE:106 sobrepõe `web/icone.tsx:10-11` | 02 §4 · 03-B6 · Resumo R14 |
| G24 | **Falta um componente de opção única (Radio).** As telas usam rádios nativos de 16 px, sem opção pré-selecionada, e o botão abre desativado | Lançamentos (corrigir e excluir parcela) | novo componente no DS; uso em LT:754-763, 781-796 | 01 §4.b-20 · Lanç L19, L20 |
| G25 | **Falta um componente de cartão genérico.** Ajustes, Lançamentos e a lista do Orçamento ficam soltos no fundo, ou um cartão por categoria | Ajustes (todas as subpáginas), Lançamentos, Orçamento | novo componente no DS | 03 "Peças pedidas" · Ajustes AJ7 · Orç F2 · Lanç L06, L08 |
| G26 | **Tabela (aparência):** cabeçalho em 16 px negrito, legenda visível, sem cartão; sem modo lista para o celular | Lançamentos | `web/tabela.tsx`, BASE:278-284 | 03-M14 · Lanç L04, L06 |
| G27 | **TabelaMeses:** "Nov mês atual" visível, linhas de tipo sem fundo, Total sem negrito, sem modo lista no celular, zero vira "—" | Ano | `web/modulos/tabela-meses.tsx:21,24`; `src/modulos/tabela-meses.ts:10` | 03-M15, B15 · Ano AN1, AN3 · 05-T09, T59 |
| G28 | **Linhas e cartões clicáveis sem hover nem pressionado.** Só o botão tem esses estados | Todas | BASE (faltam regras de `:hover` e `:active` nas linhas) | 03-M3 |
| G29 | **Botão:** "carregando" parece desativado, e o texto longo quebra para fora do botão | Todas que usarem `loading` | `web/botao.tsx`, BASE:5-16 | 03-M1, M2 |
| G30 | **BlocoSaldo:** frase em 12 px negrito colorido em vez de 14 px secundário; no celular deveria ficar sem cartão | Resumo | `web/modulos/bloco-saldo.tsx` | 03-M10 · Resumo R06, R38 |
| G31 | **Campos:** CampoMoeda sem ponto de milhar ("1800,00"); CampoBusca com rótulo e "Limpar" sempre visíveis, mais o × nativo; Checkbox espremido; Avatar com 32 px | Orçamento, Lançamentos, Conta | `web/campo-moeda.tsx` (`textoDoCampoMoeda`), `web/campo-busca.tsx:9-19`, `web/checkbox.tsx`, `web/avatar.tsx` | 03-M7, M8, M9, M24 · Orç P5 · Lanç L07 · Ajustes CO2 |
| G32 | **Centavos sempre visíveis nos grupos** ("R$ 2.100,00" em vez de "R$ 2.100") | Orçamento | `grupo-com-medidor.tsx:100`, `linha-item.tsx:135` (usar `formatarBRLInteiro`) | 03-M12 · 05-T43 · Orç F4 |
| G33 | **Navegação lateral com ícone e rótulo de 14 px.** O artboard mostra só texto em 16 px negrito | Todas no desktop | `web/navegacao-principal.tsx` | 03-M22 |
| G34 | **LinhaAjuste no web:** cartões de 56 px com chevron, que é o padrão do app, em vez da lista compacta. O menu passa da altura da janela | Ajustes | `web/modulos/linha-ajuste.tsx` | Ajustes AJ4 |
| G35 | **O conteúdo não usa a largura máxima de 960 px** e cresce sem limite em telas grandes | Todas | BASE:247 | 02 §5 |
| G36 | **Código órfão do DS** com 13 variáveis que não existem | Nenhuma hoje (risco para quem copiar) | `packages/design-system/src/base/`, `src/modulos/`, `index.web.ts` | 02-E3 · 01 §1.3 |
| G37 | **"Reduzir movimento" ignorado no Android** | App | `packages/design-system/src/native/dialogo.tsx:10`, `formulario-container.tsx:10`, `select.tsx:26` | 02-E5 |

### 2.3 Gravidade baixa: tokens

Ficam para um lote só (lote 4 da seção 5). São valores repetidos sem token, que deveriam virar token:
- scrim;
- letter-spacing (-0,02 / -0,03 / -0,04em);
- espessuras de borda (1 / 1,5 px);
- larguras de painel 460, diálogo 440 e filtros 360/240;
- FAB `bottom: 92px` (deveria ser `calc(var(--bottom-bar-height) + var(--space-4))`);
- pesos de fonte;
- passos de espaço 2 / 20 / 40;
- sombras que não somem no escuro;
- token semântico de "info".

Lista completa em 02 §8 e §9.

---

## 3. Depois: problemas de montagem, tela por tela

Aqui ficam só os achados cuja correção é na própria tela. Os de token e de componente estão na seção 2. Em cada tela, a ordem é alta → média → baixa.

### 3.1 Entrada (Entrar, Criar conta, Esqueci a senha, Sessão expirada, 404)

- **Alta**
  - **404 não existe.** Aparece a página do Next em inglês, branca também no escuro. Falta criar `src/app/not-found.tsx` conforme `web-404` (Entrada N1, N2 · 05 §4). Vale criar também `global-error.tsx` (05 §4).
  - **"Link enviado" sem ação principal.** "Voltar para entrar" deveria ser um botão primário de largura total (`esqueci-senha-form.tsx:55-58`) (Entrada EV1).
- **Média**
  - Falta o painel da marca de 560 px com fundo `field`; o formulário fica colado à direita; o símbolo fica acima do nome em vez de ao lado (BASE:407, 411, 414, 426) (EN1, EN2, EN3).
  - Links com 48 px + 16 px de `gap`: o formulário fica solto (BASE:414, 419) (EN5).
  - Em 720 px a frase quebra em 5 linhas. As duas colunas entram cedo demais (BASE:424) (EN8).
  - No celular, o conteúdo fica centrado na altura em vez de no topo; o título "Entrar" sobra; Criar conta e Esqueci não têm barra "‹ voltar" (BASE:402) (EN7, CC3, ES2).
  - Falha de rede diz "Não foi possível salvar…" (`src/domain/entrada.ts:3`) (ER3, CE2 · 05-T01 a T03).
- **Baixa**
  - A frase é `<h2>` antes do `<h1>` (`entrada-moldura.tsx:12-13`) (EN10).
  - O layout salta quando o banner aparece (ER2).
  - Sessão expirada mostra o formulário completo (SE2).
  - O apoio da senha só aparece como erro (CC2).
  - O banner de "enviado" é do tipo atenção (EV2).

### 3.2 Resumo

- **Alta**
  - **O filtro por tipo não troca o gráfico pela lista "Fixas por grupo"** (R25).
  - A grade do topo quebrada é o G1 (R01).
- **Média**
  - O botão "Filtros" não existe no artboard e empurra tudo 64 px para baixo (RT:183-187) (R02).
  - Os filtros abertos mostram todas as opções, com cerca de 130 px no desktop e 300 px no celular, em vez de chips-resumo do filtro ativo (RT:155-181) (R20).
  - Filtro de cartão sem o banner "o planejado não se aplica" e sem o cartão vazio do gráfico (R23). Filtro de tipo sem o banner explicativo (R26).
  - Os links do painel Alertas levam todos ao Orçamento, sem o tipo e a categoria (RT:226) (R17).
  - O painel da semana lista a receita junto dos gastos (R29).
  - Mês com plano e sem gasto mostra 5 semanas "R$ 0,00" (RT:213) (R33).
  - Conta vazia: saldo e "Comece pelas receitas" não ficam lado a lado (RT:120-137) (R35). A nota do gráfico fica solta, fora de cartão (RT:136) (R36).
  - O sino tem 40×40 (BASE:292) (R04).
- **Baixa**
  - O número aparece dentro do sino (R05). O banner fica abaixo de "Filtros" (R09).
  - O layout pula ao ocultar valores (R13).
  - O alerta geral aparece na lista do painel (R18), e todos os links têm a mesma cor (R19).
  - "Limpar filtros" aparece sem filtro ativo (R21).
  - O painel da semana sai fora de ordem (R30).
  - O skeleton não tem a forma da tela (R41).

### 3.3 Orçamento

- **Alta**
  - **Total do tipo é um parágrafo comum.** Falta rótulo e valor em display (OT:273-275) (F1).
  - **"Arquivar" em cada linha, em azul.** Ele dobra a altura de cada item; deveria ficar só no painel do item, em vermelho (OT:319-326) (F5).
  - **No celular** falta o FAB "+ Novo item"; o botão fica no cabeçalho (OT:256-260) (F14).
  - **Novo item com campos feitos à mão.** O erro sai solto no rodapé, sem vermelho no campo (OT:75-84, 383-400). A correção é usar o `Campo` do DS (N1).
  - **O vazio nunca aparece numa conta nova**, porque os itens padrão existem sem plano (OT:276) (V1, ver decisão 3 na seção 6).
  - Painel de plano no fim da página no celular (P2), Novo item sem folha (N5) e a regra 100 % (F7) são os G3, G2 e G7.
- **Média**
  - O banner fala de Moradia mesmo em Variáveis e Anuais, porque não filtra os alertas pelo tipo (OT:136) (A1).
  - Mais de um alerta vira "E mais 4 alertas." solto (A2, F9).
  - O texto do banner está fora do artboard (F8, A4 → G7).
  - O banner encosta no seletor: o `<main>` não tem `gap` (OT:255, `casca-app.tsx:74`) (F11).
  - Não há setas de mês fora do Resumo (`casca-app.tsx:59`) (F15).
  - Painel de plano:
    - falta o subtítulo "Categoria · plano de mês" (P3);
    - o rótulo diz "Valor do mês" em vez de "Plano (R$)" (P4);
    - falta "Realizado" (P6);
    - os três atalhos são botões feitos à mão e empilhados (OT:360-368) (P7).
  - Copiar:
    - o aviso "sem plano do ano anterior" sai como erro do campo (OT:227) (C1);
    - "Copiar ano anterior" nunca funciona (`src/domain/plano.ts:115-117`) (C2);
    - não há aviso de sucesso (OT:185-189) (C3).
  - Arquivar:
    - não há mensagem de sucesso (OT:239-241) (R4);
    - o erro fica invisível (OT:236) (R5).
  - Novo item: valida a categoria antes do nome (N2) e o título e os rótulos estão fora do artboard (N3).
  - O texto do vazio é genérico (V2).
- **Baixa**
  - A ordem dos itens não é estável (`src/domain/orcamento-lista.ts:33-45`) (F13).
  - `id="conteudo"` aparece repetido (F17).
  - O banner fica abaixo do seletor (A3).
  - "1800,00" sem milhar (P5).
  - O skeleton não tem a forma da tela (L1).

### 3.4 Lançamentos

- **Alta**
  - **No celular, a tabela de 5 colunas continua.** Ela causa rolagem horizontal e descrições de até 6 linhas. O certo é trocar por `LinhaLancamento` abaixo de 720 px (L04).
  - O formulário sem folha é o G3 (L03).
  - O Salvar coberto pela barra é o G2 (L02).
- **Média**
  - Não há como trocar de mês em nenhuma largura (L11).
  - A busca vazia são dois parágrafos soltos, sem cartão e sem "Limpar busca" (LT:602-607) (L08).
  - O `<div>` em volta dos campos anula o espaçamento do formulário, e o erro gruda no rótulo seguinte (LT:619) (L14).
  - A prévia das parcelas são parágrafos com cerca de 58 px entre linhas. Ela empurra Salvar para fora da tela (LT:718-722) (L16).
  - "Excluir lançamento" é um botão vermelho cheio, colado ao último campo, e disputa com "Salvar" (LT:726-736) (L18).
  - "Corrigir parcelamento" abre como diálogo e o painel some (LT:302, 741-765) (L20).
- **Baixa**
  - A coluna Pagamento mostra o apelido do cartão (L24, decisão).
  - O filtro sem resultado só tem uma frase (L09).
  - Os selects ficam visíveis na busca vazia (L23).
  - O skeleton não tem a forma da tela (L30).

### 3.5 Ano

- **Alta:** **sem versão de celular**. É a mesma tabela de 14 colunas, e novembro fica fora da tela. O app mostra o cartão "Sobra no ano" e uma lista de meses (`ano-tela.tsx:97`) (AN1).
- **Média**
  - A faixa dos chips ocupa a largura toda, e a dica desce de linha (BASE:190) (AN2).
  - O ano vazio não tem a ação "Copie o planejamento de 2026" (`ano-tela.tsx:43`) (AN4).
  - O seletor de ano é feito à mão, com 36 px e sem estado de "carregando" (`ano-tela.tsx:47, 69-75`) (AN5).

### 3.6 Ajustes

Moldura e menu:
- **Alta**
  - **No celular, tocar em Ajustes abre Categorias, não o menu** (`src/app/app/ajustes/page.tsx:18`, `ajustes-moldura.tsx:86`) (AJ1).
  - **Em 720 px**, a barra lateral mais o menu deixam cerca de 180 px para a página, que transborda (BASE:340-346) (AJ2).
- **Média**
  - Títulos colados no topo (BASE:321) (AJ3).
  - "Sair da conta" vem depois de "Excluir conta" (`ajustes-moldura.tsx:102-109`) (AJ5).
  - Cada subpágina devolve um `<section>` sem classe, então o espaçamento não chega aos filhos (BASE:325) (AJ6).
  - Frases de apoio em 16 px no tom principal (AJ8).
- **Baixa:** o botão "Voltar" é só texto (AJ11).

Subpáginas:
- **Conta**
  - **Alta:** o link "Esqueci a senha" é `<a>` sem estilo, azul do navegador e sublinhado, com cerca de 2:1 no escuro (`conta-tela.tsx:19`) (CO1).
  - **Média:** faltam os blocos "Sessão" e "Zona de risco", e os textos saem fora de ordem (CO2).
  - **Baixa:** Sair e Excluir aparecem duplicados no menu e na página (CO5).
- **Categorias**
  - **Média:**
    - o acordeão abre todo fechado (`categorias-tela.tsx:138-185`) (CA1);
    - Renomear e Arquivar são botões feitos à mão, os dois em azul e sem o nome da categoria (`:164-177`) (CA2);
    - "+ Nova categoria" é secundário e fica no fim, quando deveria ser primário no cabeçalho (`:186-196`) (CA3).
  - **Baixa:** a seta "›" é de texto (GLOB:101-107) (CA7).
- **Itens arquivados**
  - **Média:** o título continua "Categorias e itens" (`:119`) (AR1); a tabela é feita à mão, sem cartão (`:243-262`) (AR2).
  - **Baixa:** o vazio é só uma frase (AR3).
- **Cartões**
  - **Média:**
    - "Editar" muda de lugar conforme o tamanho da frase (BASE:329, `cartoes-tela.tsx:129-139`) (CT1);
    - "Desativar" está em azul, quando deveria ser vermelho (`:137`) (CT2);
    - o aviso "sem fechamento" não usa a cor de atenção (CT3).
  - **Baixa:** o erro sai sem estilo (`:209`) (CT5); o vazio e a seção de inativos são crus (`:126`) (CT6).
- **Limites**
  - **Média:** o campo ocupa a largura toda, sem cartão, e o apoio fica entre o campo e o botão (LI1).
  - **Baixa:** o sucesso é um parágrafo comum (LI3).
- **Exportar**
  - **Média:** os dois botões são secundários, sem títulos e sem um botão primário (EX1); "sem movimento" e "erro" saem no mesmo `<p role="alert">` (EX2).
- **Dados de exemplo**
  - **Média:** o estado armado não destaca a confirmação nem a anuncia (`exemplo-tela.tsx:35-43`) (EM1).
  - **Baixa:** o sucesso não tem estilo (EM2).
- **Excluir conta**
  - **Média:** o passo 1 é uma frase solta, sem o e-mail e sem Cancelar (EC2); o erro aparece enquanto a pessoa ainda digita (`excluir-tela.tsx:62`) (EC3).
  - **Baixa:** o passo 2 não fica em cartão (EC4).
- **Simulador**
  - **Média:** a data inicial está fixa em 2026-05-26 (`simulador-tela.tsx:131`) (SI1).
  - **Baixa:** o resultado é texto solto (SI2); o vazio não leva a Cartões (SI3).
- **Importar planilha**
  - **Alta:** datas da prévia em ISO, como "2026-11-05" e "2026-11" (`import-planilha-panel.tsx:531-551`) (IP2). O foco do campo de arquivo é o G8 (IP1).
  - **Média:**
    - controles legados `Md*`, checkboxes nativos e estilos inline (IP3);
    - "Limpar" pesa mais que "Confirmar importação" (IP4);
    - jargão como "hash", "layout" e "válida(s)" (IP5).
  - **Baixa:** a coluna Valor fica à esquerda (IP6); o topo é diferente das outras subpáginas (`:182`) (IP7).
- **Importar fatura**
  - **Média:** "Cadastre um cartão acima" aparece em vermelho, sem link, e o cartão não fica "acima" (`import-pdf-panel.tsx:42`) (IF1); os campos da prévia não têm rótulo, e o valor é editado como "12.34" (`:124-160, 149`) (IF2).

---

## 4. Peças sem artboard (feitas sem referência)

Para cada peça, o PM decide entre três caminhos:
- **criar referência**: desenhar o artboard;
- **remover**: tirar do produto ou do código;
- **alinhar ao padrão**: já existe um artboard parecido; basta seguir o que ele mostra.

| # | Peça | Onde | Recomendação |
|---|---|---|---|
| 1 | Importar planilha (tela inteira) | `src/components/import-planilha-panel.tsx` | **Criar referência.** É a tela com mais problemas de texto e de controle (05-T85 a T95, Ajustes IP1 a IP7) |
| 2 | Importar fatura (tela inteira) | `src/components/import-pdf-panel.tsx` | **Criar referência**, junto com a planilha |
| 3 | Simulador de competência | `src/components/simulador-tela.tsx` | **PM decide se fica.** A DECISAO §2 não o lista. Se ficar, criar uma referência simples e definir o grupo do menu (o web põe em Dados e arquivos, o app em Dia a dia) |
| 4 | Excluir conta, passo 1 (web) | `excluir-tela.tsx:30` | **Alinhar** ao artboard do app `excluir-conta-passo1` |
| 5 | Dados de exemplo, estado inicial e erro | `exemplo-tela.tsx` | **Alinhar** ao `web-ajustes-exemplo` |
| 6 | Painel da semana do Resumo (e o vazio "Nenhum lançamento nesta semana.") | RT:232 | **Criar referência** ou alinhar ao padrão do painel de alertas, depois de decidir o G18 |
| 7 | Painel Alertas vazio | RT:221 | **Alinhar** ao padrão de vazio (CartaoVazio) |
| 8 | Painel "Editar lançamento" e botão "Excluir lançamento" | LT:613, 726 | **Alinhar** ao `web-lanc-registrar`. Definir na referência o lugar e o peso do botão destrutivo (Lanç L18) |
| 9 | Diálogo "Excluir lançamento?" (lançamento único) | LT:770 | **Alinhar** ao padrão de confirmação destrutiva, com o nome do lançamento (05-T51) |
| 10 | Painéis "Adicionar cartão" / "Editar cartão" | `cartoes-tela.tsx:159` | **Alinhar** ao painel de 460 px padrão |
| 11 | Painéis "Nova categoria" / "Renomear" e diálogo "Arquivar categoria?" | `categorias-tela.tsx:199, 219` | **Alinhar**, depois de responder a decisão 4 da seção 6 |
| 12 | Diálogo "Sair da conta" sobre Ajustes | `dialogo-sair.tsx` | **Alinhar** (já segue o diálogo padrão) |
| 13 | Carregando (skeleton) das 5 áreas | `src/app/app/*/loading.tsx` | **Criar referência**: uma regra geral de silhueta por área. Hoje nenhum skeleton tem a forma da tela (Resumo R41, Orç L1, Lanç L30) |
| 14 | Erro de rota fora do Resumo (Orçamento, Lançamentos, Ano, Ajustes) | `src/app/app/*/error.tsx` | **Alinhar** ao `web-resumo-erro` |
| 15 | Erro do Ano ao trocar de ano | `ano-tela.tsx:90` | **Alinhar** ao `web-resumo-erro` |
| 16 | Resumo: botão "Filtros", chips de Pagamento, Select de Categoria | RT:155-184 | **PM decide.** Recomendação: **remover** e seguir os chips-resumo do artboard (`web-resumo-filtro`/`-tipo`) |
| 17 | Lançamentos: filtro sem resultado, snackbar "Lançamento salvo.", "Não foi possível desfazer" | LT:219-223, 605 | **Alinhar** ao padrão de vazio e de snackbar |
| 18 | Orçamento: "E mais N alertas" e erros do painel de plano | OT:208, 227, 270 | **Criar referência** para "vários alertas" (o app empilha banners) |
| 19 | Orçamento: interruptor "Aplicar também aos próximos meses" | OT:354 | **PM decide** se fica. Se ficar, entra no artboard do plano |
| 20 | Orçamento: categorias e itens zerados ("Sem valor planejado") | `orcamento-lista.ts:46-47` (Orç F6) | **Criar regra** (mostrar, recolher ou esconder) |
| 21 | Cartões: vazio "Nenhum cartão ativo." e seção "Inativos" | `cartoes-tela.tsx:126, 147` | **Alinhar** ao CartaoVazio com ação |
| 22 | Categorias: status "Categoria arquivada.", acordeão por tipo, vazio de arquivados | `categorias-tela.tsx:137, 143, 241` | **Alinhar**, depois da decisão 4 da seção 6 |
| 23 | Limites: sucesso "Limites salvos." | `limites-tela.tsx:58` | **Alinhar** ao snackbar do artboard do app `feedback` |
| 24 | Criar conta com erro (web) | `criar-conta-form.tsx:68` | **Alinhar** ao app `criar-conta` |
| 25 | Skip link e botão "Voltar" do menu de Ajustes no celular | `casca-app.tsx:33`, `ajustes-moldura.tsx:113` | Skip link: manter. "Voltar": **alinhar** à seta "‹" do app |
| 26 | **Layout do site abaixo de 720 px** (barra inferior, Ajustes "só menu", Lançamentos e Ano no celular) | `ShellApp`, BASE:206-215 | **Criar referência** web de 390 (ou declarar oficialmente que vale o artboard do app). Hoje a comparação é feita contra o app Android |
| 27 | Faixa de 720 a cerca de 960 px (tablet) | todas | **Criar regra** de ponto de quebra (Entrada EN8, Resumo R03, Ajustes AJ2, Lanç 720) |
| 28 | Tema escuro de qualquer tela | — | **Criar referência**, ou validar a tabela de TEMA-ESCURO (decisão 2 da seção 6) |
| 29 | Valores ocultos ("R$ •••••") em telas e totais | `GradeTotais.apoio` (Resumo R12) | **Criar referência** |
| 30 | Prévia de parcelas e descrição de parcela na tabela | LT:176-183, 718-722 (Lanç L16, L25) | **Alinhar** ao `web-lanc-parcelado`, mais um selo de parcela |
| 31 | Linhas sem valor no Ano (cerca de 90 linhas) e rolagem sem coluna fixa | Ano AN7, AN8 | **Criar regra** |
| 32 | Troca de tema em Ajustes (prevista em TEMA-ESCURO, mas inexistente) | — (Ajustes AJ10) | **Criar referência** e implementar, ou retirar a frase do TEMA-ESCURO |
| 33 | MenuAcoes, BotaoIcone e Checkbox (no DS, sem artboard e sem uso) | `packages/design-system/src/web/` | **Remover** do pacote ou **documentar** no canvas. MenuAcoes precisa do G13 antes de ser usado |
| 34 | Controles legados `MdFilledButton`, `MdOutlinedButton`, `MdSelect`, `MdOption` e `FileField` | `controles-ajuste.tsx`, `file-field.tsx` | **Remover** os `Md*` (trocar por `Botao`/`Select`). FileField: levar ao DS com uma referência no canvas |
| 35 | `ArquivarItemButton` (código morto) | `src/components/arquivar-item-button.tsx` | **Remover** |
| 36 | Implementação legada do DS (`src/base`, `src/modulos`, `index.web.ts`, `index.native.ts`) | `packages/design-system/src/` | **Remover** (02-E3) |
| 37 | Erro global (fora de `/app`) | não existe `global-error.tsx` | **Criar**, seguindo o 404 e o `web-resumo-erro` |

---

## 5. Ordem sugerida de correção

Os números são aproximados: um mesmo lote resolve achados de várias etapas, e as duplicatas foram contadas uma vez só por lote.

**Lote 1 · O que bloqueia o uso no celular** (cerca de 18 achados)
- G2: camadas da barra inferior contra os fundos de painel e diálogo, com uma escala de `z-index` em token.
- G3: folha de baixo como padrão abaixo de 720 px, com raio 28 e puxador.
- G11: snackbar fixo acima da barra.
- G6: barra inferior cabendo em 390.
- Ajustes AJ1: a entrada pelo menu.
- Resolve: Resumo R16 · Orç R2, N5, P2, F16 · Lanç L02, L03, L12, L21, L27 · Ajustes CA5, AJ9, AJ1 · 02 "Sheet" · 03-A2, M18.

**Lote 2 · Causas raiz no design system que distorcem várias telas** (cerca de 25)
- G1: as três regras soltas do `base.css`.
- G7: regra de 100 % e frases dos alertas em `src/domain/alertas.ts`.
- G9: nome repetido no grupo.
- G10: números da tabela.
- G12: gráfico de semanas.
- G13: confirmação do MenuAcoes.
- Resolve: Resumo R01, R07, R09, R13, R18, R33 · Orç P1, C4, F3, F7, F8, A4 · Lanç L01, L05, L23 · Ajustes IP6 · 03-A1, A3, A4, A5, B13 · 05-T10, T11 a T15, T17, T18.

**Lote 3 · Demais componentes do DS** (cerca de 70)
- G14 a G34, com novos componentes de opção única (Radio) e de cartão genérico.
- Resolve quase todo o 03 (M1 a M24, B2 a B15) e os reflexos nas telas: Orç F2, F4, F10, F12, N4, P8, P9 · Lanç L06, L07, L10, L14, L15, L19, L20, L28 · Resumo R03, R04, R06, R12, R15, R22, R27, R28, R31, R37 · Ano AN3 · Ajustes AJ4, AJ7, CA4, CA6, CO2.

**Lote 4 · Tokens** (cerca de 30)
- G5: `tokens.css` de volta ao gerador, com o teste passando.
- Token de raio de cartão web (G14).
- Scrim com valor para o escuro (G22).
- Larguras, alturas e FAB em token.
- Pesos, letter-spacing e bordas.
- Sombras que somem no escuro.
- Token de "info".
- Resolve quase todos os 20 achados de causa "token" do 02, mais 03-M23, B10 · Lanç L13 · Resumo R24 · Entrada EN4.

**Lote 5 · Marca e acessibilidade** (cerca de 15)
- G4: marca no escuro e componente de marca.
- G8: foco do campo de arquivo.
- Ajustes CO1: link da Conta.
- G21: alvos de 48 px.
- 404 e `global-error` (Entrada N1, N2).
- Ordem h1/h2 (EN10).
- Foco do FAB.
- Reduzir movimento no Android (G37).
- Rótulos da prévia da fatura (IF2).
- Resolve 02-E2, E5, §7 · Entrada EN6, N1, N2, EN10 · Ajustes IP1, CO1, IF2 · 05 §4 (404, erro global) · Resumo R04 · Orç F12 · Lanç L28 · Ano AN5.

**Lote 6 · Montagem de cada tela** (cerca de 120)
- A seção 3, nesta ordem: Orçamento, Lançamentos, Ajustes, Resumo, Ano, Entrada.
- Começar pelas altas: Orç F1, F5, F14, N1, V1 · Lanç L04 · Ano AN1 · Ajustes AJ2 · Resumo R25 · Entrada EV1.

**Lote 7 · Textos** (cerca de 75 que ainda não foram cobertos por outros lotes)
- O 05, a partir dos padrões que explicam a maior parte:
  - erros do servidor que passam crus para a tela (T52, T95, exceções em inglês);
  - "Não foi possível salvar…" fora de salvar (T01 a T03);
  - vazios sem ação (T46, T47, T57, T67, T70);
  - jargão e datas na importação (T85 a T97);
  - glossário (T15, T29, T58, T66, T87).

**Lote 8 · Peças sem referência** (cerca de 37 peças e boa parte dos 75 achados de causa "referência")
- A seção 4, depois das decisões da seção 6. Começar por: layout abaixo de 720 px, importações, carregando e erro de rota.

---

## 6. Decisões pendentes do PM

1. **Os artboards usam "grupo", e o glossário diz "categoria".** Aparece em "Tipo · grupo", "Nível: tipo › grupo › item", "Fixas por grupo" e no campo "Grupo" do novo item. O site copiou dois deles (`ano-tela.tsx:87`, `categorias-tela.tsx:247`). Qual vale? Recomendação: o glossário, e corrigir os artboards (05 "Achado de fundo", T22, T38, T58, T66).
2. **Tema escuro: "proposta a validar" ou "validado"?** TEMA-ESCURO:3 diz "a validar". O canvas diz "CONTRASTE VALIDADO". A regra `.dark{{` dos canvases é CSS inválido, então o canvas escuro sai claro. O site já aplica o escuro. Falta também a identidade definir `onError` e `snackbarAction` no escuro, a sombra no escuro e a troca manual de tema em Ajustes (02-E4 e §1.2 · Ajustes AJ10).
3. **Vazio do Orçamento numa conta nova.** A conta nova já nasce com itens padrão sem plano, então o cartão "Nenhum item de…" do artboard nunca aparece. No lugar, aparecem cinco cartões zerados. O que deve aparecer: o vazio do artboard, os itens zerados ou os itens recolhidos? (Orç V1, F6, E3).
4. **Categorias: página própria ou dentro de Ajustes?** O `web-categorias` é uma página sem o menu de Ajustes, com "+ Nova categoria" no cabeçalho. O site a põe dentro da moldura de Ajustes, com acordeão por tipo. A DECISAO §5 ainda diz "Criar categoria sem item fica para a próxima versão", mas o artboard e o site têm o botão (Ajustes CA1, CA3 · 01 §4.b-19 · 05-T64).
5. **Corrigir parcelamento: 3 opções ou 2?** O artboard tem "Só esta parcela", "Esta e as próximas" e "Todas do parcelamento". O site tem só as duas primeiras. E onde fica: dentro do painel (artboard) ou em diálogo (site)? (05-T48 · Lanç L20).
6. **Simulador no menu.** A DECISAO §2 não o lista. O web o põe em Dados e arquivos, e o app em Dia a dia. Fica? Em qual grupo? (05-T61 · Ajustes AJ12).
7. **Chips: filtro solto ou seletor segmentado?** O DS tem um só componente para os dois papéis. Falta dizer qual visual vale em cada lugar: tipo do Orçamento, Realizado/Planejado do Ano, abas de Categorias e filtros do Resumo (03-M4).
8. **Referências que se contradizem.** Escolher uma de cada:
   - altura do campo: 48 ou 52 (03-B1);
   - botões do diálogo: mesma largura ou à direita (03-B8, Orç R3);
   - rodapé de ações: mesma largura ou à direita (03-B9);
   - cor do "Desfazer" (03-M21);
   - raio do cartão web: 16 ou 20, porque o artboard mistura os dois (02 §3);
   - raio do seletor: 10 ou 12 (02 §3);
   - tamanhos fora da escala nos artboards: 26, 44/48, 13, 15, 18 px (02 §2);
   - peso do título: 700 ou 800 (02 §2).
9. **O site segue o MICROCOPY e o artboard diverge.** Confirmar que o artboard é que deve mudar:
   - "Salvar plano" × "Salvar";
   - "Excluir lançamento" × "Excluir";
   - Cancelar à esquerda em Excluir conta;
   - "Sair" azul × vermelho;
   - "Sair" × "Sair da conta";
   - "movimento" em Exportar;
   - "Toque de novo" num site de desktop.
   - Fontes: 05-T07, T35, T49, T78, T81 e seção 2 · Ajustes CO4.
10. **Limite visual do campo.** O campo sem borda tem de 1,1 a 1,3:1 contra o fundo, abaixo do 3:1 do WCAG 1.4.11. Revisar a identidade (borda ou fundo mais escuro)? (02 §7.2).
11. **Telas maiores que 1280 px.** Limitar o conteúdo a 960 px (o token existe) ou deixar crescer? (02 §5).
12. **Painel de alertas: popover ou painel lateral?** E qual a largura do painel genérico? (02 §5 · 03-M20 · G18).
13. **Referência web para celular e tablet.** Vale o artboard do app Android para o site em 390? E o que acontece entre 720 e 960? (seção 4, itens 26 e 27).
14. **Decisões de comportamento sem referência:**
    - "Copiar ano anterior" sempre falha: implementar ou remover o botão (Orç C2)?
    - O botão "Filtros" do Resumo fica (Resumo R02)?
    - "Aplicar também aos próximos meses" fica (05-T34)?
    - A coluna Pagamento deve mostrar o apelido do cartão em vez de "Crédito" (Lanç L24)?
    - Data e Select devem ser os nativos do navegador (03-B3, B4 · Lanç L17)?
    - O artboard parcelado mostra "Parcelar" com Pix, o que o domínio não permite (Lanç L29).
    - Sessão expirada deve ter o e-mail preenchido e o formulário reduzido (Entrada SE2)?
    - Sair e Excluir devem aparecer duplicados na Conta (Ajustes CO5)?
    - O menu do artboard web traz "Conta" fora de grupo (Ajustes AJ13).
15. **Fonte Manrope.** A DEC:74 ainda a marca como pendente de confirmação.

---

## 7. O que não foi verificado e por quê

As listas das etapas 1 a 5 e do PROGRESSO foram reunidas aqui.

- **Carregamento (skeleton) nas telas reais.** A troca de área não mostra o `loading.tsx` sem atrasar o servidor, o que exigiria mexer no código. O skeleton foi avaliado só na galeria (03) e pelo código (Resumo R41, Orç L1, Lanç L30, Ano e Ajustes §14). Os estados "enviando" de Entrar, Cadastrar e Enviar link também não foram vistos.
- **Erros de rota.** Exigem forçar falha no banco: Resumo (`web-resumo-erro`), Orçamento, Lançamentos, Ano, Ajustes e o erro ao trocar de ano. Foram avaliados pelo código.
- **Snackbar "Lançamento excluído" com Desfazer.** Exige excluir um dado. A posição e a duração (10 s) foram avaliadas pelo código (Lanç L21).
- **Tema escuro contra a referência.** A captura do canvas escuro sai clara (CSS `.dark{{` inválido). Nenhuma tela de referência é escura. O escuro foi comparado com a tabela de TEMA-ESCURO, que ainda é "proposta". O contraste de atenção no escuro não foi testado. Na Entrada, não foram abertas as capturas escuras de 720 e 719.
- **Fonte dos canvases.** A pasta de fontes citada pelo `tokens.css` dos canvases não existe, então as referências foram renderizadas com uma fonte substituta. A comparação da forma das letras e da largura dos textos é aproximada.
- **Contraste medido nos pixels.** Os números vêm dos tokens (script do 02). Nas telas, a avaliação foi visual. O contraste do link da Conta no escuro (CO1) é uma estimativa.
- **Foco por teclado e leitor de tela nas telas montadas.** Foram avaliados pelo CSS, pelo código e pela galeria (onde o foco por Tab foi capturado). Não houve teste com leitor de tela.
- **Hover em itens de select nativo, no calendário e na lista aberta.** São desenhados pelo sistema operacional e não aparecem na captura.
- **Animações.** Todas as capturas usaram "reduzir movimento".
- **App Android** (`packages/design-system/src/native`). Ficou fora: a auditoria é só do web. O roteiro no aparelho das specs 030 a 038 continua em aberto.
- **Estados que o roteiro de captura não alcançou:**
  - filtro de cartão ativo no Resumo (R23);
  - linhas abertas em Categorias (CA2);
  - Exportar sem movimento (EX2);
  - resultado de "Copiar ano anterior" (Orç C3);
  - passo 2 de Excluir conta em 1280;
  - prévia da fatura em PDF (IF2);
  - relatório de sucesso da importação de planilha;
  - Dados de exemplo aplicados;
  - filtro sem resultado em Lançamentos;
  - formulário sem cartões ativos;
  - erros de ação ("Não foi possível salvar…").
- **Formulários em 719 e 390.** Novo item com erro, Registrar com erro e Corrigir parcelamento só têm capturas `FALHA_`, porque a barra inferior bloqueou o clique em Salvar. O estado de erro nessas larguras não foi visto.
- **Entrada:**
  - falha de rede e e-mail já usado não têm captura;
  - a sessão expirada chegando por `/app/*` não foi vista, porque o navegador da captura não tinha o cookie de sessão anterior.
- **Mês vazio do Resumo com `?mes=2027-03`.** O plano recorrente preenche o mês, então o vazio foi avaliado na conta sem dados (Resumo R34).
- **Referência web para 390 e 720.** Não existe. Em 390 a comparação foi feita com os artboards do app. A faixa de 720 não tem referência.
- **Artefatos de captura, que não contam como achado:**
  - a barra lateral termina em y = 800 nas capturas de página inteira (não foi confirmado com rolagem real);
  - a barra inferior aparece no meio da página nas capturas de 390 e 719;
  - o selo "N" de desenvolvimento do Next aparece na importação;
  - na galeria, algumas seções cortam em 390;
  - em `lancamentos-parcelado` há 2 parcelas, não 3;
  - em `lancamentos-corrigir-parcelamento__escuro-1280`, o texto foi parar na busca.
- **Contagem.** Ano e Ajustes têm 33 médias na tabela e 32 no resumo da área (seção 1.1). A causa do 02 foi classificada neste relatório (seção 1.2).

---

## 8. Como foi feito

- **Preparação (etapa 0):**
  - os 68 artboards (canvas do DS, telas web em 1280 e telas do app em 390) viraram PNG em `capturas/referencia/`;
  - o site rodou localmente em localhost:3000, com o banco local de desenvolvimento;
  - foi usada uma **conta de teste local** (`conta-teste.md`), com dados de novembro de 2026: exemplo, `scripts/lancamentos-teste.csv`, parcelado no Nubank, Aluguel e Condomínio, IPTU e Seguro da casa arquivados.
- **Capturas do site:** Chrome do sistema via **Playwright** (`scripts/capturar-telas.mjs`), página inteira, nas larguras **1280, 720, 719 e 390**, nos temas **claro e escuro**. Os roteiros estão em `scripts/cenarios-*.json`, e as capturas em `capturas/site/telas/`. As capturas de carregamento foram descartadas.
- **Galeria isolada de componentes:** `galeria/` (Vite), com os componentes de `packages/design-system/src/web.ts` e a fonte Manrope real. Foram 270 capturas de estados (padrão, hover, foco por Tab, pressionado, desativado e erro) em `capturas/site/componentes/`, com as medições em `scripts/medir-galeria.mjs` e `medir-fonte.mjs`.
- **Scripts de análise:**
  - `scripts/etapa2/`: contraste WCAG, varredura de valores fixos, levantamento dos artboards, comparação dos ícones e sincronia dos tokens;
  - `scripts/etapa5/`: textos dos artboards e do código;
  - `scripts/etapa6/`: contagem deste relatório.
- **Arquivos de cada etapa:**
  - `01-inventario.md`: o que existe no DS, nos artboards e no site;
  - `02-fundamentos.md`: tokens, tipo, forma, grade, movimento e contraste;
  - `03-componentes.md`;
  - `04-telas.md`: resumo e as 5 áreas, também em `telas/*.md`;
  - `05-textos.md`;
  - `PROGRESSO.md`;
  - este `RELATORIO.md`.
- **Regras seguidas:** somente leitura em `src/`, `packages/` e `docs/`. Nada foi corrigido, e nada foi commitado.
- **Limpeza:** no fim, a porta 3000 estava livre, ou seja, o site local estava parado. A pasta `_backup-banco-dev` já não estava na raiz, o que é coerente com o banco local restaurado. O `PROGRESSO.md` ainda lista essa limpeza como pendente e a etapa 6 como pendente; vale atualizar.
