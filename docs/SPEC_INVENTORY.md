# Spec Inventory — Meu Orçamento

**Date**: 2026-11-16  
**Drafter**: agent  
**Reviewer**: PM (Victor)  
**Feature**: `019-project-spec-review`

## Sources consulted

- `docs/PRD_Meu_Orcamento_v1_0.txt`
- `docs/ARCHITECTURE_Meu_Orcamento.md`
- `docs/SDD_Meu_Orcamento.md`
- `docs/DECISOES_ASSUMIDAS_v1_0.md`
- `.specify/memory/constitution.md`
- `AGENTS.md`
- **22** feature specs under `specs/*/spec.md` (001–022)

## Review depth note

Release A is inventoried with default fit rules (FR-010): `implemented` / `verified` without known smoke failure → `aligned`. Deep analysis targets Release B / import smoke (clarifications 2026-11-16). This document does **not** edit individual `specs/*/spec.md` files (FR-008).

## Inventory table

| id | slug | title | status | release | fit | notes |
|----|------|-------|--------|---------|-----|-------|
| 001 | 001-foundation | Foundation (MO-101–103) | verified | A | aligned | PM verify 2026-11-16. Produção Neon continua fora deste status |
| 002 | 002-catalog | Catálogo inicial (MO-201) | verified | A | aligned | PM verify 2026-11-16 |
| 003 | 003-itens | CRUD de itens (MO-202) | verified | A | aligned | PM verify 2026-11-16 |
| 004 | 004-plano | Planejamento mensal (MO-203) | verified | A | aligned | PM verify 2026-11-16; import of plan is Release B (015) |
| 005 | 005-cartoes | Cadastro de cartões (MO-301) | verified | A | aligned | PM verify 2026-11-16 |
| 006 | 006-competencia | Competência por fatura (MO-302) | verified | A | aligned | PM verify 2026-11-16 |
| 007 | 007-lancamentos | Criar lançamento (MO-303) | verified | A | aligned | PM verify 2026-11-16 |
| 008 | 008-lista-lancamentos | Listar e buscar lançamentos (MO-304) | verified | A | aligned | PM verify 2026-11-16 |
| 009 | 009-editar-lancamentos | Editar lançamento por escopo (MO-305) | verified | A | aligned | PM verify 2026-11-16 |
| 010 | 010-excluir-lancamentos | Excluir com desfazer (MO-306) | verified | A | aligned | PM verify 2026-11-16 |
| 011 | 011-orcamento-mensal | Visão Orçamento mensal (MO-401) | verified | A | aligned | PM verify 2026-11-16 |
| 012 | 012-resumo | Resumo cards + gráficos (MO-601, MO-602) | verified | A | aligned | PM verify 2026-11-16. GAP-006 (legenda/links) segue em aberto |
| 013 | 013-release-a-close | Fechamento Release A (MO-1002, MO-1102) | verified | A | aligned | PM verify 2026-11-16 |
| 014 | 014-import-planilha | Importação de planilha (MO-801–803) | verified | B | aligned | PM verify 2026-11-16. GAP-003 segue em aberto |
| 015 | 015-import-planejamento | Importar planejamento mensal (MO-804) | verified | B | aligned | PM verify 2026-11-16 |
| 016 | 016-import-pdf | Importação de fatura PDF (MO-901–903) | verified | B | aligned | PM verify 2026-11-16 |
| 017 | 017-export | Exportar CSV e JSON (MO-1001) | verified | B | aligned | PM verify 2026-11-16 |
| 018 | 018-telemetry | Telemetria mínima (MO-1101) | verified | B | aligned | PM verify 2026-11-16 |
| 019 | 019-project-spec-review | Project Specification Review | verified | process | aligned | PM verify 2026-11-16 |
| 020 | 020-import-controle-polish | Import Controle Financeiro polish | verified | B | aligned | PM smoke 2026-11-16; GAP-001 e GAP-002 fechados |
| 021 | 021-ano | Visão Ano (MO-501) | verified | A | aligned | PM verify 2026-11-16 |
| 022 | 022-item-unico | Um item só no Orçamento | verified | B | aligned | PM verify 2026-11-16; GAP-005 fechado |

