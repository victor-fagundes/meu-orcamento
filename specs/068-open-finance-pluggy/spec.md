# 068 · Trazer transações do banco pelo Open Finance (Pluggy)

Status: draft · Criada: 2026-12-03 · Depende de: 005, 006, 016, 054, 055, 058, 061
Prioridade: última da fila (PM, 3 dez).

## Objetivo
Trazer as transações da conta corrente e dos cartões direto do banco, sem PDF, conferindo tudo na prévia da importação antes de gravar. Conector MeuPluggy (grátis, uso pessoal, até 5 conexões).

## Regras de negócio
R1 — Conexão fora do app: os bancos são autorizados no Meu Pluggy e o conector é ligado no painel da Pluggy. O app só guarda o `itemId` colado pela pessoa. As chaves da Pluggy ficam só no servidor, nunca no navegador, no repositório ou nos registros.
R2 — Só a conta indicada na configuração do servidor usa a seção. Para as outras, ela não aparece e a API responde 404.
R3 — Cada cartão vindo da Pluggy é ligado uma vez a um cartão cadastrado (005). A conta corrente vira Débito, ou PIX quando a operação for `PIX`.
R4 — A pessoa escolhe o mês e o app lê `/v2/transactions` até a última página. Nunca a rota antiga `/transactions`.
R5 — Valor em reais vira centavos inteiros sem erro de arredondamento: 10.1 → 1010; 0.29 → 29; 1234.5 → 123450.
R6 — Cartão: positivo é compra; negativo com `ESTORNO` ou `CASHBACK` é estorno; `PAGAMENTO_FATURA` vem ignorado. Competência: mês da fatura ligada pela Pluggy; sem fatura (pendente), o dia de fechamento do cartão (006).
R7 — A parcela k/N entra sozinha, no mês da fatura em que é cobrada (055). Parcelas futuras não são criadas.
R8 — Conta corrente: `DEBIT` é despesa e `CREDIT` é receita. Vêm ignorados `TRANSFERENCIA_MESMA_INSTITUICAO`, `RESGATE_APLIC_FINANCEIRA`, `RENDIMENTO_APLIC_FINANCEIRA` e pagamento de fatura de cartão cadastrado. Agendamento (pendente com data futura) não entra.
R9 — Cada lançamento ligado ao banco guarda o id da transação na Pluggy. A mesma transação nunca gera dois lançamentos.
R10 — Prévia da fatura (016, 058): item por linha, linhas ignoradas visíveis, nada gravado sem confirmar, e a confirmação grava tudo ou nada.
R11 — A autorização vence 1 ano após concedida. Faltando 30 dias, a seção avisa; vencida, a busca não roda e explica como renovar.
R12 — Lançamento gravado não muda sozinho se a Pluggy alterar ou excluir a transação depois.
R13 — Banco vence o manual (PM, 3 dez): transação com mesmo pagamento, mesma data e mesmo valor de um lançamento manual vem marcada como "Substitui lançamento manual". Ao confirmar, valor, data, descrição e mês passam a ser os do banco; o item fica. Desmarcada, nada muda. Na compra parcelada, só a parcela que chegou é trocada.
R14 — A data da Pluggy (UTC) é convertida para o horário de Brasília (061) antes de comparar ou gravar.
R15 — PDF e banco: fica o que chegar primeiro (PM, 4 dez). Banco antes: a compra do PDF vem desmarcada como duplicata (054). PDF antes: a transação não cria lançamento; liga-se ao do PDF (R9), que mantém valor, data e mês. Se ele ainda estiver no item padrão "Outros", a linha vem como "Completar lançamento da fatura": a pessoa escolhe o item e a descrição do banco entra.
R16 — Cada lançamento guarda a origem: manual, planilha, PDF ou banco.

