# Etapa 5 · Textos

Data: 2026-11-28. Somente leitura. Nada em `src/` ou `packages/` foi alterado.

**Fontes usadas.** `docs/identidade-visual/decisoes/MICROCOPY.md`, `DECISAO_padroes_de_interface.md` e `DECISOES_identidade_visual.md` (seções 7 e 8). Os textos dos 38 artboards web e dos 20 do app foram extraídos por script: `scripts/etapa5/textos-artboards.mjs`, com saída em `scripts/etapa5/artboards-web.txt` e `artboards-app.txt`. O mapa artboard → código veio de `01-inventario.md`. Os textos do site saíram da leitura de `src/components`, `src/app`, `src/domain`, `src/application`, `src/lib` e `packages/design-system/src/web` + `modulos/logica.ts`. Há uma varredura auxiliar de literais em `scripts/etapa5/textos-codigo.txt`. Os casos duvidosos foram conferidos nas capturas `capturas/site/telas/*__claro-1280.png`.

**Convenções.** O endereço `arquivo:linha` é relativo à raiz do repositório. A coluna "Causa" usa três valores: **tela** (montagem da tela no site), **DS** (componente ou lógica do design system) e **sem ref.** (falta de referência: não há artboard nem regra que cubra o caso). Na coluna "Grav.", **A** é alta, **M** é média e **B** é baixa.

**Achado de fundo.** Os próprios artboards violam o glossário em alguns pontos. Eles usam "grupo" em "Tipo · grupo", em "Nível: tipo › grupo › item", em "Fixas por grupo" e no campo "Grupo" do novo item. O artboard de excluir também põe "Cancelar" à direita. Onde o site copiou o artboard, a diferença aparece na seção 2 como "viola glossário (herdado do artboard)". A decisão sobre qual texto vale fica com o PM.

---

## 1. Diferenças por tela e componente

### 1.1 Entrada (login, cadastro, esqueci a senha, sair)

| # | Onde (tela, estado) | Referência | Site (arquivo:linha) | Tipo | Causa | Grav. |
|---|---|---|---|---|---|---|
| T01 | Entrar, falha de rede | MICROCOPY: erro diz o que aconteceu e o que fazer; "Não foi possível salvar…" é a frase de **salvar** | "Não foi possível salvar. Os campos continuam preenchidos." (`src/domain/entrada.ts:3`, usado em `src/components/entrar-form.tsx:50,60`) | erro mal escrito (o login não salva nada) | tela | M |
| T02 | Esqueci a senha, falha de rede | idem | mesma `FRASE_FALHA` (`src/components/esqueci-senha-form.tsx:51,67`) | erro mal escrito | tela | M |
| T03 | Criar conta, falha | artboard app `criar-conta`: "Não foi possível criar a conta. Verifique sua conexão. Os campos continuam preenchidos." | "Não foi possível salvar. Os campos continuam preenchidos." (`src/components/criar-conta-form.tsx:53,56,62`) | diferente do artboard | tela | M |
| T04 | Criar conta, e-mail já usado | MICROCOPY: erro diz o que fazer | "Já existe uma conta com esse e-mail." (`src/domain/entrada.ts:2`): falta a ação ("Entre com ele ou use outro e-mail.") | erro mal escrito | sem ref. | B |
| T05 | Criar conta, campo Senha | `web-criar-conta`: apoio fixo "Use pelo menos 8 caracteres." sob o campo | aparece só como erro, depois de enviar (`src/domain/entrada.ts:39`) | diferente do artboard | tela | B |
| T06 | Esqueci a senha, enviado | `web-esqueci-enviado`: aviso de envio (confirmação) | Banner `atencao` com "Enviamos o link…" (`src/components/esqueci-senha-form.tsx:52`). O texto bate, mas o tipo atenção lê como alerta | tom | tela | B |
| T07 | Diálogo Sair | `web-sair`: título "Sair da conta", botão "Sair" | igual (`src/components/dialogo-sair.tsx:11-14`). O botão "Sair" tem só o verbo; MICROCOPY pede verbo + objeto ("Sair da conta"), mas o artboard usa "Sair" | viola padrão de botão (herdado) | DS / artboard | B |

### 1.2 Casca e navegação