## Summary counts

### By fit

| fit | count |
|-----|-------|
| aligned | 22 |
| drift | 0 |
| gap | 0 |
| **Total** | **22** |

### By status

| status | count |
|--------|-------|
| implemented | 0 |
| draft | 0 |
| verified | 22 |

### By release

| release | count |
|---------|-------|
| A | 14 |
| B | 7 |
| process | 1 |

## Self-reference

All 22 specs (001–022) are `verified` after the PM marked verify on 2026-11-16. Em 2026-11-17 a spec 025 (`implemented`) fecha o card Total gasto e o destino do import de lançamentos. GAP-007 continua aberto. O PM ainda não marcou a 025 como `verified`.

## Atualização 2026-11-23

Status lido em `specs/*/spec.md`. A tabela de 001–022 acima não muda.

| id | slug | status | nota |
|----|------|--------|------|
| 023 | 023-material-design | implemented | Casca Material anterior. A casca viva é a 042 |
| 024 | 024-producao-nuvem | implemented | HTTPS de produção responde. Conta nova e sobrevivência a deploy não foram conferidas em 23 nov |
| 025 | 025-chegar-no-mes | implemented | Destino da importação testado. O Resumo novo não tem o card Total gasto |
| 026 | 026-reset-por-email | draft | Fora de implementação |
| 027 | 027-android-native | implemented | Roteiro no aparelho em aberto |
| 028 | 028-android-mes | implemented | Roteiro no aparelho em aberto |
| 029 | 029-computador-revisao | implemented | O Resumo e o Orçamento novos não repetem os textos desta revisão |
| 030 | 030-android-casca | implemented | Roteiro no aparelho em aberto |
| 031 | 031-android-resumo | implemented | Roteiro no aparelho em aberto |
| 032 | 032-android-orcamento | implemented | Roteiro no aparelho em aberto |
| 033 | 033-android-lancamentos | implemented | Roteiro no aparelho em aberto |
| 034 | 034-android-ano | implemented | Roteiro no aparelho em aberto |
| 035 | 035-android-ajustes | implemented | Roteiro no aparelho em aberto |
| 036 | 036-android-traz-dados | implemented | Roteiro no aparelho em aberto |
| 037 | 037-foco-arquivar | implemented | Arquivar com o nome passou no Orçamento novo. O foco ao abrir o plano não |
| 038 | 038-material-android | implemented | Roteiro no aparelho em aberto |
| 039 | 039-acabamento-android | implemented | T021 pede para não marcar `verified` antes do aparelho |
| 040 | 040-ds-integrado-next | implemented | Critérios da spec marcados. Suíte do DS e build não foram reexecutados em 23 nov |
| — | 040-replicar-front-prototipo | Cancelled | Não é a spec 040 do rebuild |
| 041 | 041-categorias | verified | PM, 23 nov 2026 |
| 042 | 042-shell-web | verified | Playwright `e2e/casca.spec.ts`, 23 nov 2026 |
| 043 | 043-resumo-web | verified | Playwright `e2e/resumo.spec.ts`, 23 nov 2026 |
| 044 | 044-orcamento-web | verified | Playwright `e2e/orcamento.spec.ts`, 23 nov 2026 |
| 045 | 045-lancamentos-web | verified | Playwright `e2e/lancamentos.spec.ts`, 23 nov 2026 |
| 046 | 046-ano-web | verified | Playwright `e2e/ano.spec.ts`, 23 nov 2026 |
| 047 | 047-ajustes-web | verified | Playwright `e2e/ajustes.spec.ts`, 23 nov 2026 |
| 048 | 048-entrada-web | verified | PM testou, 23 nov 2026. Playwright `e2e/entrada.spec.ts` |
| 049 | 049-remocao-front-antigo | ready | 048 está `verified`. Esta história pode começar |

Contagem desta atualização: `verified` 8 (041–048), `implemented` 17, `ready` 1, `draft` 1, `Cancelled` 1.

## Atualização 2026-11-28

Este arquivo passa a ser a **única fonte de status e numeração** das specs. O `AGENTS.md` só aponta para cá. Ao mudar o status de uma spec, atualize a linha aqui.

