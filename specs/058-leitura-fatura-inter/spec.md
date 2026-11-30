# 058 · Leitura da fatura do Inter em PDF

Status: ready · Ready: PM, 2026-11-30 · Criada: 2026-11-30 · Conferida: 2026-11-30 · Depende de: 016, 050, 052, 054, 055 · Origem: GAP-028 · História: MO-902, MO-903 (PRD 5.11 e 5.13)

## Objetivo
Quem importa a fatura do Inter vê o crédito como estorno, as parcelas com a descrição limpa e só linhas da fatura na prévia. Hoje o crédito é gravado como gasto.

## Causa levantada
- `src/domain/pdf-compras.ts`: o valor só conhece o sinal "-"; o "+" é cortado, e a linha vira compra.
- `src/domain/import-pdf.ts`: só "03 de 12" sai da descrição; "(Parcela )" fica. Limpá-la mudaria a comparação da 054 com o já gravado (R4).
- Cabeçalho com data vira "Sem descrição"; boleto com data, "Valor inválido".

## Regras de negócio
- **R1. Crédito com "+".** "+" antes do valor, antes ou depois de "R$", marca estorno, se vier separado por espaço do texto anterior: "MANUAL - + R$ 179,00" → estorno de 17900, descrição "MANUAL". O "+" colado na palavra é do nome: "DISNEY+ R$ 43,90" é compra de 4390, como hoje. Vale para qualquer banco, como o "-" (052, R3).
- **R2. Segue o estorno.** Aparece com sinal (050, R1) e obedece à escolha Estornos da 016. Linha que a 052 (R6) ignora, como pagamento, continua ignorada, também com "+".
- **R3. Descrição da parcela.** A marca sai inteira, com a palavra (parcela, parc.) e os parênteses: "LOJA ZETA (Parcela 03 de 12)" → "LOJA ZETA", 3/12. O mesmo com "(03/12)", "Parcela 03/12" e "parc. 03/12". Sem k/N válido (052), a descrição não muda.
- **R4. Duplicata com a sobra antiga.** Na comparação de parcelas (054 e 055), as sobras "(Parcela )", "Parcela" e "()" no fim da descrição não contam, nem na linha nem no lançamento gravado. O resto da comparação não muda.
- **R5. Cabeçalho.** Em fatura reconhecida como do Inter, a linha visual com texto antes da primeira data e sem descrição depois de nenhuma data não aparece na prévia. Com descrição ("Vencimento 10/06/2026 Valor 558,30"), continua ignorada (052, CA15).
- **R6. Boleto.** Em fatura reconhecida como do Inter, o boleto começa na linha com "Recibo do Pagador", "Ficha de Compensação" (sem diferenciar maiúsculas e acentos) ou a linha digitável (47 dígitos, com ou sem pontos e espaços) e vai até o fim da página. Nele, linha com nenhum ou mais de um valor não aparece; com um valor só, aparece ignorada.
- **R7. Confiança e vazio.** Linha que não aparece (R5, R6) não conta na confiança (052, R9). Se nada sobra, vale a mensagem da 052 (R10).
- **R8. Gravado não muda.** Nada existente é alterado ou apagado, nem o crédito já gravado como gasto.

## Fatura fictícia I
PDF no formato do Inter, gerado pelo teste (052, R11), com dados inventados.

| Página | Linha | Resultado |
|---|---|---|
| 1 | Banco Inter Fatura Vencimento 28/06/2026 R$ 249,28 | não aparece |
| 1 | Recibo do Pagador | não aparece |
| 1 | 21/06/2026 0001234 DM N 21/06/2026 | não aparece |
| 1 | 28/06/2026 BOLETO 249,28 249,28 | não aparece |
| 2 e 3 | o cabeçalho da página 1 | não aparece |
| 2 | 10 de jun. 2026 MERCADO ALFA - R$ 150,90 | compra 15090 |
| 2 | 11 de jun. 2026 MANUAL - + R$ 179,00 | estorno 17900 |
| 2 | 12 de abr. 2026 LOJA ZETA (Parcela 03 de 12) - R$ 33,33 | compra 3333, 3/12 |
| 2 | 13 de jun. 2026 LOJA ETA (Parcela 01 de 03) - R$ 20,00 | compra 2000, 1/3 |
| 3 | 14 de jun. 2026 PADARIA BETA - R$ 45,05 | compra 4505 |
| 3 | 15 de jun. 2026 PAGAMENTO ON LINE - + R$ 500,00 | ignorada, estorno 50000 |

6 linhas na prévia; as 4 compras somam 24928.

## Critérios de aceite
Leitor e gravação reais, banco vazio salvo indicação, cartão com fechamento 20.

