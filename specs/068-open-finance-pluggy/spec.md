# 068 · Trazer transações do banco pelo Open Finance (Pluggy)

Status: draft · Criada: 2026-12-03 · Depende de: 005, 006, 016, 054, 055, 058
Prioridade: por último na fila, depois de tudo o que já está na ordem do PM (PM, 3 dez).

## Objetivo
A pessoa traz as transações da conta corrente e dos cartões direto do banco, sem baixar PDF, e confere tudo na mesma prévia da importação antes de gravar. Usa o conector MeuPluggy, gratuito e só para uso pessoal (até 5 conexões, sem uso comercial).

## Regras de negócio
R1 — Conexão fora do app. Os bancos são autorizados no Meu Pluggy e o conector MeuPluggy é ligado no painel da Pluggy. O app só guarda o identificador da conexão (`itemId`), colado pela pessoa. As chaves da Pluggy (Client ID e Client Secret) ficam só em variáveis de ambiente do servidor e nunca chegam ao navegador, ao repositório nem aos registros.
R2 — Quem pode usar: só a conta indicada na configuração do servidor. Para as demais contas, a seção não aparece e a API responde 404.
R3 — Ligação de contas: cada cartão de crédito que vem da Pluggy é ligado uma vez a um cartão cadastrado (005). A conta corrente vira o pagamento Débito, ou PIX quando o tipo de operação for `PIX`.
R4 — Busca por mês: a pessoa escolhe o mês e o app lê as transações pela API `/v2/transactions`, página a página, até acabar. A rota antiga `/transactions` não é usada (deixa de existir em 31/12/2026).
R5 — Centavos: o valor da Pluggy vem em reais com casas decimais e vira centavos inteiros sem erro de arredondamento. Ex.: 10.1 → 1010; 0.29 → 29; 1234.5 → 123450.
R6 — Cartão: valor positivo é compra; negativo com tipo `ESTORNO` ou `CASHBACK` é estorno; `PAGAMENTO_FATURA` vem ignorado. A competência é o mês da fatura que a Pluggy liga à transação. Sem fatura ligada (compra pendente), aplica-se o dia de fechamento do cartão (006).
R7 — Parcela: a parcela k/N entra sozinha, no mês da fatura em que é cobrada, como na 055. Parcelas futuras não são criadas. Elas chegam depois, cada uma na sua fatura.
R8 — Conta corrente: `DEBIT` é despesa e `CREDIT` é receita. Movimentos entre as próprias contas e aplicações vêm ignorados: `TRANSFERENCIA_MESMA_INSTITUICAO`, `RESGATE_APLIC_FINANCEIRA` e `RENDIMENTO_APLIC_FINANCEIRA`. Pagamento de fatura de cartão cadastrado também vem ignorado. Pendente com data futura (agendamento) não entra.
R9 — Duplicidade: cada lançamento trazido guarda o identificador da transação na Pluggy. A mesma transação nunca é gravada duas vezes. Compra já lançada à mão ou por PDF vem desmarcada como duplicata (054), e a pessoa pode importar mesmo assim.
R10 — Prévia: a mesma da fatura (016, 058), com escolha de item por linha e linhas ignoradas visíveis. Confirmar grava tudo ou nada. Nada é gravado sem confirmação.
R11 — Autorização: o Meu Pluggy vence 1 ano depois de concedido. Faltando 30 dias, a seção avisa. Depois de vencido, a busca para e explica como renovar, sem gravar nada.
R12 — Lançamento gravado não muda sozinho. Se a Pluggy alterar ou excluir a transação depois, o lançamento continua como está.