| id | slug | status | nota |
|----|------|--------|------|
| 049 | 049-remocao-front-antigo | implemented | O `AGENTS.md` antigo dizia `ready`; vale o status da spec. O PM avaliou que o site não está fiel à identidade visual. Não marcar `verified` antes da auditoria visual completa |
| 026 | 026-reset-por-email | draft | Será reescrita cobrindo o envio do e-mail (Brevo gratuito) e a página de escolher a nova senha. Link vale 30 minutos (como na 048), uso único |

Substituições (as specs antigas ficam como histórico, sem reescrita):

- 021: rótulos do Ano substituídos pela 046 ("Sobra no ano").
- 023: casca e aparência Material substituídas pela 042 e pela identidade visual. Material 3 proibido no web e no mobile (PM, 28 nov 2026).
- 042: o Sair sem diálogo na casca foi substituído pela 047 (Sair só com confirmação, em Ajustes).
- 027–039: Android nativo continua como histórico. O mobile novo será em React Native/Expo (PM, 28 nov 2026).
- Fase mobile: sem número definido. As citações a 051, 056 e 057 nas specs 047–049 estão obsoletas; o número sai quando a primeira spec mobile for criada.

Branches: o rebuild do web está em `rebuild-web`; `legacy-front` marca o commit anterior ao rebuild.

## Atualização 2026-11-29

Specs reabertas pelo PM depois da auditoria visual (`docs/auditoria-visual-2026-11/RELATORIO.md`): passaram nos testes de comportamento, mas a tela não está fiel à identidade. Voltam a `verified` depois do lote de correção visual e da revisão do PM.

| id | slug | status | nota |
|----|------|--------|------|
| 042 | 042-shell-web | implemented | Reaberta em 29 nov |
| 043 | 043-resumo-web | implemented | Reaberta em 29 nov |
| 044 | 044-orcamento-web | implemented | Reaberta em 29 nov |
| 045 | 045-lancamentos-web | implemented | Reaberta em 29 nov |
| 046 | 046-ano-web | implemented | Reaberta em 29 nov |
| 047 | 047-ajustes-web | implemented | Reaberta em 29 nov. A troca de tema não foi encontrada na tela pela auditoria. Simulador sai do menu (D-12) |
| 048 | 048-entrada-web | implemented | Reaberta em 29 nov |
| 049 | 049-remocao-front-antigo | implemented | Parte técnica conferida na checagem de saúde. Volta a `verified` junto com 042–048 |
| 026 | 026-reset-por-email | draft | Reescrita em 29 nov: Brevo, página de nova senha, link de 30 minutos |
| 050 | 050-correcoes-pequenas | verified | PM, 30 nov., testada pelo PM no site local. Valor do PDF, dinheiro duplicado, limite por categoria fora, sessão de 30 dias, prévia da Vercel, avisos do lint |
| 051 | 051-celular-utilizavel | verified | PM, 30 nov, testada pelo PM no celular, em produção, roteiro de 6 passos. Capturas aprovadas pelo PM (30 nov). Ready: PM, 29 nov. Lote 1 da correção visual: camadas, folha de baixo, aviso fixo, barra em 390 px, Ajustes pelo menu |
| 052 | 052-leitura-fatura-pdf | verified | PM, 30 nov., conferida pelo PM a partir do relatório do Claude Code com fatura real do Inter (outubro/2026). Criada a partir do GAP-017. Traz todas as compras de cada página da fatura em PDF. Perguntas respondidas (D-15) |

Exceção registrada: `android/` usa Material 3 e fica como está até o mobile em React Native substituí-lo (D-10).

Numeração: 050 em diante segue a ordem de criação. A fase mobile recebe número quando a primeira spec dela for criada.

### Substituições registradas em 29/11 (após /conferir-spec)

