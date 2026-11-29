# Etapa 4 · Telas · Lançamentos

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