## Critérios de aceite
CA1 — Servidor sem as chaves da Pluggy: "Bancos conectados" não aparece e a API responde 404 (R1).
CA2 — Conta fora da configuração chama a API: 404 (R2).
CA3 — `itemId` reconhecido mostra o banco e as contas a ligar; não reconhecido dá erro e nada é gravado (R1, R3).
CA4 — Cartão da Pluggy não ligado: o app pede a ligação antes da prévia (R3).
CA5 — 10.1, 0.29 e 1234.5 viram 1010, 29 e 123450 centavos (R5).
CA6 — Compra com fatura de vencimento em novembro tem competência novembro (R6).
CA7 — Compra pendente sem fatura, no dia do fechamento, vai para a fatura seguinte (R6).
CA8 — Pagamento de fatura e transferência entre contas próprias vêm ignorados e visíveis (R6, R8).
CA9 — Parcela 3/10: só ela é gravada, no mês da fatura dela (R7).
CA10 — Mês buscado de novo: transação já trazida não gera outro lançamento (R9).
CA11 — Mais de 500 transações no mês: todas as páginas são lidas (R4).
CA12 — Falha da Pluggy na busca ou ao confirmar: erro, nada gravado e nada trocado (R10).
CA13 — Autorização vencida ou a 30 dias de vencer mostra o aviso; vencida, a busca não roda (R11).
CA14 — Transação excluída pela Pluggy depois: o lançamento continua (R12).
CA15 — Manual de R$ 52,90 em Supermercado e transação do banco no mesmo cartão, data e valor, com outra descrição: ao confirmar, um lançamento só, descrição do banco, item Supermercado (R13).
CA16 — Troca desmarcada: o manual fica igual e a transação não é gravada (R13).
CA17 — Compra manual em 10 parcelas e parcela 3/10 do banco: só a 3 é trocada (R13).
CA18 — Compra às 22h30 de 9 de novembro (2026-11-10T01:30Z) fica com data 9 de novembro (R14).
CA19 — Banco antes, PDF depois: a compra do PDF vem desmarcada como duplicata (R15).
CA20 — PDF antes, em Supermercado: a transação do banco liga-se a ele, sem lançamento novo e sem mudar nada visível (R15).
CA21 — PDF antes, em "Outros": a linha pede o item; ao confirmar, o lançamento recebe o item e a descrição do banco, com o mesmo valor, data e mês (R15).
CA22 — Excluir a conta (047) apaga também os `itemId` guardados.
CA23 — Testes usam dados inventados ou o ambiente de teste da Pluggy, nunca dados reais.

## Telas
- Artboard: a criar. Ajustes → Dados e arquivos → "Bancos conectados" (conexões, colar `itemId`, ligar cartões, mês, aviso de vencimento). A prévia é a da fatura em PDF.
- Estados: sem conexão, carregando, erro da Pluggy, autorização vencida, prévia, sucesso.
- Diferenças intencionais: nenhuma.

## Fora de escopo
Conectar o banco dentro do app, webhook, plano pago e outros usuários, investimentos, empréstimos, saldos, categoria da Pluggy (plano pago), boletos a pagar (sem DDA), app mobile.

## Perguntas abertas
P1 — Artboard de "Bancos conectados": recomendo criar antes de ready, no padrão da importação de fatura.
P2 — Quem usa: recomendo só a sua conta, pelo e-mail na configuração (R2).
P3 — Conta corrente junto com os cartões: recomendo sim, com receitas desmarcadas.
P4 — Pagamento de fatura na conta: recomendo ignorar, para não contar o gasto duas vezes (R8).
P5 — Compras pendentes do cartão: recomendo trazer, pelo fechamento (R6).
P6 — Busca manual por mês: recomendo manual; a automática exige webhook.
P7 — Respondida (PM, 4 dez): mesma data, sem tolerância.
P8 — Respondida (PM, 4 dez): PDF e banco, o que chegar primeiro; banco completa o PDF sem item (R15).
P9 — Sugestão de item ao completar: o plano grátis não traz categoria. Recomendo sugerir o item usado da última vez com a mesma descrição.
P10 — Lançamentos antigos não sabem a origem (R16). Recomendo tratá-los como manuais: o banco troca valor, data e descrição, e o item fica.

## Verificação
Preenchido pelo PM: data e resultado.