| # | Onde | Referência | Site | Tipo | Causa | Grav. |
|---|---|---|---|---|---|---|
| T08 | Sino do Resumo (leitor de tela) | `web-resumo-dados`: aria-label "Alertas, 2 novos" | "Alertas, 5" (`src/components/resumo-tela.tsx:109`) | diferente do artboard | tela | B |
| T09 | Ano, tabela, cabeçalho do mês atual | `web-ano-*`: "Nov" | "Nov mês atual" **visível** na coluna (`packages/design-system/src/web/modulos/tabela-meses.tsx:24`; captura `ano-vazio`) | diferente do artboard (texto de leitor de tela exposto) | DS | M |
| T10 | Orçamento, cabeçalho de cada categoria | `web-orc-dados`: "Moradia R$ 2.100 / R$ 2.100" e a frase | O nome aparece **duas vezes** ("Moradia" / "Moradia"), porque o `Medidor` mostra o `rotulo` visível (`packages/design-system/src/web/medidor.tsx:10`, chamado em `web/modulos/grupo-com-medidor.tsx:102`; captura `orcamento-copiar`) | diferente do artboard | DS | M |

### 1.3 Resumo

| # | Onde | Referência | Site | Tipo | Causa | Grav. |
|---|---|---|---|---|---|---|
| T11 | Banner e painel de alertas, categoria exatamente no plano | Estados: "No limite do planejado" quando realizado = plano; "Estourou em R$ x" só acima | "Moradia: estourou (R$ 2.250,00 de R$ 2.250,00)" em banner **de erro**. O teste `pct >= 100` está em `src/domain/alertas.ts:104-108` (total em `:76-79`). A linha do Orçamento diz "No limite do planejado" para o mesmo grupo | muda a leitura (dois estados contraditórios) | tela/domínio | A |
| T12 | Banner de alerta, categoria estourada | `web-orc-alertas`/`web-resumo-alertas`: "Lazer estourou em R$ 300,00." (+ "Revise o plano ou os lançamentos do mês.") | "Lazer: estourou (R$ 420,00 de R$ 350,00)" (`src/domain/alertas.ts:108`) | diferente do artboard (sem o valor do estouro e sem a ação) | tela | A |
| T13 | Banner de alerta, categoria perto do limite | `web-resumo-dados`/`web-orc-dados`: "Alimentação passou de 80% do planejado." | "Habitação: 98% do planejado (limite 80%)" (`src/domain/alertas.ts:115`) | diferente do artboard | tela | M |
| T14 | Alerta do total de despesas | sem artboard; MICROCOPY tom | "Despesas do mês estourou o planejado (…)" (`src/domain/alertas.ts:79`): erro de concordância. Também "Despesas do mês em 82% do planejado (limite 80%)" (`:85`) | erro mal escrito | sem ref. | M |
| T15 | Alerta de categoria com gasto e sem plano | Glossário: "Plano"/"planejado"; estado DS "Sem valor planejado" | "{cat}: gasto sem orçamento planejado" (`src/domain/alertas.ts:96`) | viola glossário (orçamento ≠ plano) | tela | B |
| T16 | Painel Alertas | `web-resumo-alertas`: nome + frase ("Lazer · Estourou em R$ 300,00") e botão "Ver detalhes" | lista de links com a mensagem do domínio (`src/components/resumo-tela.tsx:223-228`) | diferente do artboard | tela | M |
| T17 | Gráfico de semanas | `web-resumo-dados`: título visível "Gasto por semana" e "Média diária: R$ 283,05 em 17 dias" | sem título visível (só `aria-label`); "Média diária R$ 164,34", sem dois-pontos e sem "em N dias" (`packages/design-system/src/web/modulos/grafico-semanas.tsx:24,42`) | diferente do artboard | DS | M |
| T18 | Gráfico de semanas | artboard: barras sem link por semana | "Ver detalhes da semana 1…5" visível em cada barra (`grafico-semanas.tsx:36`) | diferente do artboard | DS | B |
| T19 | Filtros, chips | `web-resumo-filtro`/`-tipo`: "Cartão: Nubank", "Tipo: Fixas", "Todos os tipos", "Todos os cartões" | "Todas" no Tipo e "Todas" no Pagamento (`src/components/resumo-tela.tsx:34,142`); grupos sem rótulo visível; botão "Filtros" (`:185`) | diferente do artboard; "Todas" (pagamento) com gênero errado | tela | M |
| T20 | Filtros, nota explicativa | "Com filtro de cartão, o planejado não se aplica, então aparece "—"…" / "Filtrar por tipo muda só o total mostrado…" | ausente | vazio incompleto / diferente do artboard | tela | M |
| T21 | Filtro por cartão | "Gasto no Nubank neste mês · sem planejado para cartão", "não se aplica ao cartão", "planejado —" | ausente; o saldo segue em R$ | diferente do artboard | tela | M |
| T22 | Filtro por tipo | "Fixas por grupo" + valores | ausente (e "grupo" viola glossário; o certo seria "Fixas por categoria") | diferente do artboard | tela | B |
| T23 | Pagamento "PIX" | `web-lanc-*`: "Pix" | "PIX" (`src/components/resumo-tela.tsx:56,144`). Lançamentos usa "Pix" (`lancamentos-tela.tsx:61`) | diferente do artboard (inconsistente entre telas) | tela | B |
| T24 | Erro de rota | `web-resumo-erro`: "Não foi possível carregar o resumo. Verifique sua conexão e tente de novo." | "Não foi possível carregar o mês." (`src/app/app/resumo/error.tsx:8`) | diferente do artboard (falta o que fazer) | tela | M |
| T25 | Vazio | `web-resumo-vazio` | textos iguais (`resumo-tela.tsx:123-136`) | ok | — | — |
| T26 | Função morta | glossário proíbe "ainda pode gastar" | `textoFiltroResumo` em `src/components/resumo-filtro.ts:23` ("O mês inteiro ainda pode gastar…") e `textoConsumoDespesa` em `src/domain/consumo.ts:45` ("Ainda pode gastar R$ x"). Nenhum dos dois é exibido hoje no web, mas ficam prontos para voltar | termo proibido latente | tela/domínio | B |

