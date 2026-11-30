# 055 · Mês da parcela k/N importada da fatura em PDF

Status: verified (PM, 2026-11-30, conferida pelo PM a partir do relatório do Claude Code com fatura real do Inter (outubro/2026)) · Ready: PM, 2026-11-30 · Criada: 2026-11-30 · Conferida: 2026-11-30 · Depende de: 006, 016, 052, 054 · Origem: GAP-022, D-16, D-17 · História: MO-302, MO-902, MO-903 (PRD 5.7, 5.13)

## Objetivo
A parcela 2/3 importada sozinha entra no mês da fatura em que é cobrada, com a data da compra original ou a do mês da fatura.

## Regras de negócio
"Mês da data" é a competência da 006 (D-04) para a data da linha e o fechamento do cartão. "k/N" é linha com k ≥ 2, compra ou estorno.

- **R1. Período da fatura.** Sai das referências: linhas válidas à vista ou 1/N, sem estornos e sem as que a leitura trouxe ignoradas (052, R6), mesmo se marcadas. Duplicata e compra desmarcada contam.
  - Com fechamento: o mês da data mais frequente; no empate, o mais recente.
  - Sem fechamento: da primeira à última data.
- **R2. No período ou depois: não muda.** Fica no mês da data. Com fechamento, compara-se o mês da data com o da fatura; sem fechamento, a data com a primeira do período.
- **R3. Anterior: avança** para o mês da data + (k−1), sem passar do mês da fatura (sem fechamento, do mês da última data).
- **R4. Sem referência.** Se há k/N válida marcada ou duplicata, a prévia pede o "Mês desta fatura". A k/N fora de próximas faturas vai para o mês escolhido.
  - Opções: do menor mês da data ao maior mês da data + k entre essas k/N.
  - Com k/N a gravar e sem mês, ou com mês inválido, nada é gravado: erro no campo; na API, 400.
  - Novo PDF ou troca de cartão limpa a escolha; editar data também, se ela sair das opções. Com referência, não há campo e o mês enviado não conta.
- **R5. Próximas faturas.** k/N sob esse título (052, R6), se a pessoa marcar: no período ou anterior, mês da data + (k−1), sem limite; depois do período, mês da data. Sem referência, o período é o mês escolhido.
- **R6. Duplicata.** A 054 continua valendo, pela data impressa. Além dela, a k/N é duplicata se o cartão já tem a mesma descrição e k/N, valor no limite (054, R4) e o mesmo mês calculado, mesmo com outra data. Vale também para a parcela que a 1/N deixa de gerar (054, R5). Sem o mês da R4, compara só pela data; escolher compara de novo. Data igual tem preferência; cada lançamento casa com uma linha só. O aviso de outro cartão (054, R9) segue só pela data.
- **R7. O que não muda.** A data gravada é a da linha. À vista e 1/N seguem a 006. Lançamento gravado não é movido.
- **R8. Servidor calcula**, na comparação e na confirmação, com a prévia inteira, já editada, e o mês da R4. De aplicativo antigo valem as marcas de ignorada enviadas.

## Critérios de aceite
PDFs fictícios do teste, com leitor e gravação reais; banco vazio salvo indicação. MERCADO é "MERCADO ALFA 150,90" (15090), à vista. ZETA é "LOJA ZETA". Cartão 20, 5 e sem: o fechamento. A 33,33 grava sempre 3333.

Os dois formatos (R1 a R3):

| | Linha | MERCADO em | Cartão 20 | 5 | Sem |
|---|---|---|---|---|---|
| **CA1** original | 10/05/2026 ZETA 02/03 33,33 | 10/06/2026 | 2026-06 | 2026-07 | 2026-06 |
| **CA2** do mês | 10/06/2026 ZETA 02/03 33,33 | 10/06/2026 | 2026-06 | 2026-07 | 2026-06 |
| **CA3** original | 10/05/2026 ZETA 03/03 33,33 | 10/07/2026 | 2026-07 | 2026-08 | 2026-07 |
| **CA4** do mês | 10/07/2026 ZETA 03/03 33,33 | 10/07/2026 | 2026-07 | 2026-08 | 2026-07 |

- [x] **CA5.** "10/05/2026 ZETA 01/03 33,34" e MERCADO em 10/05/2026: três de 3334, em 05, 06 e 07 (cartão 20), 06, 07 e 08 (5) e 05, 06 e 07 (sem). Sem MERCADO, igual (R7).

