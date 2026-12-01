# 061 · Mês e ano atuais pelo horário de Brasília

Status: verified (PM, 2026-12-01) · Ready: PM, 2026-12-01 · Criada e conferida: 2026-12-01 · Depende de: 042, 043, 044, 045, 046, 053, 059 · Origem: GAP-040, D-23, D-24 · Histórias: MO-203, MO-304 e MO-401

## Objetivo
Nas últimas horas do mês, a pessoa vê o mesmo mês no título, na lista e nas setas, e é o mês em que ela está no Brasil.

## Situação hoje
O título sem `?mes=` usa o relógio do aparelho; a lista, o do servidor, em UTC, 3 horas à frente. A 059 pôs o ano de Brasília em gravar plano, planilha e exportação. A tela Ano e a API do Ano ainda usam o relógio do servidor: em produção, abririam 2027 já em 31/12 às 21h.

## Regras de negócio
- **R1. Hoje.** "Hoje", "mês atual" e "ano atual" são a data no fuso `America/Sao_Paulo`, calculada em um lugar só, em todo o site e na API. O fuso do aparelho e o do servidor não contam.
- **R2. Um mês só.** Sem `?mes=`, título, conteúdo e setas usam o mesmo mês atual, decidido pelo servidor no carregamento da tela. Nunca mostram meses diferentes, mesmo com o relógio do aparelho errado.
- **R3. Mês no endereço.** Com `?mes=` válido, vale o endereço, em qualquer hora.
- **R4. Virada com a tela aberta.** A tela fica no mês carregado até recarregar ou trocar de mês; as setas e o menu partem dele. Recarregar sem `?mes=` mostra o mês novo.
- **R5. Resumo.** "Faltam N dias" e a média diária (043) usam o hoje da R1.
- **R6. Ano.** O ano de abertura e a coluna "mês atual" (046) usam o hoje da R1.
- **R7. Outros pontos.** O mês de destino da importação (025), o ano ou mês padrão da API e o dia no nome do arquivo exportado usam o hoje da R1.
- **R8. Data do lançamento novo.** O formulário abre com o hoje da R1, no momento em que abre, pelo relógio do aparelho no fuso de Brasília.

## Critérios de aceite
Data controlada no servidor e no navegador; **servidor em UTC**, como em produção (sem isso o defeito não aparece em máquina no Brasil). Playwright em 390 e 1280 px; navegador em `America/Sao_Paulo`, salvo onde dito. Horas de Brasília:

| Nome | Brasília | UTC |
|---|---|---|
| T1 | 30/11/2026 22:00 | 01/12 01:00 |
| T2 | 31/12/2026 23:00 | 01/01/2027 02:00 |
| T3 | 01/12/2026 00:00 | 01/12 03:00 |
| T4 | 01/01/2027 00:00 | 01/01 03:00 |

Conta A, item Mercado (Variáveis), plano em 2026: novembro R$ 600,00 (60000), dezembro R$ 620,00 (62000); janeiro de 2027 R$ 450,00 (45000). Gastos em débito: R$ 300,00 (30000) em 10/11, R$ 310,00 (31000) em 10/12 e R$ 90,00 (9000) em 01/01/2027.

Sem `?mes=` no endereço:
- [x] **CA1.** Em T1, Orçamento abre com "Orçamento · novembro de 2026", plano 60000 e gasto 30000; em T2, dezembro de 2026, 62000 e 31000. "Mês anterior" leva a `mes=2026-10` e `mes=2026-11`; "Próximo mês", a `mes=2026-12` e `mes=2027-01` (R1, R2).
- [x] **CA2.** Em T1, Lançamentos abre com o título de novembro e só o gasto de 30000; em T2, o de dezembro e só o de 31000. As setas levam aos meses do CA1 (R1, R2).
- [x] **CA3.** Em T1, Resumo abre com o título de novembro, "Disponível neste mês" de R$ 300,00 (30000), "Usou 50% do planejado · Faltam 0 dias" e média de R$ 10,00 (30000 ÷ 30); em T2, dezembro, R$ 310,00 (31000), a mesma frase e média de R$ 10,00 (31000 ÷ 31). Setas como no CA1 (R1, R2, R5).
- [x] **CA4.** Em T1, Ano abre em 2026 com "mês atual" só em novembro; em T2, em 2026, só em dezembro. "Próximo ano" mostra 2027 sem "mês atual" (R6).
- [x] **CA5.** Virada: em T3, Orçamento, Lançamentos e Resumo abrem em dezembro de 2026, e Ano marca dezembro; em T4, em janeiro de 2027, e Ano abre 2027 com janeiro. Resumo: "Faltam 30 dias" nos dois, com média de R$ 310,00 (31000 ÷ 1) em T3 e R$ 90,00 (9000 ÷ 1) em T4 (R1, R5, R6).
- [x] **CA6.** Repetir CA1 a CA5 com o navegador em `Asia/Tokyo` e em `America/Los_Angeles`, e CA1 a CA3 com o relógio do navegador 2 dias adiantado: mesmo resultado (R1, R2).
- [x] **CA7.** O menu leva ao mês mostrado: em T1, do Resumo a Orçamento e a Lançamentos, o endereço tem `mes=2026-11`, e título e conteúdo são de novembro; em T2, `mes=2026-12`. O mesmo vindo de Ano e de Ajustes (R2, 042).