### 1.4 Orçamento

| # | Onde | Referência | Site | Tipo | Causa | Grav. |
|---|---|---|---|---|---|---|
| T27 | Vazio do tipo | `web-orc-vazio`: "Nenhum item de anuais" + "Itens anuais são cobranças que vêm uma vez no ano, como IPVA e seguros." | "Nenhum item neste tipo" / "Crie um item para planejar o mês." (`src/components/orcamento-tela.tsx:278-279`) | diferente do artboard (genérico) | tela | M |
| T28 | Painel de plano, título e subtítulo | `web-orc-dados`: "Mercado" + "Alimentação · plano de novembro"; `web-orc-copiar`: "Plano de novembro" | só o nome do item (`orcamento-tela.tsx:338`) | diferente do artboard | tela | M |
| T29 | Painel de plano, campo | artboard: "Plano (R$)"; glossário: **Plano** | "Valor do mês" (`orcamento-tela.tsx:349`) | viola glossário / diferente do artboard | tela | M |
| T30 | Painel de plano, realizado | "Realizado: R$ 646,40" | ausente | diferente do artboard | tela | M |
| T31 | Painel de plano, arquivar | "Arquivar Mercado" dentro do painel | botão "Arquivar" só com o verbo, repetido em cada linha (`orcamento-tela.tsx:325`; o nome fica só no aria-label) | viola padrão de botão (falta objeto visível) | tela | B |
| T32 | Copiar ano anterior sem plano | `web-orc-copiar`: aviso `status` "Não há plano de 2025 para copiar. Os valores de novembro não mudaram." | "Não há plano do ano anterior para copiar." como **erro do campo** (`orcamento-tela.tsx:227`) | diferente do artboard (aviso virou erro; sem ano; sem consequência) | tela | M |
| T33 | Copiar mês anterior em janeiro | sem ref. | "Janeiro não tem mês anterior neste ano." no erro do campo (`orcamento-tela.tsx:208`) | tom (é aviso, não erro do campo) | sem ref. | B |
| T34 | Switch a mais | sem artboard | "Aplicar também aos próximos meses" (`orcamento-tela.tsx:356`) | sem ref. | sem ref. | B |
| T35 | Botão salvar do plano | artboard: "Salvar"; MICROCOPY: "Salvar plano" | "Salvar plano" (`orcamento-tela.tsx:339`). Segue o MICROCOPY; o artboard diverge | ok (artboard fora do padrão) | — | — |
| T36 | Novo item, título | `web-orc-novo-item`: "Novo item em Despesas fixas" | "Novo item" (`orcamento-tela.tsx:374`) | diferente do artboard | tela | M |
| T37 | Novo item, campo nome | "Nome do item" | "Nome" (`orcamento-tela.tsx:79`) | diferente do artboard | tela | B |
| T38 | Novo item, campo categoria | artboard: "Grupo" (viola glossário) | "Categoria" (`orcamento-tela.tsx:385`). O site está certo pelo glossário | ok no site; artboard a corrigir | — | — |
| T39 | Novo item, erro de nome vazio | "Nome vazio não grava." inline no campo | valida a categoria primeiro: "Informe o nome da categoria." (`orcamento-tela.tsx:148-151`); o erro do nome vem do servidor ("Informe o nome do item.", `src/domain/itens.ts:31`). Os dois aparecem soltos no rodapé, fora do campo (`orcamento-tela.tsx:400`; captura `orcamento-novo-item-erro`) | diferente do artboard | tela | M |
| T40 | Novo item, erro "Categoria ou nome muito longo." | MICROCOPY: dizer o que fazer | sem limite nem ação (`src/domain/itens.ts:33`) | erro mal escrito | sem ref. | B |
| T41 | Arquivar item, sucesso | `web-orc-arquivar`: "Item arquivado. Os lançamentos antigos continuam no histórico." | nenhuma mensagem (`orcamento-tela.tsx:239-241`) | sucesso fora do padrão (ausente) | tela | M |
| T42 | Demais alertas | sem artboard | "E mais 4 alertas." (`src/domain/orcamento-lista.ts:72-73`) como parágrafo solto | sem ref. | sem ref. | B |
| T43 | Valores dos grupos e itens | artboard: "R$ 2.100 / R$ 2.100", "R$ 646,40 / R$ 800" (sem ",00") | sempre com centavos: "R$ 2.250,00 / R$ 2.250,00" (`packages/design-system/src/web/modulos/grupo-com-medidor.tsx:100`, `linha-item.tsx:135`) | formato de número | DS | B |
| T44 | Total do tipo | "R$ 3.590 de R$ 3.610" | "R$ 2.250 de R$ 2.890 planejados" (`src/domain/orcamento-lista.ts:60`). Tem a palavra "planejados" a mais | diferente do artboard | tela | B |

