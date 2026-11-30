# 052 · Leitura completa da fatura em PDF

Status: verified (PM, 2026-11-30, conferida pelo PM a partir do relatório do Claude Code com fatura real do Inter (outubro/2026)) · Ready: PM, 2026-11-30 · Criada: 2026-11-30 · Conferida: 2026-11-30 · Depende de: 016, 050 · Origem: GAP-017 · História: MO-901, MO-902 (PRD 5.13)

## Objetivo
Ao importar a fatura em PDF, a pessoa vê na prévia todas as compras, com a data e o valor certos. Hoje vem uma por página, com a data de uma compra e o valor de outra, e a tela mostra confiança de 100%.

## Causa levantada
1. `src/lib/parse-pdf.ts` junta todos os textos da página com espaço; só há quebra de linha entre páginas. Causa principal.
2. `src/domain/import-pdf.ts` procura no máximo uma compra por linha e aceita a última sequência de números como valor, mesmo sem centavos ("12345").
3. Outros defeitos do mesmo arquivo, que apareceriam com as linhas separadas:
   - o filtro de totais e pagamentos é desligado quando a linha tem data;
   - valor com sinal antes ("-20,00") e data "12 MAI" não são reconhecidos, e a linha some;
   - "R$" fica dentro da descrição.
4. Cortes silenciosos: acima de 300 linhas são descartadas; a tela mostra 100, mas a confirmação grava todas.
5. O teste atual usa texto já quebrado em linhas e só exige duas válidas.

## Regras de negócio
- **R1. Linha visual.** Textos na mesma altura da página formam uma linha, da esquerda para a direita, seja qual for a ordem em que o PDF os guarda. Linhas não se juntam entre páginas.
- **R2. Compra.** Começa em uma data e termina no valor. Depois do valor, uma nova data na mesma linha visual começa outra compra (fatura em duas colunas). "03/12" na descrição é parcela, não data.
- **R3. Valor.** Precisa de duas casas decimais com vírgula; milhar com ponto, "R$" e sinal são opcionais. "1.234,56" → 123456. Sinal antes ou depois marca estorno ("-20,00" e "20,00-" → estorno de 2000). "R$" e o sinal não entram na descrição.
- **R4. Data.** Aceita 10/05/2026, 10/05/26, 10-05-2026, 10/05, "10 MAI" e "10 de mai. 2026". Sem ano, continua o ano atual.
- **R5. Nada some sem aviso.** Trecho que começa com data, mas sem valor legível ou com mais de um valor, aparece na prévia como "Valor inválido", fora da importação até a pessoa corrigir (050, R1). Data impossível (31/02) aparece como "Data inválida".
- **R6. Não é compra.** Linha sem data não aparece. Nos casos abaixo, a linha com data e valor aparece já ignorada, e a pessoa pode marcá-la:
  - a descrição começa pela palavra inteira total, subtotal, saldo, pagamento, juros, IOF ou encargos; no meio da descrição não ignora ("MERCADO TOTAL" é compra);
  - há texto antes da data na linha visual ("Vencimento 10/06/2026 Valor 558,30"), salvo se a data vem depois do valor de outra compra (R2);
  - está abaixo de um título com "próximas faturas" ou "lançamentos futuros" (sem diferenciar maiúsculas e acentos), até o fim daquela coluna, na mesma página.
- **R7. Compras iguais.** Duas linhas iguais na fatura são duas compras. O leitor não remove repetidas e não lê a mesma linha duas vezes.
- **R8. Sem corte.** A prévia traz e mostra todas as linhas, na ordem da fatura (página, coluna da esquerda, coluna da direita). A confirmação só grava o que a prévia mostra.
- **R9. Confiança.** Linhas válidas ÷ (válidas + inválidas), arredondada ao inteiro. As ignoradas pela R6 não contam. O aviso abaixo de 70% não muda.
- **R10. Sem compras.** PDF com texto e nenhuma linha de R2, R5 ou R6 mostra "Nenhuma compra encontrada neste PDF. Confira o arquivo ou lance manualmente." e não abre a prévia.
- **R11. Exemplos.** Só PDFs fictícios, gerados pelo próprio teste (`e2e/apoio/pdf.ts` é o ponto de partida). Nenhum PDF, texto ou valor de fatura real entra no repositório ou nos logs.

## Fatura fictícia F
| Página | Linha | Centavos |
|---|---|---|
| 1 | 10/05/2026 MERCADO ALFA 150,90 | 15090 |
| 1 | 11/05/2026 PADARIA BETA 45,05 | 4505 |
| 1 | 11/05/2026 UBER 22,10 | 2210 |
| 1 | 11/05/2026 UBER 22,10 | 2210 |
| 2 | 12/05/2026 LIVRARIA GAMA 30,01 | 3001 |
| 2 | 13/05/2026 FARMACIA DELTA 1.234,56 | 123456 |
| 2 | 14/05/2026 CINEMA EPSILON 19,99 | 1999 |
| 2 | 14/05/2026 PAGAMENTO RECEBIDO 500,00 | ignorada |
| 2 | Total da fatura 1.524,71 | não aparece |

As 7 compras somam 152471. Cabeçalho e rodapé sem data se repetem nas duas páginas.