Com `?mes=` e na virada:
- [x] **CA8.** Em T1 e T2, com `mes=2026-12` e `mes=2026-11`, as três telas mostram o mês do endereço no título, no conteúdo e nas setas, e o Resumo só diz "Faltam N dias" no mês atual (R3, R5).
- [x] **CA9.** Tela aberta sem `?mes=` em 30/11 às 23:59; o relógio passa a 01/12 00:01: título e conteúdo continuam de novembro, "Próximo mês" leva a `mes=2026-12` e o menu leva a `mes=2026-11`. Recarregar sem `?mes=` mostra dezembro nos três (R4).

Outros pontos:
- [x] **CA10.** API, sem mês ou ano: em T1, Resumo, Lançamentos, Plano e Limites respondem por 2026-11 e Ano por 2026; em T2, por 2026-12 e 2026; em T4, por 2027-01 e 2027. PUT do plano sem `ano` grava em 2026 em T2, como na 059 (R7).
- [x] **CA11.** Importar linhas de 2026-10, 2026-11 e 2026-12 em T1 abre 2026-11; de 2026-11, 2026-12 e 2027-01 em T2, 2026-12, pelo site e pela API (025). Em T1 e T2, o arquivo exportado leva `2026-11-30` e `2026-12-31` no nome (R7).
- [x] **CA12.** "Registrar" abre com a data 30/11/2026 em T1 e 31/12/2026 em T2, também em `Asia/Tokyo`. Salvar em débito grava a competência 2026-11 e 2026-12, e a linha aparece na lista aberta (R8).

Outra conta, estados e fechamento:
- [x] **CA13.** Em T1 e T2, lançamento de outra conta no mês atual não aparece nas quatro telas nem na API; alterá-lo pela API responde 404.
- [x] **CA14.** Conta sem lançamento nem plano, em T1: Lançamentos diz "Nenhum lançamento em novembro de 2026", com o formato que a tela já usa; em Resumo e Orçamento, título e setas são de novembro, e "Definir receitas" leva a `mes=2026-11`; Ano diz 2026. Falha ao carregar, em T1: título e setas continuam de novembro (R2).
- [x] **CA15.** Teste de unidade da data de Brasília: T1 a T4, 29/02/2028 às 22h (2028-02-29) e 30/11 às 20:59 e às 21:00 (ambos 2026-11-30). Igual com o processo em UTC, em `America/Sao_Paulo` e em `Asia/Tokyo` (R1).
- [x] **CA16.** Capturas das quatro telas em 390 e 1280 px, fora da virada (15/12, 12h), antes e depois: iguais. Testes da 042 a 046, da 053 e da 059 passam; `npm test`, `npx tsc --noEmit` e `npm run lint` sem falha.

## Telas
- Artboards: os da 043 a 046 (`telas-web/web-resumo-dados`, `web-orc-dados`, `web-lanc-lista`, `web-ano-dados`; `telas-app/resumo`, `orcamento`, `lancamentos`, `ano`). Nada muda na aparência.
- Estados: vazio e erro = CA14; carregando = sem mudança; sucesso = CA1 a CA5.
- Diferenças intencionais: nenhuma.

## Fora de escopo
Fuso escolhido pela pessoa; mês inválido no endereço (GAP-038); erro do mês no Resumo (GAP-041); ano da compra na fatura em PDF (056); instante gravado em `createdAt`, `updatedAt` e `exportedAt`, que segue em UTC; Android nativo.

## Perguntas abertas
Nenhuma. O PM aceitou as 3 recomendações em 01/12/2026 (D-24).

## Notas da implementação
- Os testes de navegador usam 2030 e 2031, com os mesmos dias e horas: relógio atrasado trava o servidor de teste. 2026 está no teste de unidade.
- CA11 cobre a planilha; a fatura não abre um mês depois de confirmar.

## Verificação
Verified (PM, 01/12/2026).
Implementação (2026-12-01): no GitHub, código 724 de 724, navegador 160 de 160, data controlada 60 de 60 e sessão 2 de 2. Capturas antes e depois: 16 de 16 iguais (CA16), em `auditoria-visual/spec-061/` (fora do git). Em produção (PR 19); as telas com login e a virada real do mês não foram conferidas pelo Claude Code.