- 011 (AC-401.5) e 044 (limite próprio da categoria na frase de consumo): substituídos pela 050 (R3), conforme D-12.
- 044 e 045 ("largura do conteúdo" abaixo de 720 px), 045 (Corrigir parcelamento como diálogo) e 047 (Ajustes abrindo em Categorias no celular; Simulador no menu): substituídos pela 051.
- 044 ("Nova categoria" no topo do Orçamento): substituído pela 051 (R3). Nova categoria fica só em Ajustes, conforme D-12.
- 048 (FR-013) na falha do Brevo: substituído pela 026 (R9). Falha de internet ou do servidor continua como na 048.
- 026: `design.md` marcado como histórico da versão de 17/11.
- 016 (AC-902.1), no trecho de linha com data de pagamento, juros ou IOF: substituído pela 052 (R6), conforme D-15, quando a 052 for implementada.
- 048 (FR-008 e FR-009), página Esqueci a senha: substituída até a 026 pelo aviso da D-12, sem campo de e-mail. A 026 devolve o formulário e a confirmação da 048.

## Atualização 2026-11-30

| id | slug | status | nota |
|----|------|--------|------|
| 023 | 023-material-design | substituída | Pelas 042–048 (PM, 30 nov) |
| 029 | 029-computador-revisao | substituída | Pelas 042–048 (PM, 30 nov) |
| 037 | 037-foco-arquivar | substituída | Pela 044, pela 051 e pelo lote 5 (PM, 30 nov) |
| 024 | 024-producao-nuvem | implemented | Falta: conferir conta nova e se os dados sobrevivem a uma publicação, em produção. O aviso de Esqueci a senha voltou em 30 nov |
| 025 | 025-chegar-no-mes | implemented | Falta: a verificação do PM. O Resumo novo não tem o card Total gasto; vale o destino da importação |
| 040 | 040-ds-integrado-next | implemented | Vira `verified` junto com 042–048 (PM, 30 nov) |
| 053 | 053-setas-de-mes | verified | PM, 1 dez, conferida pelo PM a partir das capturas. Ready: PM, 30 nov. Conferida. Criada em 30 nov a partir do GAP-020 (D-12): setas de mês em Orçamento e Lançamentos. Perguntas respondidas (D-23) |
| 054 | 054-fatura-duplicada | verified | PM, 30 nov., conferida pelo PM a partir do relatório do Claude Code com fatura real do Inter (outubro/2026). Criada a partir da D-15 e do GAP-019. Conferida, com 2 ajustes (D-16) |
| 055 | 055-mes-da-parcela | verified | PM, 30 nov., conferida pelo PM a partir do relatório do Claude Code com fatura real do Inter (outubro/2026). Criada em 30 nov a partir do GAP-022: parcela k/N importada sozinha no mês certo, nos dois formatos de data. Sem referência na fatura, a prévia pede o mês. Perguntas respondidas (D-17) |
| 056 | 056-ano-da-compra | verified | PM, 1 dez. PR 20 juntado. Ready: PM, 30 nov. Fora da fila imediata: depois da 053. Conferida. Criada em 30 nov a partir do GAP-018 (D-15): o ano da compra sem ano sai do vencimento da fatura; sem ele, a prévia pede o "Mês desta fatura". Perguntas respondidas (D-20) |
| 057 | 057-editar-sem-mudar-mes | verified | PM, 30 nov., conferida pelo PM a partir das capturas do roteiro de 5 passos feito pelo Claude Code com parcelas reais do Inter. Conferida. Criada em 30 nov a partir do GAP-026 e da D-17: editar só recalcula o mês quando a data muda; trocar o pagamento acompanha a fatura nova (D-18). Inclui a gravação tudo ou nada em "esta e as próximas" e o 404 ao excluir de outra conta. Perguntas respondidas |
| 058 | 058-leitura-fatura-inter | verified | PM, 30 nov., conferida pelo PM a partir do relatório do Claude Code com fatura real do Inter (outubro/2026). Conferida. Criada em 30 nov a partir do GAP-028: crédito com "+" vira estorno, descrição da parcela sem "(Parcela )", boleto do Inter ignorado na prévia (linha com data não some). Perguntas respondidas (D-19) |
| 059 | 059-copiar-ano-anterior | verified | PM, 30/11/2026: Ano 2026 igual à captura de antes e 2027 vazio, com o botão de copiar. Em produção (PR 11), convertida com 0 diferença (T9). Conferida. Criada em 30 nov a partir do GAP-013 (D-12): guarda o plano por ano e faz "Copiar ano anterior" copiar. Perguntas respondidas (D-21) |
| 060 | 060-parcela-n | verified | PM, 30 nov, testada pelo PM no celular, em produção, roteiro de 6 passos. Capturas aprovadas pelo PM (30 nov). CA18 passou em 390 px, por toque, com a 051 (30 nov). Ready: PM, 30 nov. Conferida. Criada em 30 nov a partir do GAP-023: compra parcelada em andamento, começando na parcela N (ex.: 4/10). Perguntas respondidas (D-22) |
| 061 | 061-mes-de-brasilia | verified | PM, 1 dez. Em produção (PR 19). Ready: PM, 1 dez. Conferida, com 1 ajuste. Criada em 1 dez a partir do GAP-040 (D-23): mês e ano atuais pelo horário de Brasília em todas as telas. Perguntas respondidas (D-24) |
| 062 | 062-lote-2-design-system | verified | PM, 1 dez, conferida pelo PM a partir das capturas lado a lado e dos quatro estados de alerta. Em produção (PR 21). Ready: PM, 1 dez. Conferida, com 1 ajuste. Criada em 1 dez. Lote 2 da correção visual: G1, G7, G9, G10, G12, G13 e GAP-037. Perguntas respondidas (D-25) |
| 063 | 063-lote-3-design-system | verified | Verified pelo PM em 2 dez: conferida pelo PM a partir das capturas lado a lado dos dois PRs. Implementada em 2 dez: PR 1 (controles, PR 22) e PR 2 (cartão, tabelas e telas, PR 23) na main. Ready: PM, 1 dez. Conferida, com 4 ajustes. Criada em 1 dez. Lote 3 da correção visual: G15 a G34 (sem G14, G21 e G22, que vão aos lotes 4 e 5), opção única e cartão novos, GAP-034 e GAP-035. Perguntas respondidas (D-26) |
| 064 | 064-lote-4-tokens | verified | PM, 2 dez, conferida pelo PM a partir das capturas lado a lado, incluindo 1600 px. Em produção (PR 26). CA4 aceito pelo PM com 1,17:1 (GAP-052). Ready: PM, 2 dez. Conferida, com 4 ajustes. Criada em 2 dez. Lote 4 da correção visual: tokens (G14, G22, G35, 2.3; G5 já resolvido), raio 16, título 700, scrim e sombras no escuro, 960 px, info. Perguntas respondidas (D-27). Troca de tema em Conta vai ao lote 6 (GAP-051) |
| 065 | 065-lote-5-acessibilidade | verified | Verified: PM, 2 dez (capturas conferidas). Implementada em 2 dez; PR 27 juntado em 2 dez com os testes locais (GitHub Actions fora do ar). Ready: PM, 2 dez. Conferida, sem ajustes; 4 pontos para o plano (aceitos pelo PM). Criada em 2 dez. Lote 5 da correção visual: marca no escuro e componente Marca (G4), campo de arquivo no DS com foco (G8), alvos de 48 px (G21), contorno do campo 3:1 (D-14), 404 e erro geral, link da Conta (CO1), rótulos da prévia da fatura (IF2), título, região principal e `conteudo` únicos, setinha de Categorias, reduzir movimento no DS nativo (G37). Foco do botão flutuante vai ao lote 6 (D-28). Perguntas respondidas pelo PM (2 dez): contorno com cerca de 3,2:1 |
| 066 | 066-lote-6-lancamentos | verified | Verified pelo PM em 2 dez, conferida em produção. Implementada em 2 dez: rodada local em partes com 303 passando e 5 falhas desta mudança, corrigidas e passando ao rodar os arquivos sozinhos; capturas lado a lado mostradas ao PM; PR 29 juntado em 2 dez com os testes locais, sem a rodada do GitHub (PM). Ready: PM, 2 dez (chips do Resumo ficam como no artboard). Criada em 2 dez. Lote 6, parte 1: Lançamentos no celular (cartões) e no computador (tabela do artboard), GAP-054. Parcela como marca "k/N"; fatura e texto longo da parcela só no painel de edição (substitui trecho da 045); "Editar" volta; rodapé "Mostrando X de Y" sempre; filtros em botões, com menu a partir de 720 px e folha de opções (peça nova do DS) abaixo disso, pela D-12 atualizada (PM, 2 dez: vale para todas as telas, cada uma na sua parte do lote 6). Relatório de tipografia e capturas lado a lado antes da junção. Conferida em 2 dez; perguntas P1 a P4 respondidas pelo PM |
| 067 | 067-lote-6-navegacao | verified | Verified: PM, 2 dez. Implementada em 2 dez; capturas mostradas ao PM; PR 30 juntado em 2 dez a pedido do PM, com todas as partes do GitHub passando exceto "data controlada" (a instalação do navegador falhou no GitHub e a nova tentativa ficou na fila; passou na rodada local). Ready: PM, 2 dez. Conferida em 2 dez, sem ajustes; 6 pontos para o plano (aceitos pelo PM). Criada em 2 dez. Lote 6, parte 2: navegação comum e "Registrar lançamento" de qualquer tela (D-28, GAP-053): botão no topo da lateral a partir de 720 px, em todas as telas; botão flutuante abaixo disso em Resumo, Orçamento, Lançamentos e Ano; sai o "Registrar" do cabeçalho de Lançamentos em todas as larguras; data inicial no mês da tela; foco do botão flutuante (vindo da 065); aviso com Desfazer acima do botão; barra de baixo cabendo em 360 px (G6). P1 a P4 respondidas pelo PM: "+ Registrar", 48 px, dia 1 só em outro mês, aviso acima do botão |
| 068 | 068-lote-6-tema | verified | Verified: PM, 3 dez, em produção (Tema na Conta, troca na hora, recarregar sem piscar e Automático; outro aparelho e antes de entrar só pelos testes). Implementada em 3 dez: rodada local em partes com 326 passando e 2 falhas que passam sozinhas (celular CA6, GAP-029; setas CA13 em 1280 px, nova); CA1 a CA8 passando; capturas lado a lado mostradas ao PM. Migração 0003 aplicada em produção pelo PM em 3 dez (sem a cópia antes-068, PM assumiu o risco; coluna conferida no Neon). PR 32 juntado em 3 dez com a rodada local; CA13 das setas de mês no GAP-029. Ready: PM, 3 dez. Conferida em 3 dez, 1 ajuste (linha no fim da página Conta, pela D-12); 5 pontos para o plano. Substitui na 047 o cenário 5 ("Sistema" e escolha no navegador). Criada em 3 dez. Lote 6, parte 3: troca de tema em Ajustes › Conta (GAP-051, D-30): Claro, Escuro e Automático no Seletor segmentado do DS (o artboard não mostra a opção); padrão Claro até o fim do lote 6 (GAP-052); escolha guardada na conta, a tela abre no tema sem piscar. Capturas lado a lado em 1280 e 390 px antes da junção. Perguntas P1 a P3 respondidas pelo PM em 3 dez: coluna nova aprovada com ponto de restauração no Neon antes; "Automático"; linha no fim da página Conta; sem sessão, 401 |
| 069 | 069-lote-6-entrada | verified | Verified: PM, 3 dez. Implementada em 3 dez (PR 33; CA1–CA10 em `e2e/entrada-069.spec.ts`; CA11, capturas aprovadas pelo PM). Frase da sessão expirada mais curta (PM, 3 dez). Ready: PM, 3 dez. Criada em 3 dez. Lote 6, parte 4: Entrada (Entrar, Criar conta, Esqueci a senha, Sessão expirada) pelos artboards web e do app em 390 px; auditoria 3.1 (EN1 a EN10, EV1, CC2, CC3, ES2, ER2, ER3, SE2). Duas colunas a partir de 960 px (D-13), painel da marca com fundo próprio, formulário de 400 px centrado. Medido em produção (3 dez): `entradaLargura` = 400 px existe; em 1920 px o formulário encosta na direita. Capturas lado a lado em 1280, 1920 e 390 px, claro e escuro, antes da junção. P1 a P4 respondidas pelo PM (3 dez): painel fixo de 560 px, texto da falha de conexão, e-mail guardado só para a sessão expirada, EV1 vai para a 026 (CA15). Conferida em 3 dez, 1 ajuste (R6: só a marca fica parada; o formulário se ajusta como no artboard); 5 pontos para o plano, aceitos pelo PM. Substitui na 048 o FR-001 (720 px), o FR-002 (marca centrada na altura) e, no Entrar, o texto do FR-013 |
| 070 | 070-lote-6-botao-criar | implemented | Implementada em 4 dez: CA1–CA11 em `e2e/botao-criar-070.spec.ts`; testes das telas mexidas passando no computador; CA12 (capturas) espera o PM. Ready: PM, 4 dez. Criada em 4 dez. Lote 6, parte 5: um só botão de criar por tela (D-31, GAP-057). "+ Registrar" direto em Resumo, Lançamentos, Ano, Ajustes e Arquivados; "+ Novo" com menu (DS a partir de 720 px, folha de opções abaixo) em Orçamento, Cartões e Categorias; botões dos vazios continuam; formulário preenchido pelo mês e pelos filtros de Lançamentos. Substitui trechos da 044, 047 e 067. Capturas lado a lado em 1280 e 390 px com menu e folha antes da junção. Perguntas do GAP-057 e P1 a P3 respondidas pelo PM (4 dez). Conferida em 4 dez: botão "Adicionar cartão" no vazio de Cartões (PM, 4 dez); 4 pontos para o plano |

