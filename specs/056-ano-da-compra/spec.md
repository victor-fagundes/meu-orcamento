# 056 · Ano da compra sem ano na fatura em PDF

Status: verified (PM, 2026-12-01) · Ready (por ordem do PM), criada e conferida: 2026-11-30 · Depende de: 006, 052, 054, 055, 058 · Origem: GAP-018, D-15, D-20 · História: MO-902, MO-903 (PRD 5.13)

## Objetivo
Quem importa fatura só com dia e mês vê cada compra no ano certo, também na virada.

## Causa levantada
`src/domain/pdf-compras.ts` põe o ano do relógio em data sem ano: em janeiro de 2027, "28/12" vira dezembro de 2027. A do Inter traz o ano.

## Regras de negócio
Valem para toda linha sem ano, até ignorada.

- **R1. Limite.** É a última data possível de uma compra, o vencimento impresso: a primeira data com ano (formatos da 052, R4) depois da palavra "vencimento", na mesma linha visual, sem diferenciar maiúsculas e acentos. Vale a primeira fora do boleto (058, R6).
- **R2. Ano.** É o da data mais recente, com aquele dia e mês, que não passa do limite. Com vencimento 28/01/2027: "28/12" é 2026, "10/01" é 2027.
- **R3. Parcela k/N, k ≥ 2.** A data impressa é tratada como a da compra original:
  - k ≥ 13: depois da R2, volta tantos anos quanto a parte inteira de (k−1) ÷ 12;
  - k múltiplo de 12: a R2 usa o vencimento menos 15 dias ou, na R8, a véspera do fechamento no mês escolhido (sem fechamento, o limite da R8).
- **R4. Próximas faturas.** Sob esse título (052, R6), se a data achada fica mais de k meses antes do mês do limite, vale o ano seguinte (à vista, k = 1).
- **R5. Ano impresso vale.** Data com ano não muda, nem a que a pessoa edita na prévia.
- **R6. Data impossível.** O ano vem antes da conferência do dia: "31/02" e "29/02" em ano sem esse dia são "Data inválida" (052, R5).
- **R7. O que não muda.** A 054 e a 055 recebem a data já com o ano. Lançamento gravado não é alterado.
- **R8. Sem vencimento com ano**, o limite é o último dia do "Mês desta fatura" (055), que a prévia pede se há linha sem ano válida, não ignorada (estorno só com "Importar como receita").
  - Opções: dos 12 meses antes do mês da importação até o mês seguinte a ele. Nenhuma vem escolhida.
  - Até a escolha, a linha sem ano não é duplicata e conta na confiança como válida. Escolher dá o ano e compara.
  - Com linha sem ano a gravar e sem mês, ou com mês malformado, nada é gravado: erro no campo; na API, 400. Novo PDF ou troca de cartão limpa a escolha.
  - O mês da k/N segue a 055, com as datas já com ano; sem referência, é o mês escolhido. O servidor refaz a conta na comparação e na confirmação.

## Fatura fictícia J
Formato do Inter, sem ano nas compras (052, R11).

| Página | Linha | Resultado |
|---|---|---|
| 1 e 2 | Banco Inter Fatura Vencimento 28/01/2027 R$ 249,28 | 2027-01-28, ignorada, 24928 |
| 1 | 28 de dez. MERCADO ALFA - R$ 150,90 | 2026-12-28, 15090 |
| 1 | 30 de dez. MANUAL - + R$ 179,00 | 2026-12-30, estorno 17900 |
| 1 | 12 de out. LOJA ZETA (Parcela 04 de 12) - R$ 33,33 | 2026-10-12, 3333, 4/12 |
| 2 | 29 de dez. LOJA ETA (Parcela 01 de 03) - R$ 20,00 | 2026-12-29, 2000, 1/3 |
| 2 | 10 de jan. PADARIA BETA - R$ 45,05 | 2027-01-10, 4505 |
| 2 | 05 de jan. PAGAMENTO ON LINE - + R$ 500,00 | 2027-01-05, ignorada, estorno 50000 |

