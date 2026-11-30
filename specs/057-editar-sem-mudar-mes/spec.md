# 057 · Editar um lançamento só recalcula o mês quando a data muda

Status: verified (PM, 2026-11-30, conferida pelo PM a partir das capturas do roteiro de 5 passos feito pelo Claude Code com parcelas reais do Inter) · Ready: PM, 2026-11-30 · Criada: 2026-11-30 · Conferida: 2026-11-30 · Depende de: 006, 009, 010, 045, 055 · Origem: GAP-026, D-17, D-18 · História: MO-302, MO-305, MO-306 (PRD 5.5, 5.7)

## Objetivo
A pessoa corrige descrição, item ou valor sem que a parcela 2/3 volte para o mês da primeira.

## Regras de negócio
"Mês da data" é a competência da 006 (D-04) para uma data e um pagamento. "Parcela" é o lançamento k/N com N ≥ 2, importado ou feito à mão, com ou sem grupo. "Pagamento" é o meio e o cartão.

- **R1. Data e pagamento iguais:** cada lançamento alterado mantém o mês e a data que tinha, mesmo se o fechamento do cartão mudou depois da gravação.
- **R2. Data diferente:** vale o mês da data nova com o pagamento informado, para à vista e parcela. Em "Esta e as próximas", as datas seguintes avançam um mês cada (009).
- **R3. Só o pagamento diferente:** a data fica. À vista: mês da data com o pagamento novo. Parcela: mês atual + (mês da data com o pagamento novo − mês da data com o antigo), em meses, pelo fechamento cadastrado na hora da edição. Se o fechamento antigo mudou depois da gravação, o mês pode divergir: aceito (D-18), corrige-se pela data.
- **R4. Esta e as próximas:** a comparação da data usa só a parcela aberta. Se ela não mudou, R1 ou R3 vale para cada parcela do alcance com a própria data, o próprio mês e o próprio pagamento antigo.
- **R5. Outra conta:** lançamento inexistente ou de outra conta, ou item ou cartão de outra conta, responde 404 na API e nada é gravado. Item arquivado ou cartão inativo da própria conta responde 400 só se for diferente do que a parcela aberta já tem; manter o dela é permitido (045, FR-024).
- **R6. Tudo ou nada:** "Esta e as próximas" grava todas as parcelas do alcance ou nenhuma.
- **R7. Excluir de outra conta:** excluir lançamento inexistente ou de outra conta responde 404 na API e nada é excluído.
- **R8. Servidor decide:** compara com o que está gravado e calcula o mês. A tela usa o mês devolvido, sem recalcular.

## Critérios de aceite
C20, C5, C25 e CS: cartões com fechamento 20, 5, 25 e sem fechamento. **Z**: ZETA feita à mão, R$ 100,00 em 3×, 10/05/2026, C20: 3334, 3333 e 3333, em 2026-05, 06 e 07, as três com data 2026-05-10. **P**: só a ZETA 02/03 importada da fatura (055, CA1), 3333, data 2026-05-10, sem grupo, em 2026-06 no C20. Cada caso parte do estado inicial, salvo "depois".

Sem mudar data nem pagamento:
- [x] **CA1.** P: mudar só a descrição, só o item e só o valor para 4000, um de cada vez: 2026-06, data 2026-05-10 (R1). O mesmo com P no C5 (2026-07) e no CS (2026-06), e com a 02/03 de data 2026-06-10 (055, CA2) no C20 (2026-06).
- [x] **CA2.** P de data 18/05/2026, 05/06, 2000, em 2026-06 (055, CA10): valor para 2500 mantém 2026-06 (R1).
- [x] **CA3.** Z, 2/3, "só esta", valor 4000: 2/3 com 4000 em 2026-06; 1/3 e 3/3 idênticas em todos os campos (R1).
- [x] **CA4.** Z, 2/3, "esta e as próximas", valor 4000: 1/3 com 3334 em 2026-05; 2/3 e 3/3 com 4000 em 2026-06 e 07; as três com data 2026-05-10; soma 11334. A partir da 1/3: 4000 em 05, 06 e 07, soma 12000 (R4).
- [x] **CA5.** 1/3 importada (055, CA5: três de 3334 em 05, 06 e 07): item trocado em "esta e as próximas" a partir da 1/3 e a partir da 2/3: meses e datas iguais (R4).
- [x] **CA6.** Depois de mudar em Z a data da 2/3 para 15/08/2026 com "só esta" (2026-08), trocar o item a partir da 1/3 com "esta e as próximas": 05, 08 e 07, com datas 2026-05-10, 2026-08-15 e 2026-05-10 (R4).
- [x] **CA7.** C20 passa a fechar no dia 5: mudar só a descrição da 2/3 de Z mantém 2026-06, e a de uma compra à vista de 10/05/2026, 2026-05 (R1).

