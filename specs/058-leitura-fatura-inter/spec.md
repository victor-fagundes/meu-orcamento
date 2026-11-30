# 058 · Leitura da fatura do Inter em PDF

Status: verified (PM, 2026-11-30) · Ready: PM, 2026-11-30 · Criada, conferida e ajustada pelo PM (aprovação do plano): 2026-11-30 · Depende de: 016, 050, 052, 054, 055 · Origem: GAP-028 · História: MO-902, MO-903 (PRD 5.11 e 5.13)

## Objetivo
Quem importa a fatura do Inter vê o crédito como estorno, as parcelas com a descrição limpa e o boleto ignorado na prévia. Hoje o crédito é gravado como gasto.

## Causa levantada
- `src/domain/pdf-compras.ts`: o valor só conhece o sinal "-"; o "+" é cortado, e a linha vira compra.
- `src/domain/import-pdf.ts`: só "03 de 12" sai da descrição; "(Parcela )" fica. Limpá-la mudaria a comparação da 054 com o já gravado (R4).
- Linha do boleto com data vira "Valor inválido" e baixa a confiança.

## Regras de negócio
- **R1. Crédito com "+".** "+ R$" ou "+R$" antes do valor marca estorno, se o "+" vier separado por espaço do texto anterior: "MANUAL - + R$ 179,00" → estorno de 17900, descrição "MANUAL". Sem "R$" logo depois ("DISNEY + 43,90", "R$ +43,90") ou colado na palavra ("DISNEY+ R$ 43,90"), é compra de 4390, como hoje. Vale para qualquer banco.
- **R2. Segue o estorno.** Aparece com sinal (050, R1) e obedece à escolha Estornos da 016. Linha que a 052 (R6) ignora, como pagamento, continua ignorada, também com "+".
- **R3. Descrição da parcela.** A marca sai inteira, com a palavra (parcela, parc.) e os parênteses: "LOJA ZETA (Parcela 03 de 12)" → "LOJA ZETA", 3/12. O mesmo com "(03/12)", "Parcela 03/12" e "parc. 03/12". Sem k/N válido (052), a descrição não muda.
- **R4. Duplicata com a sobra antiga.** Na comparação de parcelas (054 e 055), as sobras "(Parcela )", "Parcela" e "()" no fim da descrição não contam, nem na linha nem no lançamento gravado. O resto da comparação não muda.
- **R5. Linha com data não some.** Toda linha que a 052 traz continua na prévia; no máximo, ignorada. Linha sem data (título, linha digitável) não aparece.
- **R6. Boleto.** Em fatura reconhecida como do Inter, o boleto começa na linha com "Recibo do Pagador", "Ficha de Compensação" (sem diferenciar maiúsculas e acentos) ou a linha digitável (47 dígitos, com ou sem pontos e espaços) e vai até o fim da página. Nele, toda linha com data vem ignorada, com qualquer número de valores.
- **R7. Confiança e vazio.** Linha do boleto não conta na confiança (052, R9). Só com linhas sem data, vale a mensagem da 052 (R10).
- **R8. Gravado não muda.** Nada existente é alterado ou apagado, nem o crédito já gravado como gasto.

## Fatura fictícia I
PDF no formato do Inter, gerado pelo teste (052, R11), com dados inventados.

| Página | Linha | Resultado |
|---|---|---|
| 1 | Banco Inter Fatura Vencimento 28/06/2026 R$ 249,28 | ignorada, 24928 |
| 1 | Recibo do Pagador | não aparece |
| 1 | 21/06/2026 0001234 DM N 21/06/2026 | ignorada, sem valor |
| 1 | 28/06/2026 BOLETO 249,28 249,28 | ignorada, sem valor |
| 2 e 3 | o cabeçalho da página 1 | ignorada, 24928 |
| 2 | 10 de jun. 2026 MERCADO ALFA - R$ 150,90 | compra 15090 |
| 2 | 11 de jun. 2026 MANUAL - + R$ 179,00 | estorno 17900 |
| 2 | 12 de abr. 2026 LOJA ZETA (Parcela 03 de 12) - R$ 33,33 | compra 3333, 3/12 |
| 2 | 13 de jun. 2026 LOJA ETA (Parcela 01 de 03) - R$ 20,00 | compra 2000, 1/3 |
| 3 | 14 de jun. 2026 PADARIA BETA - R$ 45,05 | compra 4505 |
| 3 | 15 de jun. 2026 PAGAMENTO ON LINE - + R$ 500,00 | ignorada, estorno 50000 |

11 linhas na prévia, 6 ignoradas; as 4 compras somam 24928.

## Critérios de aceite
Leitor e gravação reais, banco vazio salvo indicação, cartão com fechamento 20.

