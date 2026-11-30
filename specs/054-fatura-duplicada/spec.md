# 054 · Fatura em PDF importada em dobro

Status: verified (PM, 2026-11-30, conferida pelo PM a partir do relatório do Claude Code com fatura real do Inter (outubro/2026)) · Ready: PM, 2026-11-30 · Criada: 2026-11-30 · Conferida: 2026-11-30 · Depende de: 014, 016, 052 · Origem: GAP-019, D-15, D-16 · História: MO-902, MO-903 (PRD 5.11 e 5.13), D-05

## Objetivo
Quem importa a mesma fatura de novo, ou a fatura seguinte com a parcela 2/N, não grava a mesma compra duas vezes. A prévia mostra o que já está lançado, e a pessoa pode importar mesmo assim.

## Situação hoje
`commitImportPdf` grava toda linha marcada, sem olhar o que já existe. "1/N" grava as N parcelas, todas com a data da compra; "k/N" da fatura seguinte grava de novo a mesma parcela. A planilha já marca duplicata (014), sem contar compras iguais nem parcelas.

## Regras de negócio
- **R1. Duplicata (D-05).** A linha válida é duplicata se já existe lançamento do mesmo orçamento com a mesma data, os mesmos centavos, a mesma descrição (sem espaços nas pontas, minúsculas, sem acento) e o mesmo cartão, seja qual for a origem (PDF, planilha, manual). Valem os valores da linha depois das edições da pessoa.
- **R2. Compra e estorno** não se comparam entre si: compra só com lançamento em item de despesa; estorno só com item de receita.
- **R3. Compras iguais contam.** Cada lançamento existente casa com uma linha só, na ordem da fatura. Fatura com dois UBER e um já lançado: um é duplicata, o outro não. Marcar ou desmarcar não muda quem casa. Linhas da mesma fatura não são comparadas entre si (052, R7), salvo na R5.
- **R4. Parcela.** Além da R1, o "k/N" precisa ser igual: 2/3 não casa com 3/3 nem com compra à vista. O valor pode diferir em até N−1 centavos, porque o banco arredonda (10000 em 3 = 3334, 3333, 3333).
- **R5. Parcelas geradas pela 1/N.** Linha 1/N que não é duplicata não gera a parcela que já existe (R4), mesmo que esse lançamento case com outra linha, nem a que está em outra linha marcada da mesma fatura. Linha ignorada não conta como marcada. Cada lançamento ou linha cobre uma linha 1/N só; as 1/N duplicatas usam os seus primeiro.
- **R6. Prévia.** A duplicata vem desmarcada, com o status "Duplicata". Marcar a caixa da linha é "importar mesmo assim": ela é gravada como se nada existisse, e o status vira "Duplicata · será importada". Trocar o cartão ou editar data, valor ou descrição refaz a comparação.
- **R7. Servidor decide.** Site e API refazem a comparação na confirmação, com a prévia inteira recebida. Duplicata sem o pedido explícito daquela linha não é gravada, mesmo que a prévia não a tenha marcado. Duas confirmações ao mesmo tempo não gravam em dobro.
- **R8. Tudo ou nada.** Duplicata não é erro. O que não é duplicata continua tudo ou nada (052). Nada existente é alterado ou apagado.
- **R9. Outro cartão.** Não é duplicata e não bloqueia. Se todas as compras da prévia (válidas, não ignoradas, sem estornos) já estão em um só outro cartão do orçamento, aparece o aviso (Telas).
- **R10. Isolamento.** Só entram na comparação, no aviso e nas contagens os lançamentos e cartões do orçamento da sessão.

## Critérios de aceite
F é a fatura fictícia da 052 (7 compras, soma 152471). "Cartão" é o de destino. Salvo indicação, o banco começa sem lançamentos e os PDFs são gerados pelo teste.

Mesma fatura, mesmo cartão:
- [x] **CA1.** Dado F já importada, quando importo F de novo, então as 7 compras vêm desmarcadas como "Duplicata", com o resumo de 7; PAGAMENTO segue ignorado. Confirmar grava 0, diz 0 importados e 7 duplicatas; o banco continua com 7, soma 152471 (R1, R3, R6).
- [x] **CA2.** No CA1, marcar só MERCADO ALFA (15090) e confirmar: 1 importado, 6 duplicatas; o banco fica com 8, soma 167561 (R6).

Outro cartão:
- [x] **CA3.** Dado F no cartão X, quando importo F no cartão Y, então nada é duplicata, aparece o aviso com o apelido de X e a confirmação grava 7. Cada cartão fica com 152471. Só com a página 1 de F em X, F inteira em Y não mostra o aviso (R1, R9).
- [x] **CA4.** Dado F só no cartão X e a prévia aberta em Y, trocar para X marca as 7; voltar para Y tira a marca das 7 (R6).