## Critérios de aceite
CA1 a CA7 e CA10 partem do arquivo PDF e passam pelo leitor real; não valem com texto já quebrado em linhas.
- [x] **CA1.** Só a página 1 de F: exatamente 4 linhas, com data, descrição e centavos da tabela, soma 24015 (R1, R2).
- [x] **CA2.** F inteira: 7 compras na ordem da tabela, soma 152471, os dois UBER presentes, PAGAMENTO ignorado e nenhuma linha de total; confiança 100% (R1, R6, R7, R9).
- [x] **CA3.** As 7 compras de F, uma por página: as mesmas 7 compras (R1).
- [x] **CA4.** F com data, descrição e valor em textos separados, guardados fora de ordem: mesmo resultado do CA2 (R1).
- [x] **CA5.** Página com as 4 compras da página 1 à esquerda e as 3 da página 2 à direita, nas mesmas alturas: 7 compras, esquerda antes da direita, soma 152471 (R2, R8).
- [x] **CA6.** Dado "11/05/2026 LOJA 03/12 45,00" seguida de "12/05/2026 LOJA R$ -20,00", então há 2 linhas: parcela 3/12 de 4500 e estorno de 2000, ambas com descrição "LOJA" (R2, R3).
- [x] **CA7.** 120 compras em 4 páginas de 30, valores de 1 a 120 centavos: a prévia tem 120 linhas, soma 7260, e a tela mostra a linha 120. Com 301 linhas, a prévia traz 301 (R8).
- [x] **CA8.** Cada formato da R4 dá o dia e o mês certos; o ano é o escrito ou, sem ano, o atual (relógio fixo no teste). "31/02/2026" dá "Data inválida" (R4, R5).
- [x] **CA9.** "10/05/2026 LOJA 12345" e "10/05/2026 LOJA 10,00 55,30" aparecem como "Valor inválido". Com 2 válidas e 1 inválida, a confiança é 67% e o aviso aparece. Corrigir para "55,30" inclui a linha com 5530 (R3, R5, R9).
- [x] **CA10.** PDF com texto e sem compras mostra a mensagem da R10, pelo site e pela API (400), e nada é gravado. PDF sem texto mantém a mensagem da 016 (R10).
- [x] **CA11.** "10/05/2026 MERCADO TOTAL 10,00" é compra. "IOF 3,20" com data vem ignorada; marcada, entra com 320 (R6).
- [x] **CA12.** Navegador: importar F, conferir 7 linhas ativas e confirmar. O relatório diz 7 importados e 1 ignorado; o banco tem 7 lançamentos no cartão escolhido, soma 152471, com a competência da 006. A conta B não vê nenhum deles (R7, R8).
- [x] **CA13.** `POST /api/v1/import/pdf/parse` com F devolve as mesmas linhas que o site (R1, R8).
- [x] **CA14.** O repositório não tem arquivo `.pdf`; `npm test`, `npx tsc --noEmit` e `npm run lint` sem falha. Os testes de valor da 050 continuam passando (R11).
- [x] **CA15.** "Vencimento 10/06/2026 Valor 558,30" acima das 4 compras da página 1 de F: 5 linhas, a do vencimento ignorada, com 55830, e as 4 compras ativas, soma 24015. Confirmar sem marcá-la grava só 24015. No CA5, todas as compras da direita continuam ativas (R6).
- [x] **CA16.** Página 1 com MERCADO ALFA e PADARIA BETA, o título "Compras parceladas - PRÓXIMAS FATURAS" e, abaixo, os dois UBER; página 2 com LIVRARIA GAMA: 5 linhas, os dois UBER ignorados e 3 ativas, soma 22596. Com "Lançamentos futuros", igual. Em duas colunas, o título na esquerda não ignora a direita (R6).

## Telas
- Artboard: Importar fatura não tem. Nada muda na aparência.
- Estados: vazio = R10; erro = mensagens da 016 e R10; carregando e sucesso sem mudança.
- Diferenças: a tabela da prévia deixa de parar na linha 100.

## Substitui
- 016, AC-902.1: linha de pagamento, juros ou IOF com data passa a aparecer ignorada, em vez de não aparecer. Continua sem virar lançamento, salvo se a pessoa marcar.

## Fora de escopo
Leitura de imagem (Q-07); item do estorno (GAP-014); compra com descrição em duas linhas; ano de compra sem ano (GAP-018); duplicata entre importações e parcelas 2/N já lançadas (GAP-019); corrigir lançamentos já importados errados.

## Perguntas abertas
Nenhuma. O PM aceitou as 7 recomendações em 30/11/2026 (D-15) e as 2 da conferência, na mesma data.

## Verificação
Antes do `verified`, o PM testa no site local com faturas reais de ao menos 2 bancos, sem copiar os arquivos para o projeto.
Implementação, 30/11/2026: 285 de 285 testes de código; tipos e lint limpos; 54 testes de navegador passam e 1 está pulado (spec 053). A gravação é tudo ou nada (garantia do PM, T7a).
Escolhas do plano: hífen solto antes do valor ("LOJA - R$ 20,00") é separador, não estorno; PDF com compra lida nunca é tratado como imagem; cartão de outra conta responde 404 na API.
Não verificado: tempo de 301 linhas no Neon; aplicativo Android. Em 390 px, o campo Valor da prévia aparece cortado (já era assim).
Verified (PM, 30/11/2026): conferida pelo PM a partir do relatório do Claude Code com fatura real do Inter (outubro/2026). O crédito com "+" foi corrigido pela 058.