Leitura:
- [x] **CA1.** I: as 11 linhas da tabela, na ordem, com data, descrição e centavos; título sem linha; só 4 compras e 1 estorno fora das ignoradas; confiança 100% (R1 a R3, R5 a R7).
- [x] **CA2.** I com data, descrição, "+", "R$" e valor em textos separados e fora de ordem: mesmo resultado (R1).
- [x] **CA3.** "+ R$ 179,00" e "+R$ 179,00", depois de "MANUAL ": estorno de 17900, "MANUAL". "DISNEY + 43,90", "DISNEY R$ +43,90", "DISNEY+ R$ 43,90" e "DISNEY+ - R$ 43,90": compra de 4390, "DISNEY". "LOJA - R$ 20,00" continua compra e "LOJA R$ -20,00", estorno de 2000. Igual em fatura sem nome de banco (R1).
- [x] **CA4.** Cada forma da R3 dá "LOJA ZETA" e 3/12. "LOJA (Parcela )" e "CURSO PARCELA UNICA", à vista, não mudam (R3).
- [x] **CA5.** Em I, sob "Recibo do Pagador", "28/06/2026 BOLETO 249,28" e "16/06/2026 LOJA 12345" aparecem ignoradas, com 24928 e sem valor, e não são gravadas. Marcar e corrigir a LOJA para "55,30" grava 5530. Com "Ficha de Compensação" ou uma linha digitável inventada no lugar do título, sem essas linhas: igual ao CA1 (R5, R6).
- [x] **CA6.** Em I, "16 de jun. 2026 LOJA 12345" na página 3 aparece como "Valor inválido", com confiança 83% (R6, R7).
- [x] **CA7.** Só a página 1 de I: 3 linhas ignoradas e confiança 0%; confirmar grava 0. Só título, linha digitável e rodapé, sem data: mensagem da 052 (R10) no site e na API (400) (R5, R7).
- [x] **CA8.** Sem nome do Inter, "Recibo do Pagador" não ignora a compra "10/05/2026 LOJA 20,00", abaixo dele: fica ativa, com 2000 (R6).

Gravação:
- [x] **CA9.** I no cartão, Estornos em "Ignorar": MANUAL aparece "−R$ 179,00"; grava 6 lançamentos, soma 28928, todos em item de despesa; relatório 6 importados e 7 ignorados. MERCADO, ZETA e PADARIA em 2026-06; ETA, três de 2000, em 06, 07 e 08. Nenhuma descrição com "Parcela" (R2, R3).
- [x] **CA10.** I com "Importar como receita": os 6 do CA9 e uma receita de 17900 em 2026-06; PAGAMENTO não é gravado. Marcar PAGAMENTO com "Ignorar" também não o grava (R2).

Duplicata (054):
- [x] **CA11.** Depois do CA9, importar I de novo: 4 duplicatas, grava 0, ficam 6. Depois do CA10, com receita: 5 duplicatas, grava 0, ficam 7 (R2).
- [x] **CA12.** Dadas no cartão "LOJA ZETA (Parcela )" 3/12 de 3333 e as três "LOJA ETA (Parcela )" de 2000, como o leitor antigo gravava: em I, ZETA e ETA são duplicatas; grava MERCADO e PADARIA, soma 19595, e as descrições antigas não mudam (R4, R8).
- [x] **CA13.** No CA12, a fatura seguinte com "13 de jun. 2026 LOJA ETA (Parcela 02 de 03) - R$ 20,00" e MERCADO em 10 de jul.: a 02/03 é duplicata; com a data impressa 13 de jul., também. Com 20,03 (3 centavos, limite 2) não é (R4).
- [x] **CA14.** "LOJA ETA (Parcela )" à vista, de 2000 em 13/06/2026, não torna duplicata "LOJA ETA" à vista, nem a 1/3 de I (R4).
- [x] **CA15.** Dado "MANUAL" de 17900 em 11/06/2026, gravado como gasto no cartão: em I o estorno não é duplicata; com "Ignorar", o gasto antigo continua igual e nenhuma receita é criada (R2, R8).

Mês da parcela (055):
- [x] **CA16.** Só ZETA e MANUAL: o estorno não é referência; a prévia pede o "Mês desta fatura", de abril a julho. Com junho, 3333 em 2026-06 (R2).
- [x] **CA17.** I com "+" no valor de ZETA e "Importar como receita": receita de 3333, 3/12, em 2026-06 (R1, R2).

Site, API e outra conta:
- [x] **CA18.** A API lê e grava I como no CA1 e no CA9. Importar I na conta B, depois de A: sem duplicata, grava 6; A não muda. B usando o cartão de A: 404, nada gravado.
- [x] **CA19.** Navegador: CA9, CA10 e CA11. Testes da 006, 050, 052, 054 e 055 passam sem mudar resultado; `npm test`, `npx tsc --noEmit` e `npm run lint` sem falha; nenhum `.pdf` no repositório.

## Telas
- Artboard: Importar fatura não tem. Nada muda na aparência.
- Estados: os da 052, 054 e 055. Diferenças: nenhuma.

## Substitui
- 052 (R3): "+ R$" também é sinal. 052 (R5, R6) e D-15: em fatura do Inter, linha do boleto vem ignorada.

## Fora de escopo
"+" depois do valor; item do estorno (GAP-014); compra sem ano (056); corrigir o já gravado; outros bancos, salvo R1 e R3; Android nativo.

## Perguntas abertas
Nenhuma. O PM aceitou as 5 recomendações em 30/11/2026 (D-19). A origem do "Manual" não é conhecida: vale o estorno. As palavras do boleto são as da R6, a conferir com a fatura real. "+ R$" e linha com data que não some: PM, na aprovação do plano.

## Verificação
Verified (PM, 30/11/2026): conferida pelo PM a partir do relatório do Claude Code com fatura real do Inter (outubro/2026).