Substituições pela 062 (1 dez): na 043, "Ver detalhes" como link, a semana sem gasto com valor e o FR-017 (regra de alerta); na 044, o cenário 8, a frase de gasto sem plano, o FR-010 (banner de info no limite) e o FR-011 nas frases.

Substituições pela 063 (1 dez, quando implementada): na 042, a barra lateral "com ícone e nome" (só texto); na 044, o FR-004 "em reais com centavos" na categoria e no item (centavos só quando não são zero); na 046, "Mês com exatamente zero centavos mostra —" no Realizado ("—" só sem lançamento; o Planejado não muda) e o "mês atual" visível do FR-005 e FR-012 (ponto abaixo do mês e texto para leitor de tela) (D-26).

Substituição pela 065 (2 dez, PM): na 063, "FileField: lote 8" (linha de fora de escopo). O campo de arquivo vai ao DS no lote 5 (componente, foco e 48 px); a montagem das telas de importação continua no lote 8.

Números reservados (PM, 30 nov): **053** setas de mês em Orçamento e Lançamentos (GAP-020); **054** fatura importada em dobro e parcela 2/N já lançada (D-15, GAP-019); **055** parcela k/N importada sozinha no mês certo (GAP-022, P1); **056** compra sem ano na data (GAP-018, P1, sem prazo: D-20); **057** editar só recalcula o mês quando a data muda (GAP-026, P1), feita antes da 056; **058** leitura da fatura do Inter: crédito com "+", "(Parcela )" na descrição, cabeçalho e boleto na prévia (GAP-028, P1), feita depois da 057. As citações antigas a 053, 054, 055 e 056 como specs mobile estão obsoletas.

Lote 6 (PM, 2 dez): a primeira spec é Lançamentos no celular e no computador (GAP-054, comparação por coluna no backlog); depois navegação comum (GAP-053, D-28), troca de tema (parte 3, 068, GAP-051), Entrada (parte 4, 069), um só botão de criar (parte 5, GAP-057, D-31), Resumo (parte 6), Orçamento, Ano (com o filtro de categorias da D-29) e Ajustes. Tema e Entrada antes do Resumo: PM, 3 dez.

Ordem de implementação (PM, 1 dez): **056, lotes 2 a 8, auditoria visual final, 026, Vai sobrar/Vai faltar, Open Finance pelo Meu Pluggy e categorização automática por regras (D-32), app, demais melhorias do appim** (051, 052, 053, 054, 055, 057, 058, 059, 060, a parcela N, 061, o mês atual no horário de Brasília, e 056, o ano da compra, verified). A parcela N é o GAP-023; Copiar ano anterior, o GAP-013; Vai sobrar/Vai faltar, o GAP-024. Os lotes são os da correção visual.
