# 054 · Fatura em PDF importada em dobro

Status: draft · Criada: 2026-11-30 · Depende de: 052, 014 (D-05) · Origem: GAP-019, D-15 · História: MO-902, MO-803 (PRD 5.13)

## Objetivo
Importar de novo a mesma fatura, ou a fatura seguinte que repete a parcela 2/N, não grava a compra duas vezes. A prévia mostra o que já está lançado, e a pessoa decide.

## Regras de negócio
- **R1. Duplicata.** Uma linha da prévia é duplicata quando a conta já tem um lançamento, importado ou manual, com a mesma data de compra, os mesmos centavos, a mesma descrição normalizada (D-05: sem espaços nas pontas, minúsculas, sem acento) e o mesmo cartão. O cartão de destino faz parte da regra: a mesma fatura em outro cartão não é duplicata.
- **R2. Parcela.** Linha com parcela k/N é duplicata quando já existe lançamento no mesmo cartão, com a mesma data de compra, a mesma descrição normalizada e a mesma parcela k/N. O valor não entra, porque a 016 gera as parcelas futuras a partir da 1/N e pode diferir em 1 centavo (R$ 100,02 em 3 = 3334 + 3334 + 3334; a fatura seguinte mostra 33,33).
- **R3. Uma por uma.** Cada lançamento já gravado cobre no máximo uma linha da prévia. Duas linhas iguais na fatura (052, R7) com um só lançamento igual gravado: a primeira, na ordem da fatura, é duplicata; a segunda é compra nova. Linhas da mesma fatura não são comparadas entre si.
- **R4. Na prévia.** A duplicata aparece com o estado "Duplicata", já ignorada, e a pessoa pode marcá-la para importar mesmo assim. Linha ignorada pela 052 (R6) que também é duplicata mostra "Duplicata". Duplicatas contam como válidas na confiança (052, R9).
- **R5. Fatura inteira repetida.** Se todas as linhas que estariam ativas (válidas e não ignoradas pela 052, R6) são duplicatas, a prévia mostra acima da tabela "Esta fatura já foi importada neste cartão." A prévia abre normalmente.
- **R6. Trocar o cartão** depois da leitura refaz a marcação com o novo cartão, sem ler o PDF de novo.
- **R7. Conferência no servidor.** A confirmação refaz R1 a R3 contra o banco, dentro da mesma gravação tudo ou nada da 052. Linha duplicata só é gravada se a pessoa a marcou como "importar mesmo assim". Vale também para a API e para duas confirmações seguidas da mesma prévia (clique duplo, duas abas).
- **R8. Relatório.** Depois de confirmar: "PDF: importados X · ignorados Y · duplicatas Z". Duplicata não gravada conta só em duplicatas; gravada a pedido conta em importados.
- **R9. Por conta.** A comparação usa só os lançamentos do orçamento da sessão. Outra conta nunca torna uma linha duplicata, nem fica sabendo que a fatura foi importada.
- **R10. Sem arquivo guardado.** A regra olha os lançamentos, não o arquivo. Nada do PDF é guardado (016). Se a pessoa excluiu os lançamentos, a fatura pode ser importada de novo sem marcação.

## Faturas fictícias
F é a fatura da 052 (7 compras, soma 152471, PAGAMENTO ignorado). Cartões A1 e A2 da conta A, fechamento dia 5; cartão B1 da conta B.
G, dois meses: G1 tem "10/05/2026 LOJA ZETA 01/03 33,34" (sem total); G2 tem "10/05/2026 LOJA ZETA 02/03 33,33" e "02/06/2026 MERCADO ALFA 80,00".