## Critérios de aceite
CA1 — Dado servidor sem as chaves da Pluggy, quando a pessoa abre Ajustes, então "Bancos conectados" não aparece e a API responde 404 (R1).
CA2 — Dado conta que não é a da configuração, quando chama a API de bancos conectados, então recebe 404 (R2).
CA3 — Dado `itemId` colado, quando a Pluggy o reconhece, então a conexão aparece com o nome do banco e as contas a ligar; quando não reconhece, aparece erro e nada é gravado (R1, R3).
CA4 — Dado cartão da Pluggy ainda não ligado, quando a pessoa busca o mês, então o app pede a ligação antes de mostrar a prévia (R3).
CA5 — Dado valor 10.1, 0.29 e 1234.5, quando convertidos, então viram 1010, 29 e 123450 centavos (R5).
CA6 — Dado compra de cartão com fatura de vencimento em novembro, quando aparece na prévia, então a competência é novembro (R6).
CA7 — Dado compra pendente sem fatura, no dia do fechamento do cartão, quando aparece na prévia, então vai para a fatura seguinte (R6).
CA8 — Dado pagamento de fatura no cartão e transferência entre contas próprias, quando aparecem na prévia, então vêm ignorados e visíveis (R6, R8).
CA9 — Dado parcela 3/10, quando importada, então só ela é gravada, no mês da fatura dela (R7).
CA10 — Dado transação já trazida antes, quando o mês é buscado de novo, então ela não é gravada outra vez (R9).
CA11 — Dado compra já lançada no mesmo cartão, data e valor, quando aparece na prévia, então vem desmarcada como duplicata (R9).
CA12 — Dado mais de 500 transações no mês, quando busca, então todas as páginas são lidas (R4).
CA13 — Dado falha da Pluggy no meio da busca ou ao confirmar, quando acontece, então aparece erro e nada é gravado (R10).
CA14 — Dado autorização vencida ou a 30 dias de vencer, quando abre a seção, então aparece o aviso correspondente; vencida, a busca não roda (R11).
CA15 — Dado lançamento importado que a Pluggy excluiu depois, quando o mês é buscado de novo, então o lançamento continua (R12).
CA16 — Dado excluir a conta (047), quando confirmado, então os `itemId` guardados também são apagados.
CA17 — Dado qualquer teste automático, quando roda, então usa dados inventados ou o ambiente de teste da Pluggy, nunca dados reais.

## Telas
- Artboard: ainda não existe. Ajustes → Dados e arquivos → "Bancos conectados" (lista de conexões, colar `itemId`, ligar cartões, escolher o mês, aviso de vencimento). A prévia reaproveita a da fatura em PDF.
- Estados: sem conexão, carregando, erro da Pluggy, autorização vencida, prévia, sucesso.
- Diferenças intencionais em relação ao artboard: nenhuma, porque o artboard ainda não existe.

## Fora de escopo
Conectar o banco dentro do app (janela da Pluggy), atualização automática por aviso da Pluggy (webhook), plano pago e outros usuários, investimentos, empréstimos, saldo das contas, categoria automática da Pluggy (só no plano pago), boletos a pagar (a Pluggy não tem DDA), atualizar lançamento já gravado, app mobile.

## Perguntas abertas
P1 — Artboard: falta a tela "Bancos conectados". Recomendo criar o artboard antes de passar a ready, seguindo o padrão da importação de fatura.
P2 — Quem pode usar: o Meu Pluggy só vale para uso pessoal. Recomendo liberar só a sua conta, pelo e-mail na configuração do servidor (R2).
P3 — Conta corrente: entra junto com os cartões ou fica para depois? Recomendo entrar, com receitas vindo desmarcadas para você escolher o item.
P4 — Pagamento de fatura na conta corrente: recomendo ignorar, porque as compras já vêm pelo cartão e o gasto contaria duas vezes (R8).
P5 — Compras pendentes do cartão: recomendo trazer, pela regra do fechamento (R6). A alternativa é esperar a fatura fechar, mais seguro e mais lento.
P6 — Busca: manual, por mês (R4), ou automática uma vez por dia? Recomendo manual, porque a automática exige webhook e fica fora desta spec.

## Verificação
Preenchido pelo PM: data e resultado.