### 1.5 Lançamentos

| # | Onde | Referência | Site | Tipo | Causa | Grav. |
|---|---|---|---|---|---|---|
| T45 | Lista, contador | `web-lanc-lista`: "Mostrando 12 de 14 lançamentos do mês." | ausente | diferente do artboard | tela | B |
| T46 | Busca vazia | "Nenhum resultado para "uber99"" + frase + botão "Limpar busca" | título e frase iguais, mas **sem a ação** no corpo (`src/components/lancamentos-tela.tsx:604-605`) | vazio incompleto | tela | M |
| T47 | Filtro sem resultado | MICROCOPY: título + explicação + ação | só "Nenhum lançamento com esses filtros." (`lancamentos-tela.tsx:608`) | vazio incompleto | sem ref. | M |
| T48 | Corrigir parcelamento | `web-lanc-editar-escopo`: 3 opções (com "Todas do parcelamento") | 2 opções (`lancamentos-tela.tsx:754-763`) | diferente do artboard | tela | M |
| T49 | Excluir parcela, botão | artboard: "Excluir" | "Excluir lançamento" (`lancamentos-tela.tsx:774`). Segue o MICROCOPY; o artboard diverge | ok (artboard fora do padrão) | — | — |
| T50 | Excluir parcela, descrição | "Este lançamento faz parte de um parcelamento (…). Escolha o alcance da exclusão. Você pode desfazer por 10 segundos." | "{descrição} · parcela 3 de 10. Escolha o alcance da exclusão." + "N lançamentos saem da lista." + "Você pode desfazer…" (`lancamentos-tela.tsx:772,794-795`) | diferente do artboard | tela | B |
| T51 | Excluir lançamento único | MICROCOPY: pergunta com o nome do objeto | "Excluir lançamento?" / "1 lançamento sai da lista. Você pode desfazer por 10 segundos." (`lancamentos-tela.tsx:770,773`): não diz qual lançamento | viola padrão de confirmação destrutiva | tela | M |
| T52 | Erros vindos do servidor | MICROCOPY: erro claro, sem culpar | O texto do servidor passa direto (`src/app/actions/lancamentos.ts:38,60,110,139`): "Item inválido ou arquivado.", "Cartão inválido ou inativo.", "Parcela não encontrada no grupo." ("grupo"), "Restauração inválida.", "Já restaurado ou IDs em uso." (jargão), "Falha ao salvar"/"Falha ao editar" (sem ação, sem ponto) | erro mal escrito / tom | tela | M |
| T53 | Formulário | `web-lanc-registrar` | "Valor (R$)", "Informe um valor maior que zero.", "Data", "Descrição", "Pagamento", "Parcelar", "Cancelar/Salvar" iguais (`lancamentos-tela.tsx:361,634`) | ok | — | — |
| T54 | Prévia de parcelas sem fechamento | `web-ajustes-cartoes`: "Sem dia de fechamento: compras no dia do fechamento podem cair na fatura errada." | "Sem dia de fechamento, a competência é o mês da compra." (`src/domain/lancamentos-lista.ts:124`) | diferente do artboard | tela | B |
| T55 | Cartão sem cartões ativos | MICROCOPY vazio: explicação + ação | "Nenhum cartão ativo." no formulário (`lancamentos-tela.tsx:678`) | vazio incompleto | sem ref. | B |
| T56 | Erro de rota | MICROCOPY | "Não foi possível carregar o mês." (`src/app/app/lancamentos/error.tsx:8`, igual em orcamento) | erro mal escrito (sem "verifique a conexão") | sem ref. | B |

