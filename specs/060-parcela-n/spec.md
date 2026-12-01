# 060 · Compra parcelada em andamento (começa na parcela N)

Status: implemented (2026-11-30) · Ready: PM, 2026-11-30 · Criada: 2026-11-30 · Conferida: 2026-11-30 · Depende de: 006, 007, 045, 054, 055, 057 · Origem: GAP-023, D-22 · História: MO-303 (PRD 5.5, 5.7, 5.8)

## Objetivo
A pessoa lança à mão uma compra no cartão que já vinha sendo paga (ex.: parcela 4 de 10), sem criar as parcelas que já passaram.

## Regras de negócio
"N" é o total de parcelas da compra e "k", a parcela em que o lançamento começa.

- **R1. Começa na parcela k.** Compra nova no cartão, parcelada, aceita k inteiro de 1 a N. Gravam-se as parcelas de k a N, com o número e o total da compra original (4/10 a 10/10). As anteriores a k não são criadas. k = 1 é o registro de hoje, salvo a R10.
- **R2. Valor.** O valor informado é o total da compra, incluídas as parcelas anteriores. Ele é dividido pelas N parcelas (PRD 5.8), e cada parcela gravada recebe o valor da sua posição. O resto continua nas primeiras da compra, não nas primeiras gravadas.
- **R3. Mês.** A data informada é a da compra original e é gravada em todas as parcelas. A parcela k vai para o mês da fatura da compra (006, D-04) + (k−1), e cada seguinte, um mês depois. Vale o fechamento cadastrado na hora do registro.
- **R4. Mês que já passou.** É aceito: nenhuma parcela de k a N é pulada por causa da data de hoje.
- **R5. Validação.** k vazio, não inteiro, menor que 1 ou maior que N: erro e nada é gravado. N continua de 1 a 60. Fora do cartão, k é ignorado, como N (007).
- **R6. Um grupo.** As parcelas gravadas formam um só grupo e são gravadas todas ou nenhuma. Com k = N e N maior que 1, há um lançamento só, que mantém "Parcela N de N".
- **R7. API.** POST `/api/v1/lancamentos` aceita `parcelaInicial`, opcional, padrão 1. Valor inválido (R5) responde 400. O servidor calcula valores e meses.
- **R8. Outra conta.** Criar com item ou cartão inexistente ou de outra conta responde 404 na API, e nada é gravado. Item arquivado ou cartão inativo da própria conta continua 400.
- **R9. Prévia.** Antes de salvar, mostra quantas parcelas serão gravadas e o valor calculado e o mês de cada uma.
- **R10. Sem parcela zerada.** Compra parcelada com total menor que N centavos é recusada, com qualquer k: erro no valor e nada gravado; na API, 400.

## Critérios de aceite
C20, C5 e CS: cartões com fechamento 20, 5 e sem. **Z4**: ZETA, 100000 em 10×, data 10/05/2026, começa na 4, no C20. Banco vazio e relógio em 30/11/2026, salvo indicação.

Valores e meses:
- [x] **CA1.** Z4 grava 7 lançamentos, de 4/10 a 10/10, de 10000, em 2026-08 a 2027-02, todos com data 2026-05-10 e no mesmo grupo; soma 70000. Nada em 2026-05, 06 e 07 (R1 a R4, R6).
- [x] **CA2.** Z4 no C5: 2026-09 a 2027-03. No CS: 2026-08 a 2027-02, com o aviso da 045 para cartão sem fechamento (R3).
- [x] **CA3.** Z4 no C20 com data 19/05/2026: 4/10 em 2026-08; com 20/05/2026: 2026-09. Com 25/12/2026: 4/10 em 2027-04 e 10/10 em 2027-10 (R3).
- [x] **CA4.** 10000 em 6×, 10/05/2026, C20, começa na 4: 1667, 1666 e 1666, em 2026-08, 09 e 10; soma 4999. 10000 em 3×, começa na 2: 3333 e 3333; soma 6666 (R2).
- [x] **CA5.** 100000 em 10×, 10/05/2026, C20, começa na 10: 1 lançamento de 10000, em 2027-02, "Parcela 10 de 10 · restam 0" (R6).
- [x] **CA6.** Começa na 1, ou sem informar k na API: 10000 em 3×, 10/05/2026, C20, grava 3334, 3333 e 3333 em 2026-05, 06 e 07. 10000 em 1×, com k = 1, é à vista, sem texto de parcela (R1).
- [x] **CA7.** Depois de Z4, mudar o fechamento do C20 para 5 não muda nenhum dos 7 (R3).
- [x] **CA20.** 150900 em 10×, 10/05/2026, C20, começa na 4: a prévia mostra "Prévia: 7 parcelas de R$ 150,90" e 7 linhas; grava 7 de 15090, soma 105630. No primeiro caso do CA4: "Prévia: 3 parcelas" e "Ago/2026 · R$ 16,67", "Set/2026 · R$ 16,66" e "Out/2026 · R$ 16,66". No CA5: "Prévia: 1 parcela de R$ 100,00" e uma linha (R2, R9).

