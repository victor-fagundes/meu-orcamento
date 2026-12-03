# 068 · Lote 6, parte 3: troca de tema em Ajustes › Conta

Status: draft · Criada: 2026-12-03 · Depende de: 047 (implemented), 064, 065, 067 (verified)

## Objetivo
A pessoa escolhe em Ajustes › Conta se o site fica claro, escuro ou igual ao aparelho. A escolha fica na conta, vale em qualquer aparelho e a tela já abre no tema certo.

Origem: GAP-051 (achado AJ10 da auditoria) e pedido do PM de 3 dez (D-30). O resumo previa a escolha guardada só no navegador (047, D-13); a D-30 passa a guardá-la na conta.

## Regras de negócio
- R1. **Controle:** em Ajustes › Conta, uma linha "Tema" com o Seletor segmentado do DS (escolha única, D-14) e três opções, nesta ordem: "Claro", "Escuro" e "Igual ao aparelho". O artboard não mostra a opção (ver Telas).
- R2. **Padrão:** conta sem escolha salva fica no Claro até o fim do lote 6, porque o escuro ainda tem contraste pendente (GAP-052). Mudar o padrão depois do lote 6 é outra decisão.
- R3. **Guardado na conta:** a escolha é gravada na conta ao tocar na opção, sem botão Salvar, e muda a tela na hora, sem recarregar. Vale em qualquer navegador ou aparelho em que a pessoa entrar. Valores aceitos: claro, escuro, igual ao aparelho; qualquer outro é recusado sem mudar nada. Só a própria conta da sessão é alterada.
- R4. **Sem piscar:** a página da área logada já sai do servidor no tema da conta; o Claro não aparece antes do Escuro. Em "Igual ao aparelho", a tela segue o aparelho desde a abertura e acompanha se o aparelho mudar com a página aberta.
- R5. **Na área logada, a conta manda:** um valor antigo guardado no navegador (`mo-tema`) não muda o tema de quem entrou.
- R6. **Antes de entrar** (Entrar, Criar conta, Esqueci a senha e página não encontrada sem sessão): vale o último tema usado neste navegador; sem nenhum, Claro.
- R7. **Falha ao gravar:** o seletor e a tela voltam à escolha anterior e aparece o aviso de erro do DS "Não foi possível salvar o tema. Tente de novo."

## Critérios de aceite
- [ ] **CA1.** Em 1280 px e 390 px, Conta mostra "Tema" com as três opções na ordem do R1, cabendo na largura sem corte; numa conta nova, "Claro" vem escolhido. Pelo teclado, Tab chega ao grupo com o anel de foco e as setas trocam a opção (R1, R2).
- [ ] **CA2.** Ao escolher "Escuro", a tela fica escura sem recarregar. Recarregando, continua escura. Num segundo navegador (outro contexto), entrando com a mesma conta, Resumo abre escuro (R3).
- [ ] **CA3.** Com "Escuro" salvo, o HTML que o servidor entrega para `/app/resumo` já vem marcado como escuro antes de qualquer script rodar, e a primeira captura da página já é escura (R4).
- [ ] **CA4.** Com "Igual ao aparelho" e o aparelho simulado no escuro, a tela abre escura; trocando a simulação para claro com a página aberta, a tela fica clara sem recarregar (R4).
- [ ] **CA5.** Conta sem escolha, num navegador com `mo-tema` = escuro guardado: Resumo abre claro (R2, R5).
- [ ] **CA6.** Depois de escolher "Escuro" e sair, Entrar abre escuro neste navegador; num navegador limpo, Entrar abre claro (R6).
- [ ] **CA7.** Com falha simulada ao gravar, ao escolher "Escuro" a tela e o seletor voltam a "Claro" e aparece o aviso de erro; recarregando, continua claro (R7).
- [ ] **CA8.** Um valor fora dos três enviado direto ao servidor é recusado e nada muda; sem sessão, o pedido é recusado. A escolhe "Escuro" e B continua no Claro (R3).
- [ ] **CA9.** Capturas lado a lado (antes e depois) de Conta em 1280 e 390 px, claro e escuro, mostradas ao PM antes da junção. As demais telas no Claro não mudam (`comparar.mjs` sem diferença fora de Conta) (R1, R2).

## Telas
- Artboards: `docs/identidade-visual/telas-web/web-ajustes-conta.dc.html` e `telas-app/ajustes.dc.html`. Nenhum dos dois mostra o tema.
- Peça do DS: `SeletorSegmentado` (`packages/design-system/src/web/seletor-segmentado.tsx`), o mesmo de Realizado/Planejado no Ano. Nada novo no DS.
- Estados: sucesso sem aviso (a própria tela muda); erro pelo R7. Sem carregando: a escolha vem com a página.
- Diferenças intencionais em relação ao artboard: a linha "Tema", nova, abaixo dos dados da conta e acima de Sair.

## Fora de escopo
- Ajustes de contraste do escuro (GAP-052) e a troca do padrão depois do lote 6.
- App em React Native (lerá a mesma escolha da conta quando for construído) e o Android nativo.
- O restante de Ajustes, que fica na parte de Ajustes do lote 6.

## Perguntas abertas
- P1. Guardar na conta exige uma coluna nova no banco de produção (tema do usuário, com padrão Claro). É só um acréscimo: nada existente muda. **Recomendação:** aprovar; a migração entra no PR e roda na publicação.
- P2. Em 390 px, "Igual ao aparelho" pode apertar no seletor de três colunas. **Recomendação:** manter o texto e deixar quebrar em duas linhas dentro da opção; se ficar ruim nas capturas, trocar por "Do aparelho".
- P3. Onde fica a linha. **Recomendação:** abaixo dos dados da conta e acima de Sair, como está no R1/Telas.

## Verificação
Preenchido pelo PM: data e resultado.