### 1.6 Ano

| # | Onde | Referência | Site | Tipo | Causa | Grav. |
|---|---|---|---|---|---|---|
| T57 | Ano vazio | `web-ano-vazio`: "Nenhum planejamento nem lançamento em 2027. Copie o planejamento de 2026 para começar." | só a primeira frase, sem ação (`src/components/ano-tela.tsx:43`) | vazio incompleto | tela | M |
| T58 | Dica do nível | artboard: "Nível: tipo › grupo › item" | igual (`ano-tela.tsx:87`), mas o cabeçalho da tabela diz "Categoria · item" (`tabela-meses.tsx:21`) | viola glossário (herdado do artboard) | artboard | M |
| T59 | Zero na tabela | `web-ano-dados`: "0" na linha Anuais; "—" nos meses sem dado | "—" para todo zero (`packages/design-system/src/modulos/tabela-meses.ts:10`) | formato de número | DS | B |
| T60 | Erro ao trocar de ano / rota | sem ref. | "Não foi possível carregar o ano." (`ano-tela.tsx:91`, `src/app/app/ano/error.tsx:8`) | erro mal escrito (sem ação além do botão) | sem ref. | B |

### 1.7 Ajustes

| # | Onde | Referência | Site | Tipo | Causa | Grav. |
|---|---|---|---|---|---|---|
| T61 | Menu, grupo "Dados e arquivos" | DECISAO §2: Importar planilha, Importar fatura, Exportar, Dados de exemplo | inclui também "Simulador de competência" (`src/components/ajustes-moldura.tsx:69`), como nos artboards web | diferente da decisão (igual ao artboard) | artboard/decisão | B |
| T62 | Menu, botão estreito | sem ref. | "Voltar" (`ajustes-moldura.tsx:114`) | viola padrão de botão (sem objeto; aceitável) | sem ref. | B |
| T63 | Conta | `web-ajustes-conta`: títulos "Sessão" e "Zona de risco" | ausentes; os textos soltos aparecem fora de ordem ("Dados da sua conta neste aparelho." depois do e-mail) (`src/components/conta-tela.tsx:15-29`) | diferente do artboard | tela | M |
| T64 | Categorias, título | `web-categorias`: "Categorias" (e "+ Nova categoria" no cabeçalho) | "Categorias e itens" + chips "Categorias / Itens arquivados" (`src/components/categorias-tela.tsx:118-126`). O app usa "Categorias e itens" | diferente do artboard web | tela | B |
| T65 | Categorias, painel renomear | MICROCOPY botão/título verbo + objeto | título "Renomear" (`categorias-tela.tsx:201`) | viola padrão (falta objeto: "Renomear categoria") | sem ref. | B |
| T66 | Itens arquivados, cabeçalho | artboard: "Tipo · grupo" (viola glossário) | "Tipo · grupo" (`categorias-tela.tsx:247`) | viola glossário (herdado do artboard) | artboard | M |
| T67 | Itens arquivados, vazio | MICROCOPY vazio | "Nenhum item arquivado." sem explicação (`categorias-tela.tsx:241`) | vazio incompleto | sem ref. | B |
| T68 | Itens arquivados, coluna Lançamentos | artboard: "Histórico mantido" | igual, mais "Nenhum lançamento" (`categorias-tela.tsx:258`) | ok | — | — |
| T69 | Cartões, linha sem fechamento | `web-ajustes-cartoes`: "Sem dia de fechamento: compras no dia do fechamento podem cair na fatura errada." | "Sem dia de fechamento, a competência é o mês da compra." (`src/domain/cartoes.ts:68,74-76`) | diferente do artboard | tela | M |
| T70 | Cartões, vazio | MICROCOPY vazio | "Nenhum cartão ativo." sem explicação (`src/components/cartoes-tela.tsx:126`) | vazio incompleto | sem ref. | B |
| T71 | Cartões, inativos | sem ref. | " não aparece em novos lançamentos" com espaço inicial e minúscula (`cartoes-tela.tsx:152`) | tom/detalhe | sem ref. | B |
| T72 | Cartões, campo | sem ref. | "Últimos 4" (`cartoes-tela.tsx:202`); erro "Últimos 4 dígitos: informe exatamente 4 números." | detalhe ("Últimos 4 dígitos") | sem ref. | B |
| T73 | Cartões, erros | MICROCOPY | "Apelido muito longo." sem limite (`src/domain/cartoes.ts:34`); "Cartão não encontrado." (`src/application/cartoes.ts:70`) | erro mal escrito | sem ref. | B |
| T74 | Limites, sucesso | app `feedback`: snackbar "Limites salvos." | "Limites salvos." como parágrafo `status` (`src/components/limites-tela.tsx:38,58`) | ok no texto | — | — |
| T75 | Limites, mensagem não usada | — | `ERRO_LIMITE_PCT` "Informe um inteiro de 1 a 100." (`src/domain/alertas.ts:37`) só aparece se o servidor recusar; a tela usa "Fora de 1 a 100…" | inconsistência entre duas frases para o mesmo erro | tela | B |
| T76 | Exportar, sem movimento | `web-ajustes-exportar`: aviso **neutro** (`status`) "Não havia movimento para exportar." e erro separado "Arquivo incompleto não é compartilhado. Tente de novo." | as duas saem no mesmo `<p role="alert">` (`src/components/exportar-tela.tsx:45`); `MSG_ARQUIVO_INCOMPLETO` não tem "Tente de novo." (`src/domain/export-orcamento.ts:44`) | diferente do artboard (aviso lido como erro) | tela | M |
| T77 | Exportar, títulos | "Planilha CSV" e "JSON" como títulos das opções | ausentes; só a frase de apoio (`exportar-tela.tsx:37-41`) | diferente do artboard | tela | B |
| T78 | Dados de exemplo | `web-ajustes-exemplo` | textos iguais (`src/components/exemplo-tela.tsx:34-42`). "Toque de novo" num site de desktop (veio do artboard) | tom (herdado) | artboard | B |
| T79 | Dados de exemplo, erro | MICROCOPY | "Não foi possível aplicar o exemplo." sem ação (`src/app/actions/catalog.ts:16`) | erro mal escrito | sem ref. | B |
| T80 | Excluir conta, passo 1 | app `excluir-conta-passo1`: "Remover permanentemente a conta {e-mail}…", botão "Quero excluir minha conta…" | "Excluir a conta remove…" + "Excluir conta" (`src/components/excluir-tela.tsx:33-36`) | diferente do artboard do app (web não tem) | sem ref. | B |
| T81 | Excluir conta, passo 2, ordem | MICROCOPY: Cancelar à esquerda | site: Cancelar antes (`excluir-tela.tsx:54-65`); artboard põe "Excluir definitivamente" antes | ok no site; artboard fora do padrão | — | — |
| T82 | Excluir conta, erro | MICROCOPY | "Não foi possível excluir a conta." sem ação (`src/app/actions/conta.ts:18,40`); "Sessão inválida." (`:24`) | erro mal escrito | sem ref. | B |
| T83 | Simulador | sem artboard | "Parcela 1/3 · novembro de 2026" (`src/components/simulador-tela.tsx:63`) | ok de formato; tela sem ref. | sem ref. | B |
| T84 | Erro de rota Ajustes | MICROCOPY | "Não foi possível carregar." sem objeto (`src/app/app/ajustes/error.tsx:6`) | erro mal escrito | sem ref. | B |