Leitura:
- [ ] **CA1.** I: as 6 linhas da tabela, na ordem, com data, descrição e centavos; nenhuma "Sem descrição" nem "Valor inválido"; confiança 100% (R1 a R3, R5 a R7).
- [ ] **CA2.** I com data, descrição, "+", "R$" e valor em textos separados e fora de ordem: mesmo resultado (R1).
- [ ] **CA3.** "+ R$ 179,00", "+R$ 179,00", "R$ +179,00" e "+ 179,00", depois de "MANUAL ": estorno de 17900, "MANUAL". "DISNEY+ R$ 43,90" e "DISNEY+ - R$ 43,90": compra de 4390. "LOJA - R$ 20,00" continua compra e "LOJA R$ -20,00", estorno de 2000. Igual em fatura sem nome de banco (R1).
- [ ] **CA4.** Cada forma da R3 dá "LOJA ZETA" e 3/12. "LOJA (Parcela )" e "CURSO PARCELA UNICA", à vista, não mudam (R3).
- [ ] **CA5.** Em I, "28/06/2026 BOLETO 249,28" sob "Recibo do Pagador" aparece ignorada, com 24928, e não é gravada. Com "Ficha de Compensação" ou uma linha digitável inventada no lugar do título, sem essa linha: igual ao CA1 (R6).
- [ ] **CA6.** Em I, "16 de jun. 2026 LOJA 12345" na página 3 aparece como "Valor inválido", com confiança 83% (R6, R7).
- [ ] **CA7.** Só a página 1 de I: mensagem da 052 (R10) no site e na API (400), nada gravado (R7).
- [ ] **CA8.** Em fatura sem nome do Inter, "LOJA 10/05/2026 20,00" continua na prévia, ignorada, com 2000 (R5).

Gravação:
- [ ] **CA9.** I no cartão, Estornos em "Ignorar": MANUAL aparece "−R$ 179,00"; grava 6 lançamentos, soma 28928, todos em item de despesa; relatório 6 importados e 2 ignorados. MERCADO, ZETA e PADARIA em 2026-06; ETA, três de 2000, em 06, 07 e 08. Nenhuma descrição com "Parcela" (R2, R3).
- [ ] **CA10.** I com "Importar como receita": os 6 do CA9 e uma receita de 17900 em 2026-06; PAGAMENTO não é gravado. Marcar PAGAMENTO com "Ignorar" também não o grava (R2).

Duplicata (054):
- [ ] **CA11.** Depois do CA9, importar I de novo: 4 duplicatas, grava 0, ficam 6. Depois do CA10, com receita: 5 duplicatas, grava 0, ficam 7 (R2).
- [ ] **CA12.** Dadas no cartão "LOJA ZETA (Parcela )" 3/12 de 3333 e as três "LOJA ETA (Parcela )" de 2000, como o leitor antigo gravava: em I, ZETA e ETA são duplicatas; grava MERCADO e PADARIA, soma 19595, e as descrições antigas não mudam (R4, R8).
- [ ] **CA13.** No CA12, a fatura seguinte com "13 de jun. 2026 LOJA ETA (Parcela 02 de 03) - R$ 20,00" e MERCADO em 10 de jul.: a 02/03 é duplicata; com a data impressa 13 de jul., também. Com 20,03 (3 centavos, limite 2) não é (R4).
- [ ] **CA14.** "LOJA ETA (Parcela )" à vista, de 2000 em 13/06/2026, não torna duplicata "LOJA ETA" à vista, nem a 1/3 de I (R4).
- [ ] **CA15.** Dado "MANUAL" de 17900 em 11/06/2026, gravado como gasto no cartão: em I o estorno não é duplicata; com "Ignorar", o gasto antigo continua igual e nenhuma receita é criada (R2, R8).

Mês da parcela (055):
- [ ] **CA16.** Só ZETA e MANUAL: o estorno não é referência; a prévia pede o "Mês desta fatura", de abril a julho. Com junho, 3333 em 2026-06 (R2).
- [ ] **CA17.** I com "+" no valor de ZETA e "Importar como receita": receita de 3333, 3/12, em 2026-06 (R1, R2).

Site, API e outra conta:
- [ ] **CA18.** A API lê e grava I como no CA1 e no CA9. Importar I na conta B, depois de A: sem duplicata, grava 6; A não muda. B usando o cartão de A: 404, nada gravado.
- [ ] **CA19.** Navegador: CA9, CA10 e CA11. Testes da 006, 050, 052, 054 e 055 passam sem mudar resultado; `npm test`, `npx tsc --noEmit` e `npm run lint` sem falha; nenhum `.pdf` no repositório.

## Telas
- Artboard: Importar fatura não tem. Nada muda na aparência.
- Estados: os da 052, 054 e 055. Diferenças: nenhuma.

## Substitui
- 052 (R3): "+" também é sinal. 052 (R5, R6) e D-15: em fatura do Inter, cabeçalho sem descrição e linhas do boleto sem valor único deixam de aparecer.

## Fora de escopo
"+" depois do valor; item do estorno (GAP-014); compra sem ano (056); corrigir o já gravado; outros bancos, salvo R1 e R3; Android nativo.

## Perguntas abertas
Nenhuma. O PM aceitou as 5 recomendações em 30/11/2026 (D-19). A origem do "Manual" não é conhecida: vale o estorno. As palavras do boleto são as da R6, a conferir com a fatura real.

## Verificação
Antes do `verified`, o PM importa a fatura real do Inter no site local, sem copiar o arquivo para o projeto.
