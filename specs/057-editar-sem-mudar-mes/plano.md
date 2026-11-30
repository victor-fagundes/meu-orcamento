# Plano · 057 Editar só recalcula o mês quando a data muda

Aprovado pelo PM em 30/11/2026. Garantia pedida: teste de navegador que exclui um lançamento, clica em Desfazer dentro de 10 segundos e confirma que ele voltou igual, no mesmo mês. Testes da 009 e da 045 que esperavam o avanço das datas sem mudar a data: atualizar e listar ao PM.

## Resumo para o PM
Corrigir descrição, item ou valor deixa a parcela no mês dela; só mudar a data recalcula o mês.
Trocar o cartão leva a parcela para a fatura certa do cartão novo, sem perder a posição.
"Esta e as próximas" grava tudo ou nada, e mexer no que é de outra conta responde "não encontrado".

## Arquivos que mudam
- `src/domain/edit-lancamento.ts`: decide, por parcela, entre manter (R1), mês da data nova (R2) e diferença de meses (R3, R4). Recebe os fechamentos por cartão. Continua puro.
- `src/domain/competencia.ts`: diferença entre dois meses e mês mais N meses.
- `src/application/lancamentos.ts`:
  - editar: lê e grava numa transação só; devolve `nao_encontrado` e o mês da parcela aberta; aceita o item arquivado ou o cartão inativo que já é da parcela aberta;
  - excluir: devolve `nao_encontrado`.
- `src/app/api/v1/lancamentos/[id]/route.ts`: PATCH e DELETE traduzem `nao_encontrado` em 404; o resto continua 400. Mesmo padrão de Categorias.
- `src/app/actions/lancamentos.ts`: repassa o mês e o código.
- `src/components/lancamentos-tela.tsx`: o foco usa o mês devolvido. Nada muda no visual.
- `src/domain/CLAUDE.md`: regra da D-18.

## Banco
Sem migração.

## Pontos da conferência
- **CA23, falha no meio:** gatilho no banco que recusa a segunda parcela, como nos testes da 052 e da 054. Roda no PGlite (`npm test`) e no PostgreSQL (`npm run test:pg`).
- **CA19 e CA24 no site:** a ação não tem código HTTP; o teste compara a resposta inteira com a de um id inexistente.
- **CA24, "como hoje":** mesmo corpo e mesmas linhas, nos três alcances; excluir e desfazer devolve as linhas iguais (010).
- **Foco em "Esta e as próximas":** mês da parcela aberta.
- **Fechamento inválido** (fora de 1 a 28), só quando há conta a fazer (R2, R3): erro de competência que já existe, nada gravado. Na R1 não há conta, então salva.
- **Cabeçalho:** 010 e MO-306 já estão na spec.

## Decisões do plano
- "Mudou a data" compara só o dia gravado com o enviado; "mudou o pagamento" compara meio e cartão.
- Linha de cartão sem cartão gravado conta como cartão sem fechamento na R3.
- Ordem das recusas: campos obrigatórios (400), lançamento, item e cartão de outra conta (404), arquivado ou inativo (400).
- Item arquivado e cartão inativo são conferidos pela parcela aberta, também em "Esta e as próximas".
- A leitura do grupo trava as linhas até o fim da gravação.

## Testes escritos antes
- `edit-lancamento.test.ts`: CA1 a CA17, só as contas; linha de cartão sem cartão; fechamento inválido.
- `src/application/editar-lancamento.test.ts` (novo, com banco): CA1 a CA18, CA20, CA23 e CA24, com Z e P criados pelos caminhos reais; excluir e desfazer.
- `src/application/editar-lancamento.pg.test.ts` (novo): CA23.
- `src/app/api/v1/lancamentos/[id]/route.test.ts` (novo): CA19, CA20, CA21 e CA24.
- `src/app/actions/lancamentos.test.ts` (novo): CA19 e CA24 pela ação do site.
- `e2e/lancamentos.spec.ts`: CA22; CA23 na parte do site (painel aberto e campos preenchidos); "Esta e as próximas" mantém o foco; **excluir e desfazer em até 10 s devolve o lançamento igual, no mesmo mês** (garantia do PM).
- CA25: rodar tudo.

## Tarefas
- [x] T1. Testes do domínio e contas de mês (R1 a R4; CA1 a CA17).
- [x] T2. Edição na transação, com os fechamentos de cada cartão (R1 a R4, R6; CA1 a CA18, CA23).
- [x] T3. 404 e exceção do arquivado ou inativo na edição (R5; CA19, CA20).
- [x] T4. 404 na exclusão (R7; CA24).
- [x] T5. API e ação com o mês devolvido (R8; CA21).
- [x] T6. Foco na tela (R8; CA22).
- [x] T7. Navegador, 1280 e 390 px, sem mudança visual (CA22, CA23) e a garantia de desfazer.
- [x] T8. Rodar tudo; spec e inventário `implemented`; resumo, backlog e `CLAUDE.md` do domínio; PR.

## Riscos
- **Datas em "Esta e as próximas":** sem mudar a data, as seguintes deixam de avançar (substitui a 009 e a 045). Conferir os testes dessas specs.
- **Duplicata da fatura (054, 055):** compara data e mês gravados; manter os dois ajuda. Parcela de data editada pode deixar de casar, como hoje.
- **Parcelas já movidas por edições antigas** continuam no mês errado; a pessoa corrige pela data.
- **Android nativo:** passa a receber 404 onde recebia 400; mostra erro do mesmo jeito. Não será testado no aparelho.
- **Transação no Neon:** uma conexão por instância; o mesmo uso da importação de fatura.
- **Outras telas:** mudar o mês afeta Resumo, Orçamento e Ano, que leem o mês gravado; nenhum código deles muda.

## O que depende do PM
Aprovar este plano. Sem conta, chave ou artboard novo. No fim, testar a edição no site local.

## Verificação (30/11/2026)
- 517 testes de código, 7 de PostgreSQL, tipos e lint limpos. Navegador, em cópia com banco próprio: 72 passam, 1 pulado (053). Na rodada completa, 3 falharam (Ajustes, Ano e 054 CA3); sozinhos, os 3 arquivos passam.
- Garantia do PM: excluir e desfazer em até 10 s devolve igual, no mesmo mês, para a 02/03 importada e para uma compra à vista.
- Teste alterado: `edit-lancamento.test.ts`, "esta e as próximas: 3ª–6ª" (009). Nenhum da 045 esperava o avanço.
- Tela: nenhum texto, estilo ou marcação mudou. Capturas em 1280 px, claro e escuro.
- Não verificado: 390 px, onde a barra inferior cobre o Salvar do painel (lote da 051, já existia); Android; Neon; leitor de tela real. Na CA23 do site, a falha vem do parcelamento apagado com o painel aberto; a falha no meio é testada no banco.