### 1.8 Importar planilha e importar fatura (sem artboard)

| # | Onde | Referência | Site | Tipo | Causa | Grav. |
|---|---|---|---|---|---|---|
| T85 | Resumo do arquivo | MICROCOPY: sem jargão | "{arquivo} · 14 linhas · layout lançamentos · hash e223262beb4b20e2" (`src/components/import-planilha-panel.tsx:210-211`; captura `importar-planilha-previa`) | tom (jargão técnico visível) | sem ref. | M |
| T86 | Modelo detectado | glossário | "Modelo Vida Financeira detectado (itens T\|Grupo\|Nome + meses)." (`import-planilha-panel.tsx:424`) | tom / viola glossário | sem ref. | M |
| T87 | Seleção de categoria | glossário: Categoria | "Escolha o grupo" (`:457`), "Calculando o grupo de cada linha…" (`:475`) | viola glossário | sem ref. | M |
| T88 | Prévia, contadores | MICROCOPY tom | "14 válida(s) · 0 duplicata(s) · 0 rejeitada(s) · competência = regra do cartão/meio (não o mês da seção Excel)" (`:526-528` e seguinte) | tom (plural com "(s)", fórmula) | sem ref. | M |
| T89 | Prévia, colunas Data e Competência | Datas 15/11/2026; mês "novembro de 2026" ou "nov." | "2026-11-05" e "2026-11" (captura `importar-planilha-previa`; células em `:531-551`) | formato de data | sem ref. | A |
| T90 | Prévia, status | sem ref. | "OK", "Duplicata" (`:550`) | tom ("OK" em inglês informal) | sem ref. | B |
| T91 | Reimportação | MICROCOPY: falar com "você" | "Este arquivo já foi importado — confirmo reimportação" (`:319`), na primeira pessoa | tom | sem ref. | B |
| T92 | Botões | MICROCOPY: verbo + objeto, 1 a 3 palavras | "Limpar" (`:598`, `import-pdf-panel.tsx:209`) sem objeto; "Confirmar importação do PDF" com 4 palavras (`import-pdf-panel.tsx:200`); "Sugerir cartão/lançamentos" (`:240`) com barra | viola padrão de botão | sem ref. | B |
| T93 | Meio sem cartão | "Pix" | "Sem cartão ativo — importação como PIX." (`:360`), "PIX (sem cartão)" (`:352`) | diferente da grafia usada em Lançamentos | sem ref. | B |
| T94 | Relatório final | app `feedback`: "12 lançamentos importados. Novembro já está aberto. Abrir novembro ›" | "Importados: N · Ignorados: N · Rejeitados: N · Itens criados: N · ver Lançamentos em …" (`:580-581`, `src/domain/navegacao-mes.ts:20-24`, com minúscula); "Planejamento: N célula(s) · itens criados…" (`:506`); "PDF: importados N · ignorados…" (`import-pdf-panel.tsx:194`) | sucesso fora do padrão | sem ref. | M |
| T95 | Erros do servidor | MICROCOPY | "Falha ao ler planilha", "Falha na prévia", "Falha ao importar", "Mapa de colunas ausente.", "Planilha sem abas." (`src/app/actions/import-planilha.ts:71,90,103,153,175`; `src/lib/parse-spreadsheet.ts:27,43`), "Falha ao ler PDF" (`import-pdf.ts:53`) | erro mal escrito | sem ref. | M |
| T96 | Fatura sem cartão | sem ref. | "Cadastre um cartão acima antes de importar a fatura." (`import-pdf-panel.tsx:42`): não existe cartão "acima", porque Cartões é outra página | erro mal escrito | sem ref. | M |
| T97 | Fatura, colunas | sem ref. | "Parc." (`import-pdf-panel.tsx:107`), "Cartão destino *" (`:45`) | detalhe | sem ref. | B |
| T98 | Campo de arquivo | sem ref. | "Nenhum arquivo selecionado" (`src/components/file-field.tsx:32`) | ok | — | — |