8 linhas, 3 ignoradas; as 4 compras somam 24928.

## Critérios de aceite
Leitor e gravação reais, banco vazio, relógio em 30/01/2027, cartão com fechamento 20 e Estornos em "Ignorar", salvo indicação. Linhas novas entram na página 2 de J, com "- R$ 20,00".

Leitura:
- [x] **CA1.** Janeiro com dezembro: J dá as 8 linhas da tabela, com confiança 100%. Igual com relógio em 31/12/2026 e 15/03/2028, e com datas como "28/12" (R1, R2).
- [x] **CA2.** Só dezembro: "Vencimento 28/12/2026", MERCADO em 01 de dez. e PADARIA em 10 de dez.: 2026-12-01 e 2026-12-10, gravadas em 2026-12, soma 19595. Com "Vencimento 05/01/2027" e cartão 28: igual (R2).
- [x] **CA3.** Com "28 de dez. 2025" na linha de MERCADO, o ano é 2025 e as outras não mudam. Editar a data de PADARIA para 10/01/2026 grava 2026-01-10 (R5).
- [x] **CA4.** J sem o cabeçalho, ou com "Vencimento 28/01" nele: 6 linhas com dia e mês, sem ano, e confiança 100%; o campo tem de janeiro de 2026 a fevereiro de 2027, sem escolha. Confirmar mostra o erro e grava 0; a API sem mês ou com "2026-13" responde 400 e grava 0. Com janeiro de 2027: as datas e os lançamentos do CA1 e do CA9. Com as 4 compras e MANUAL com ano impresso, não há campo (R8).
- [x] **CA5.** J com boleto antes da página 1, com "Recibo do Pagador" e "Vencimento 28/01/2028": datas da tabela (R1).
- [x] **CA6.** "31 de fev." e "29 de fev." em J: "Data inválida". Com "Vencimento 28/03/2028", "29 de fev." é 2028-02-29 (R6).
- [x] **CA7.** Em J, "10 de jan. LOJA TETA (Parcela 13 de 24)": 2026-01-10. "10 de dez. LOJA IOTA (Parcela 14 de 24)": 2025-12-10. "22 de jan. LOJA KAPA (Parcela 12 de 12)": 2026-01-22. As três são gravadas em 2027-01. Sem cabeçalho, janeiro de 2027: igual (R3, R8).
- [x] **CA8.** Em J, sob "PRÓXIMAS FATURAS", ignoradas: "10 de fev. LOJA LAMBDA (Parcela 03 de 03)" é 2027-02-10; "10 de dez. LOJA MI (Parcela 03 de 03)" é 2026-12-10. Marcadas, as duas são gravadas em 2027-02 (R4; 055, R5).

Gravação e parcelas:
- [x] **CA9.** J grava 6 lançamentos, soma 28928. MERCADO, ZETA e PADARIA em 2027-01; ETA, três de 2000 com data 2026-12-29, em 2027-01, 02 e 03 (R2, R7).
- [x] **CA10.** Sem fechamento: MERCADO em 2026-12; ETA em 2026-12, 2027-01 e 02; ZETA e PADARIA em 2027-01 (055, R3).
- [x] **CA11.** 1/N de dezembro: "Vencimento 28/12/2026" e "13 de dez. LOJA ETA (Parcela 01 de 03) - R$ 20,00" grava três de 2000, data 2026-12-13, em 2026-12, 2027-01 e 02 (R2).
- [x] **CA12.** Só ZETA e MANUAL de J: a prévia pede o "Mês desta fatura", de outubro de 2026 a fevereiro de 2027. Com janeiro, 3333 em 2027-01. Sem cabeçalho, janeiro de 2027: igual (055, R4; R8).