Com data nova:
- [x] **CA8.** P no C20: 11/05/2026 vai para 2026-05; 20/05, para 2026-06 (dia do fechamento); 10/06, para 2026-06; 25/12/2026, para 2027-01. No C5, 11/05 vai para 2026-06; no CS, 11/05 vai para 2026-05 (R2).
- [x] **CA9.** Z, 2/3, 20/06/2026, "só esta": 2026-07, e as outras duas idênticas (R2).
- [x] **CA10.** Z, 2/3, 31/01/2027, "esta e as próximas": 2/3 em 31/01/2027, 2027-02; 3/3 em 28/02/2027, 2027-03; 1/3 idêntica (R2).
- [x] **CA11.** P no C20, pagamento C5 e data 10/06/2026 na mesma edição: 2026-07 (R2).

Só o pagamento novo:
- [x] **CA12.** Z, 2/3, "só esta", para C5: 2026-07; para C25, CS e Pix: 2026-06; data 2026-05-10 e 3333 em todos (R3). P dá os mesmos quatro meses; a de data 2026-06-10 vai para 2026-07 no C5.
- [x] **CA13.** ZETA 3× de 22/05/2026 no C20 (06, 07 e 08): a 2/3 para C25 ou Pix vai para 2026-06 (R3).
- [x] **CA14.** Z, 2/3, "esta e as próximas", para C5: 2026-07 e 08; 1/3 em 2026-05. Depois, de volta ao C20: 2026-06 e 07 (R3, R4).
- [x] **CA15.** Depois de passar a 3/3 de Z para o C5 com "só esta" (2026-08), passar 2/3 e próximas ao C5: 2026-07 e 08; a 3/3 não anda de novo (R4).
- [x] **CA16.** À vista no C20: 10/05/2026 para C5 vai para 2026-06; 25/05/2026 (2026-06) para Pix vai para 2026-05 (R3).

À vista e criação, como hoje:
- [x] **CA17.** Débito de 18640 em 12/11/2026: descrição nova mantém 2026-11; data 05/12/2026 vai para 2026-12. No C20, 19/05/2026 para 20/05 vai de 2026-05 para 2026-06 (R1, R2).
- [x] **CA18.** Criar Z grava os três valores e meses do enunciado; testes da 006, 007, 009, 045, 054 e 055 passam com os mesmos resultados.

Outra conta, API e site:
- [x] **CA19.** A conta A faz PATCH no lançamento de B, com "só esta" e com "esta e as próximas": 404, o mesmo corpo de um id inexistente, e todas as linhas de B idênticas. O mesmo pela ação do site: erro e nada muda (R5).
- [x] **CA20.** A edita o próprio lançamento com item ou cartão de B: 404, nada muda. Com item arquivado ou cartão inativo de A diferente do que a linha tem: 400, nada muda. Com o item de P arquivado e o C20 inativado, valor 4000 em P, mantendo os dois: grava 4000 em 2026-06, no mesmo item e cartão; em Z, 2/3, "esta e as próximas": 4000 em 2026-06 e 07 (R5, R1).
- [x] **CA21.** PATCH em P com `valorCentavos` 4000, a mesma `dataISO` e o mesmo `pagamento`: 2026-06, igual ao site; sem `scope`, só esta (R8).
- [x] **CA22.** Navegador: em Lançamentos de junho, abrir P, mudar o valor para R$ 40,00 e salvar: "Lançamento salvo.", a linha segue em junho com R$ 40,00 e "Fatura 06/2026" e recebe o foco; maio não a mostra. Mudar a data para 11/05/2026: sai de junho, o foco vai para "Registrar" e maio a mostra (R8).
- [x] **CA23.** Banco que falha ao gravar a segunda parcela: em Z, 2/3, "esta e as próximas", valor 4000, a edição responde erro e as três ficam idênticas, com soma 10000; repetir sem a falha grava 2/3 e 3/3 com 4000, soma 11334. No site, o erro é o da 045 e os campos continuam preenchidos (R6).
- [x] **CA24.** A conta A faz DELETE no lançamento de B, com cada alcance ("só esta", "esta e as próximas", "todas"): 404, o mesmo corpo de um id inexistente, e as linhas de B idênticas. DELETE em lançamento próprio responde como hoje. O mesmo pela ação do site: erro e nada muda (R7).
- [x] **CA25.** `npm test`, `npx tsc --noEmit` e `npm run lint` sem falha.

## Telas
- Artboard: `docs/identidade-visual/telas-web/web-lanc-editar-escopo.dc.html`. Sem mudança de texto ou layout.
- Estados: vazio, carregando, erro e sucesso = os da 045.
- Diferenças intencionais: nenhuma.

## Substitui
- 009 ("avança a data um mês por parcela") e 045 (história 5 e FR-023): o avanço da data só ocorre quando a data da parcela aberta muda. Com data nova, as duas continuam valendo.

## Fora de escopo
Mover lançamentos já gravados no mês errado; escolher o mês na mão; mudar a quantidade de parcelas; gerar parcelas depois da k/N (GAP-023); mostrar o mês novo antes de salvar a edição; telas do Android nativo (a API corrige o cálculo).

## Perguntas abertas
Nenhuma. Respondidas em 30/11/2026 (D-18).

## Verificação
Preenchido pelo PM: data e resultado.