Nos seguintes, cartão 20, salvo indicação:
- [x] **CA6.** MERCADO em 10/06/2026: "19/05/2026 ZETA 02/03 33,33" e "20/05/2026 LOJA ETA 02/03 33,33" vão para 2026-06; a segunda já estava no período (R2, R3, D-04).
- [x] **CA7.** Sem fechamento, MERCADO em 22/04/2026 e em 20/05/2026: "18/04/2026 ZETA 02/03 33,33" vai para 2026-05; "25/04/2026 LOJA ETA 02/03 33,33", para 2026-04 (R1 a R3).
- [x] **CA8.** "10/11/2026 ZETA 04/12 25,00" e MERCADO em 10/02/2027: 2500 em 2027-02 (cartão 20), 2027-03 (5) e 2027-02 (sem). Sem fechamento, "31/01/2027 ZETA 02/03 33,33" e MERCADO em 28/02/2027: 2027-02 (R3).
- [x] **CA9.** MERCADO em 10/06, 11/06 e 21/06/2026: "10/06/2026 ZETA 02/03 33,33" fica em 2026-06. Só em 10/06 e 21/06 (empate): 2026-07 (R1).
- [x] **CA10.** MERCADO em 10/06/2026: "18/05/2026 ZETA 05/06 20,00": 2000 em 2026-06 (R3).
- [x] **CA11.** Só "10/05/2026 ZETA 02/03 33,33", cartão 20 e sem: campo vazio, com maio a julho. Confirmar mostra o erro e grava 0; a API sem mês ou com "2026-13" responde 400 e grava 0. Com junho, 3333 em 2026-06. Cartão 5: junho a agosto; com julho, 2026-07 (R4).
- [x] **CA26.** Só "10/06/2026 ZETA 02/03 33,33": junho a agosto; com junho, 2026-06 (R4).
- [x] **CA27.** Só as linhas "10/05/2026 ZETA 02/03 33,33" e "10/06/2026 LOJA ETA 03/04 20,00", mês junho: as duas em 2026-06, soma 5333 (R4).
- [x] **CA28.** Depois do CA5, só "10/06/2026 ZETA 02/03 33,33": sem mês não é duplicata; com junho é, e grava 0; com julho não é. Trocar o cartão limpa o mês. CA1 com mês "2026-12" na API: 2026-06; no site, sem o campo (R4, R6).
- [x] **CA12.** CA1 com "Vencimento 28/07/2026 Valor 558,30" acima: ZETA em 2026-06, com essa linha marcada ou não, e com MERCADO desmarcado (R1).
- [x] **CA13.** Antecipadas: "01/03 33,34", "02/03 33,33" e "03/03 33,33" de ZETA em 10/05/2026, marcadas: 3 em 2026-05, soma 10000 (R2; 054, CA19).
- [x] **CA14.** MERCADO em 10/05/2026 e, sob "PRÓXIMAS FATURAS", "10/05/2026 ZETA 02/03 33,33" marcada: 2026-06. Com 10/06/2026: 2026-06 (R5).
- [x] **CA15.** CA1 com -33,33, estorno como receita: receita de 3333 em 2026-06 (R3).
- [x] **CA16.** CA1 com a data da 02/03 editada na prévia para 10/06/2026: 2026-06, data 2026-06-10 (R8).

Duplicata (cartão 20):
- [x] **CA17.** CA1 importado duas vezes: na segunda, 2 duplicatas e grava 0; ZETA é uma só, 3333, data 2026-05-10, em 2026-06. O mesmo com o CA2, data 2026-06-10 (R6, R7).
- [x] **CA18.** Depois do CA5 (4 lançamentos, soma 25092), importar o CA1: 02/03 é duplicata; ficam 5, soma 40182 (R6).
- [x] **CA19.** Depois do CA5, importar o CA2: 02/03 também é duplicata; ficam 5, soma 40182. Com 33,31 não é (R6).
- [x] **CA20.** Depois do CA1, importar só "10/05/2026 ZETA 01/03 33,34": grava 1/3 em 05 e 3/3 em 07, de 3334; ZETA fica com 3, soma 10001. Depois do CA2, o mesmo (R6).
- [x] **CA21.** Depois do CA5, importar o CA2 com a linha ZETA duas vezes: uma é duplicata, a outra grava 3333 em 2026-06 (R6).
- [x] **CA22.** 02/03 já gravada em 2026-05 com data 2026-05-10: no CA1 é duplicata e não é movida (R6, R7).
- [x] **CA23.** Depois do CA5 na conta A, importar o CA2 em outro cartão de A ou no cartão da conta B: sem duplicata, grava 2. B usando o cartão de A: 404, nada gravado (R6).

Site e API:
- [x] **CA24.** API: CA1 grava o mesmo que o site. Navegador: CA11 no cartão 20; depois do CA1, Lançamentos de junho mostra ZETA, R$ 33,33, "Fatura 06/2026"; maio não (R8).
- [x] **CA25.** Testes da 006, 052 e 054 passam com os mesmos resultados (Substitui); `npm test`, `npx tsc --noEmit` e `npm run lint` sem falha; nenhum `.pdf` no repositório.

## Telas
- Artboard: Importar fatura não tem. Seletor do design system.
- Campo "Mês desta fatura *", acima de Estornos. Ajuda: "Esta fatura só tem parcelas. Confirme o mês para importar." Opções como "junho de 2026".
- Estados: vazio = "Escolha o mês"; erro = "Escolha o mês desta fatura.", no campo, com `role="alert"`; carregando e sucesso = os da 054.
- Diferenças: nenhuma.

## Substitui
- 054 (R1, R4) e D-16: a parcela também é reconhecida pelo mês (R6).
- 054 (CA12, CA13 e CA18): importar só k/N passa a informar o mês; mesmos resultados.

## Fora de escopo
Compra sem ano (056); gerar as parcelas depois da k/N (GAP-023); mover lançamentos; planilha; editar parcela (GAP-026, 057); Android nativo, que na fatura só de parcelas recebe o 400.

## Perguntas abertas
Nenhuma (D-17).

## Verificação
Verified (PM, 30/11/2026): conferida pelo PM a partir do relatório do Claude Code com fatura real do Inter (outubro/2026).