Duplicata:
- [x] **CA13.** Dados "Mercado Alfa" de 15090 em 2026-12-28 e "Loja Eta" 1/3, 2/3 e 3/3 de 2000 em 2026-12-29: em J, os dois são duplicatas; grava ZETA e PADARIA, soma 7838; ficam 6, soma 28928 (054, R1).
- [x] **CA14.** J importada duas vezes, a segunda com relógio em 15/03/2028: 4 duplicatas, grava 0, ficam 6. Igual se a primeira foi J com o ano impresso. Segunda sem cabeçalho e relógio em 30/01/2027: sem mês, 0 duplicatas; com janeiro de 2027, 4 e grava 0; trocar o cartão limpa o mês (R2, R5, R8).
- [x] **CA15.** Depois do CA11, "Vencimento 28/01/2027", PADARIA de J e "13 de dez. LOJA ETA (Parcela 02 de 03) - R$ 20,00": ETA é duplicata; ficam 4, soma 10505. Com "13 de jan.": igual. Com R$ 20,03, não é duplicata (055, R6; 054, R4).
- [x] **CA16.** Com Estornos em "Importar como receita", J grava também a receita de 17900, data 2026-12-30, em 2027-01; de novo, 5 duplicatas e grava 0 (054, R2).
- [x] **CA17.** Dado "Mercado Alfa" de 15090 em 2027-12-28 (ano errado): em J, MERCADO não é duplicata, e o antigo não muda (R7).

Outra conta, API e site:
- [x] **CA18.** J na conta B depois da conta A: sem duplicata, grava 6; A não muda. B no cartão de A: 404, nada gravado.
- [x] **CA19.** A API lê e grava J como no CA1 e no CA9. Navegador: CA9, J de novo com 4 duplicatas e o campo e o erro do CA4; Lançamentos de janeiro de 2027 mostra MERCADO ALFA, "Fatura 01/2027".
- [x] **CA20.** Testes da 006, 052, 054, 055 e 058 passam sem mudar resultado, salvo o CA8 da 052; `npm test`, `npx tsc --noEmit` e `npm run lint` sem falha; nenhum `.pdf` no repositório.

## Telas
- Artboard: Importar fatura não tem. Campo, textos e estados (vazio, erro, carregando, sucesso) da 055.
- Ajuda: "As datas desta fatura não têm ano. Confirme o mês para importar." Até a escolha, a coluna Data mostra "28/12" e o Status, "Falta o mês".
- Diferenças (aprovadas pelo PM no plano, 2026-12-01): "Falta o mês" só na linha que seria gravada (ignorada e estorno com "Ignorar" mantêm o Status); até a escolha, a data é texto, sem edição; Confirmar não trava por confiança baixa quando só falta o mês.

## Substitui
- 052 (R4 e CA8): sem ano, vale o ano das R1 a R4 e R8, e não o atual.

## Fora de escopo
Vencimento em linha separada da palavra (a prévia pede o mês); Android nativo, que sem o mês recebe o 400. Se o banco mostra na k/N a data do mês, k ≥ 12 pode sair com ano anterior (e k múltiplo de 12, mês anterior): corrige-se pela data.

## Perguntas abertas
Nenhuma (D-20).

## Verificação
Implementação, 2026-12-01: 785 de 785 testes de código; tipos e lint limpos; os 12 testes de navegador da 055, 056 e 058 passam; a rodada completa é a do PR. Telas conferidas em 1280 e 390 px, claro e escuro.
Aprovado pelo PM no plano: no navegador (CA19), as 14 opções saem do mês atual, e o relógio de 30/01/2027 fica nos testes de código; além do CA8 da 052, o teste de duas compras na mesma linha (052, R2) confere dia e mês no lugar do ano do relógio.
Não verificado: fatura real sem ano; aplicativo Android. Em 390 px, Valor e Status da prévia aparecem cortados (já era assim, 052).
Verified (PM, 2026-12-01), depois de aprovar as capturas em 1280 e 390 px; PR 20 juntado na mesma data. Rodada do GitHub: passou, salvo uma queda de conexão na limpeza de um teste da 054, aceita pelo PM (GAP-029).