---

## 2. Termos proibidos encontrados

| Termo | Onde aparece | Visível? | Observação |
|---|---|---|---|
| "Ainda pode gastar" | `src/domain/consumo.ts:45`, `src/components/resumo-filtro.ts:23` | Não (código sem uso na tela web) | Vale remover para não voltar. O campo `aindaPodeGastarCentavos` é só interno |
| "Saldo", "Saldo final" | `src/domain/reconciliacao.ts:14,19` (comentários) | Não | Nenhum texto visível usa "Saldo" |
| "Transação" | nomes internos `dataTransacao` | Não | ok |
| "Natureza" | `src/domain/import-planilha.ts:39` (sinônimo de coluna aceito na leitura) | Não | ok |
| "Gasto real", "Orçamento do item" | não encontrados | — | — |
| "Orçamento" no sentido de plano | "gasto sem orçamento planejado" (`src/domain/alertas.ts:96`); "Orçamento atingido" e "Gasto sem orçamento planejado" (`src/domain/consumo.ts:41,43`, este sem uso no web) | Sim (alerta) | O glossário pede "plano"/"planejado" |
| "Grupo" visível | "Nível: tipo › grupo › item" (`ano-tela.tsx:87`); "Tipo · grupo" (`categorias-tela.tsx:247`); "Escolha o grupo", "Calculando o grupo de cada linha…", "T\|Grupo\|Nome" (`import-planilha-panel.tsx:424,457,475`); "Parcela não encontrada no grupo." (`src/domain/edit-lancamento.ts:94`) | Sim | Os dois primeiros vêm do artboard |
| "Erro" sozinho | não encontrado | — | ok |
| Exclamação em erro | não encontrada | — | ok |
| "Movimento" | "Não havia movimento para exportar." (`src/domain/export-orcamento.ts:43`, também no artboard); "Sem movimento neste mês" (`consumo.ts:42`, sem uso) | Sim (exportar) | O glossário lista "movimento" como "não use" para Lançamento. O artboard também usa |
| "Conta" no sentido de item | não encontrado (só "conta" do usuário) | — | ok |

## 3. Formatos