## Critérios de aceite
Todos partem do arquivo PDF e passam pelo leitor real (052). Valores em centavos.
- [ ] **CA1.** Conta A importa F em A1. Importa F de novo em A1: as 7 compras aparecem como "Duplicata" e ignoradas, o aviso da R5 aparece, e confirmar sem marcar grava 0; o banco continua com 7 lançamentos em A1, soma 152471. Relatório: importados 0 · ignorados 1 · duplicatas 7 (R1, R4, R5, R7, R8).
- [ ] **CA2.** Com F já em A1, marcar só o primeiro UBER e confirmar: grava 1 lançamento de 2210; A1 fica com 8, soma 154681 (R4, R7).
- [ ] **CA3.** Com F já em A1, importar F em A2: nenhuma duplicata, 7 ativas, sem o aviso da R5; confirmar grava 7 em A2, soma 152471. Na prévia, trocar o cartão para A1 marca as 7 como duplicata (R1, R6).
- [ ] **CA4.** Fatura parcial: com só a página 1 de F já em A1 (4 compras, soma 24015), importar F inteira em A1: 4 duplicatas, incluindo os dois UBER, e 3 ativas, sem o aviso da R5; confirmar grava 3, soma 128456, e A1 fica com 7, soma 152471 (R1, R3).
- [ ] **CA5.** Repetidas: com um só "11/05/2026 UBER 22,10" lançado em A1, à mão, importar F em A1: o primeiro UBER é duplicata e o segundo fica ativo; confirmar grava 6, incluindo o segundo UBER, soma 150261 (R1, R3).
- [ ] **CA6.** Descrição: com "11/05/2026 Padária Beta 45,05" lançado à mão em A1, a PADARIA BETA de F é duplicata. Com 45,06 ou com data 12/05, não é (R1).
- [ ] **CA7.** Parcela: importar G1 em A1 grava 3 parcelas de 3334. Importar G2 em A1: a LOJA ZETA 02/03 é duplicata, mesmo com 3333, e MERCADO ALFA fica ativo; confirmar grava 1 lançamento de 8000 e A1 continua com 3 parcelas da LOJA ZETA. Uma "LOJA ZETA 02/03" com data 11/05 não é duplicata (R2).
- [ ] **CA8.** Isolamento: com F em A1, a conta B importa F em B1: nenhuma duplicata, 7 ativas, sem aviso; confirmar grava 7 em B1. A conta A continua com seus 7, e nenhuma conta vê os lançamentos da outra. Na API, B enviar o id de A1 responde 404, sem gravar (R9).
- [ ] **CA9.** Confirmação dupla: ler F em A1 sem nada gravado e confirmar a mesma prévia duas vezes, pelo site (duas abas) e pela API: a segunda grava 0 e informa duplicatas 7. A1 termina com 7 (R7).
- [ ] **CA10.** API: `POST /api/v1/import/pdf/parse` marca as mesmas duplicatas que o site. Na confirmação, uma linha duplicata enviada como ativa, mas sem o pedido de importar mesmo assim, não é gravada (R7).
- [ ] **CA11.** Excluir os 7 lançamentos de F em A1 e importar F de novo: 7 ativas, nenhuma duplicata (R10).
- [ ] **CA12.** Com F em A1, ler F de novo: confiança 100%. Marcar o PAGAMENTO RECEBIDO (500,00), confirmar e ler F de novo: o pagamento aparece como "Duplicata" (R4).
- [ ] **CA13.** `npm test`, `npx tsc --noEmit` e `npm run lint` sem falha; os testes da 052 continuam passando; nenhum `.pdf` no repositório (052, R11).

## Telas
- Artboard: Importar fatura não tem. Mesma aparência da 052.
- Estados: o aviso da R5 usa o aviso informativo do design system; "Duplicata" aparece na coluna de estado da prévia, como "Ignorada".
- Diferenças: o relatório ganha "duplicatas Z".

## Fora de escopo
Duplicata entre a fatura e a planilha com meio diferente; parcela gravada sem número k/N; mudar a regra da planilha (014); ano de compra sem ano (GAP-018); juntar ou corrigir lançamentos já duplicados.

## Perguntas abertas
Ver a mensagem que acompanha esta spec.

## Verificação
Preenchido pelo PM.