Erros:
- [x] **CA8.** No site, em 10×, k = 0, 11, vazio, "2,5" ou "abc": erro no campo e 0 gravados. N = 61 mostra só o erro de N. N que passa de 10 para 3, com k = 4: erro em k (R5).
- [x] **CA9.** Pix com `parcelas` 10 e `parcelaInicial` 4, pela API: 1 lançamento de 100000, no mês da data, sem parcela (R5).
- [x] **CA10.** Banco que falha na terceira parcela de Z4: 0 gravados, frase de falha da 045 e campos preenchidos; repetir sem a falha grava 7 (R6).
- [x] **CA11.** API: `parcelaInicial` 4 grava o mesmo que o CA1 (201, `count` 7); sem o campo, o CA6; 0, 11, 2.5, "4" e null respondem 400 e gravam 0 (R7).
- [x] **CA12.** A conta A cria com item ou cartão de B: 404, o mesmo corpo de um id inexistente, e nada gravado em A nem em B. Pelo site: erro e nada gravado. Item arquivado ou cartão inativo de A: 400 (R8).
- [x] **CA21.** 9 em 10×, começa na 1, na 4 ou na 10: o erro da R10 no campo Valor e 0 gravados; na API, 400. 10 em 10×, começa na 4: 7 de 1, soma 7. 1 à vista grava 1 (R10).

Com o que já existe, partindo de Z4, salvo indicação:
- [x] **CA13.** Editar a 4/10 para 12000: "esta e as próximas" deixa 7 de 12000, soma 84000; "só esta", 12000 e 6 de 10000, soma 72000. Nos dois, meses e datas iguais (R6; 057, R1).
- [x] **CA14.** Excluir a 5/10: "esta e as próximas" tira 6; "todas", 7. Desfazer devolve os mesmos registros. No CA5, editar e excluir não perguntam o alcance (R6).
- [x] **CA15.** Fatura em PDF com "10/05/2026 ZETA 04/10 100,00" e "MERCADO ALFA 150,90" em 10/08/2026: ZETA é duplicata e só MERCADO é gravado. Só com "10/05/2026 ZETA 01/10 100,00": grava 1/10, 2/10 e 3/10, em 2026-05, 06 e 07; ZETA soma 100000 (R1, R3; 054, 055).
- [x] **CA16.** Com só a 4/10 importada da fatura, registrar a mesma compra começando na 5: 6 lançamentos, 5/10 a 10/10, em 2026-09 a 2027-02; a importada não muda (R1).
- [x] **CA17.** Exportar traz os 7, com número e total da parcela, em centavos (R1).

Site e fechamento:
- [x] **CA18.** Navegador, em 390 e 1280 px: registrar Z4 mostra "Prévia: 7 parcelas de R$ 100,00" e 7 linhas, de "Ago/2026 · R$ 100,00" a "Fev/2027 · R$ 100,00"; salvar mostra "Lançamento salvo." e o foco vai para "Registrar". Agosto mostra "Parcela 4 de 10 · restam 6" e "Fatura 08/2026"; julho não mostra ZETA. Desligar e ligar "Parcelar" volta a 2 parcelas, começando na 1.
- [x] **CA19.** Testes da 006, 007, 009, 010, 045, 054, 055 e 057 passam com os mesmos resultados, salvo Substitui; `npm test`, `npx tsc --noEmit` e `npm run lint` sem falha.

## Telas
- Artboard: `docs/identidade-visual/telas-web/web-lanc-parcelado.dc.html`. `telas-app/` não tem o registro parcelado.
- Estados: carregando, sucesso e falha = os da 045; vazio = "Começa na parcela" com 1. Erro de k: "Comece entre a parcela 1 e a 10.", com o N informado; em 1×: "Em 1 parcela, comece na 1." Erro da R10, no Valor: "O valor precisa ser de pelo menos R$ 0,01 por parcela." Os três no campo, com `role="alert"`. Com parcela inválida, não há prévia.
- Diferenças intencionais:
  - Com "Parcelar" ligado, campo numérico "Começa na parcela", depois de "Parcelas", sempre visível (aprovado pelo PM, D-22).
  - Com k maior que 1, ajuda no campo Valor: "Valor total da compra, com as parcelas anteriores." A prévia usa os textos da 045; com k = N e N maior que 1, o título do CA20.
  - "Parcelar" só no crédito (045).

## Substitui
- 045 (FR-018, "a primeira competência é a fatura da compra") e 007: com k maior que 1, vale para a parcela 1, que não é criada.
- 007 e 045: compra parcelada com total menor que N centavos, hoje aceita com parcelas de 0, é recusada (R10).
- Criação com item ou cartão de outra conta: 404 no lugar do 400 (R8).

## Fora de escopo
Escolher o mês na mão; informar o valor da parcela; mudar k ou N depois de gravar; gerar as seguintes ao importar k/N da fatura ou da planilha; avisar no registro manual que a parcela já existe (GAP-032); telas do Android nativo.

## Perguntas abertas
Nenhuma. Respondidas em 30/11/2026 (D-22).

## Verificação
Preenchido pelo PM: data e resultado. CA18 passou em 390 px, por toque, com a 051. Falta: teste do PM no celular, em produção.