| Caso | Onde | Referência | Grav. |
|---|---|---|---|
| Data ISO "2026-11-05" | Prévia de importar planilha, coluna Data (`import-planilha-panel.tsx:531-551`; captura `importar-planilha-previa`) | 15/11/2026 | A |
| Mês "2026-11" | mesma prévia, coluna Competência | "novembro de 2026" ou "nov." | M |
| Valor no campo de plano "1800,00" sem separador de milhar | `CampoMoeda` no painel de plano (captura `orcamento-copiar`; entrada formada em `orcamento-tela.tsx:66-72`) | R$ 1.800,00 (o artboard mostra "1.700,00") | B |
| Centavos sempre visíveis nos grupos ("R$ 2.250,00 / R$ 2.250,00") | `grupo-com-medidor.tsx:100`, `linha-item.tsx:135` | o artboard omite ",00" em valores inteiros | B |
| Percentual arredondado ao mais próximo (`toFixed(0)`) | `src/domain/alertas.ts:85,115` | `formatarPercentual` e `calcularPercentual` truncam. 81,6% vira "82%" no alerta e "81%" no medidor | M |
| Zero na tabela do Ano como "—" | `packages/design-system/src/modulos/tabela-meses.ts:10` | o artboard mostra "0" no total de Anuais | B |
| `formatBRL` com `toLocaleString` | `src/domain/money.ts:27` (usado nos alertas e na prévia do PDF) | um negativo sairia "-R$" com hífen, não "−R$". Hoje só há valores positivos | B |
| "Nov mês atual" | `tabela-meses.tsx:24` | "Nov" | M (já em T09) |
| Mês por extenso | `labelCompetencia`, `formatarMesAno`, `textoMesAno`: "novembro de 2026" | ok | — |
| Datas da lista | `textoData` e `formatarDataBR`: "12/11/2026" | ok | — |

## 4. Textos em inglês visíveis

| Texto | Onde | Grav. |
|---|---|---|
| "404" + "This page could not be found." | página padrão do Next em qualquer rota inexistente (não há `src/app/not-found.tsx`; captura `404__claro-1280`). Referência `web-404`: "Não encontramos este item" / "Ele pode ter sido removido ou não pertence à sua conta. Nada foi alterado." / "Voltar ao Orçamento" | A |
| Erro global sem tela própria | não há `global-error.tsx`: uma falha fora de `/app/*` mostra a tela padrão do Next em inglês ("Application error…") | M |
| "OK" | status da prévia de importação (`import-planilha-panel.tsx:550`) | B |
| "layout", "hash" | resumo do arquivo importado (`import-planilha-panel.tsx:210-211`) | M (já em T85) |
| Mensagens de exceção | as actions devolvem `e.message` cru (`src/app/actions/*.ts`). Um erro de biblioteca (better-auth, pdf.js, xlsx) pode aparecer em inglês. Exemplo: `src/lib/api-session.ts:54` | M |

## 5. Resumo

| Gravidade | Quantidade | Itens |
|---|---|---|
| Alta | 4 | T11 (alerta diz "estourou" com o gasto igual ao plano, enquanto a linha diz "No limite do planejado"), T12 (texto do estouro sem o valor excedente), T89 (datas ISO na prévia de importação) e a página 404 em inglês (seção 4) |
| Média | 42 | 39 linhas M da seção 1 (T01-T03, T09, T10, T13, T14, T16, T17, T19-T21, T24, T27-T30, T32, T36, T39, T41, T46-T48, T51, T52, T57, T58, T63, T66, T69, T76, T85-T88, T94-T96) + 3 fora da tabela: percentual arredondado nos alertas (seção 3), falta de `global-error.tsx` e exceções cruas que podem sair em inglês (seção 4) |
| Baixa | 49 | 47 linhas B da seção 1 + 2 da seção 3 (campo de plano "1800,00" sem milhar; `formatBRL` com hífen no negativo) |

As 9 linhas marcadas "ok" ou "—" (T25, T35, T38, T49, T53, T68, T74, T81, T98) mostram onde o site segue o MICROCOPY e o artboard é que diverge, ou onde os textos batem. Elas ficam para o PM decidir se o artboard deve ser corrigido. Os termos proibidos da seção 2 que aparecem na tela já estão contados nas linhas T15, T58, T66, T76 e T87.

**Padrões que explicam a maior parte:**
1. **Mensagens de alerta do domínio** (`src/domain/alertas.ts`) não seguem as frases do artboard nem os estados do DS. Elas tratam 100% como estouro e usam o formato "{cat}: …". Uma correção ali resolve T11-T15 no Resumo e no Orçamento de uma vez.
2. **Erros vindos do servidor passam crus** para a tela (`e.message`). É a origem de T52, T95 e do risco de inglês.
3. **"Não foi possível salvar…" usado fora de salvar** (login, esqueci a senha, criar conta).
4. **Vazios sem a ação**: busca, filtros, ano vazio, arquivados, cartões.
5. **Importações sem referência**, com jargão, glossário errado e datas ISO.
6. **Dois detalhes do DS vazam texto**: o `Medidor` repete o nome da categoria e o cabeçalho "mês atual" aparece na tabela do Ano.