Fatura parcialmente igual:
- [x] **CA5.** Dada a página 1 de F importada (24015), quando importo F, então 4 são duplicatas e 3 ativas, soma 128456. Depois de confirmar: 7 lançamentos, soma 152471 (R1).
- [x] **CA6.** Dado um UBER manual de 2210 em 11/05/2026 no cartão, importar a página 1 de F: o primeiro UBER é duplicata, o segundo não; grava 3, soma 21805 (R3).
- [x] **CA7.** Lançamento manual " Padária BETA " de 4505, em 11/05/2026, no cartão: PADARIA BETA é duplicata. Com 4506, com 12/05/2026 ou no PIX: não é (R1).
- [x] **CA8.** No CA1, corrigir MERCADO ALFA para 150,91: a linha deixa de ser duplicata e grava 15091. Voltar para 150,90: duplicata de novo, desmarcada (R6).
- [x] **CA9.** "12/05/2026 LOJA -20,00" e, abaixo, "12/05/2026 LOJA 20,00", importadas com estornos ignorados. De novo, com estorno como receita: a compra é duplicata, o estorno não, e grava só a receita de 2000 (R2).
- [x] **CA10.** No CA5, com falha forçada no meio da gravação: o banco continua com 4, soma 24015, e aparece a mensagem de falha da 052 (R8).

Parcelas (LOJA ZETA, 10/05/2026):
- [x] **CA11.** "01/03 33,34" grava três de 3334. Na fatura seguinte, "02/03 33,33" é duplicata (1 centavo, limite 2); "02/03 33,31" não é (3 centavos) (R4).
- [x] **CA12.** Só "02/03 33,33" lançada: "03/03 33,33" não é duplicata, e "LOJA ZETA 33,33" à vista também não (R4).
- [x] **CA13.** "02/03 33,33" lançada primeiro e depois "01/03 33,34": a confirmação grava 1/3 e 3/3, de 3334 cada. Ficam 3 lançamentos, soma 10001 (R5).
- [x] **CA18.** Dada só a "02/03 33,33" lançada, importo a fatura anterior: "01/03 33,34" e, sob "PRÓXIMAS FATURAS", "02/03 33,33" e "03/03 33,33" ignoradas. Confirmar sem marcá-las grava 1/3 e 3/3, de 3334 cada. Ficam 3 lançamentos, soma 10001 (R5).
- [x] **CA19.** Parcelas antecipadas, banco vazio: "01/03 33,34", "02/03 33,33" e "03/03 33,33" marcadas na mesma fatura gravam 3 lançamentos, soma 10000. Desmarcando a 02/03, a 1/3 gera a 2/3 de 3334: 3 lançamentos, soma 10001 (R5).

Conta A e conta B:
- [x] **CA14.** Dado que A importou F, quando B importa F no próprio cartão, então B não vê duplicata nem aviso, e grava 7, soma 152471. A continua com os seus 7 e não vê os de B (R10).
- [x] **CA15.** B usar o cartão de A na comparação ou na confirmação: 404 na API, mesma mensagem de cartão inexistente, nada gravado e nenhuma marca ou contagem devolvida. O site não mostra o cartão de A (R10).

Servidor:
- [x] **CA16.** API, F já importada: confirmar a prévia sem marcas (aplicativo antigo) grava 0 e informa 7 duplicatas. Duas confirmações de F ao mesmo tempo, em banco vazio: 7 lançamentos no total, soma 152471 (R7).
- [x] **CA17.** Navegador: CA1, CA2 e CA4. `npm test`, `npx tsc --noEmit` e `npm run lint` sem falha; nenhum `.pdf` no repositório.

## Telas
- Artboard: Importar fatura não tem. Usa os componentes atuais da tela e do design system.
- Resumo: "7 compras desta fatura já estão neste cartão e vieram desmarcadas." (1: "1 compra desta fatura já está neste cartão e veio desmarcada.")
- Aviso da R9: "Todas as compras desta fatura já estão no cartão {apelido}. Confira o cartão antes de confirmar."
- Relatório: o texto atual ganha "· duplicatas 7" no fim.
- Estados: vazio = sem duplicata, nada muda; carregando = comparação em andamento, confirmar bloqueado; erro = "Não foi possível comparar com os lançamentos já gravados. Tente de novo.", confirmar bloqueado; sucesso = relatório.
- Diferenças: nenhuma.

## Fora de escopo
Mudar a duplicata da planilha (014); apagar duplicatas já gravadas; ano de compra sem ano (GAP-018); item do estorno (GAP-014); mês da parcela k/N importada sozinha (GAP-022, spec 055); tela do Android nativo.

## Perguntas abertas
Nenhuma. O PM aceitou as 6 recomendações e os 2 ajustes da conferência em 30/11/2026 (D-16). A data da parcela 2/N é testada com PDFs fictícios na 055.

## Verificação
Verified (PM, 30/11/2026): conferida pelo PM a partir do relatório do Claude Code com fatura real do Inter (outubro/2026).
