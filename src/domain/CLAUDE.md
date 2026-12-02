# Regras do domínio (src/domain)

- TypeScript puro: sem import de Next, React, Drizzle, banco ou I/O. Aplicação e tela chamam estas funções; não reimplementam a regra.
- Teste antes do código: escreva o teste, veja falhar, depois implemente.
- Centavos inteiros em toda conta. Conversão entre R$ e centavos só nas bordas (formulário, leitor de arquivo, formatador).
- Parcelas: de 1 a 60; o resto vai para as primeiras. 10000 em 3 = 3334, 3333, 3333.
- Compra em andamento (060, D-22): data e valor são os da compra; divide por N, calcula os N meses e grava de k a N. Total menor que N centavos é recusado, com qualquer k. Grupo e k/N saem do total N, não da quantidade gravada.
- Competência:
  - débito, PIX e dinheiro: mês da data;
  - cartão: mês da fatura; fechamento de 1 a 28; compra no dia do fechamento vai para a fatura do mês seguinte;
  - cartão sem fechamento: mês da compra;
  - mudar o fechamento não recalcula lançamento já gravado.
- Edição por escopo: "só esta" ou "esta e as próximas". Dia 31 em mês mais curto vai para o último dia do mês. Editar sem data nova mantém mês e data de cada parcela; data nova recalcula pela data; só o pagamento novo: à vista, mês da data no pagamento novo; parcela, anda a mesma diferença (057, D-18).
- Plano: 12 valores por item e ano civil (059, tabela `planos`); ano sem plano vale zeros, sem herança. Sobrescrever um mês não muda os outros nem o histórico. Copiar ano anterior troca os 12 e pergunta antes de mudar valor. `itens.plano_centavos_json` é o plano antigo: ninguém lê nem grava.
- Alertas: limite global inteiro de 1 a 100 (padrão 80). Compara centavos (062, D-25): acima do plano, estouro; igual, no limite (alerta azul); abaixo, atenção quando gasto × 100 ≥ plano × limite. Soma por tipo e categoria; o tipo entra na frase só quando duas categorias com o mesmo nome estão juntas nos alertas. Frases e ordem em `alertas.ts`.
- Saldos: "Disponível neste mês" = planejado de despesas − gasto de despesas. "Sobra no ano" = receitas − despesas.
- Duplicata na importação: mesma data, mesmo valor em centavos, mesma descrição normalizada (sem espaços nas pontas, minúsculas, sem acento) e mesmo meio de pagamento. Na fatura em PDF (054, D-16): cada lançamento casa com uma linha só; parcela exige o mesmo k/N e tolera até N−1 centavos; compra e estorno não se comparam; a parcela k/N também casa com outra data, se cai no mesmo mês (055, D-17). Em parcela, a sobra antiga "(Parcela )" no fim da descrição não conta (058).
- Leitura da fatura (058, D-19): "+ R$" é estorno, "+" sem R$ não; no Inter, o boleto vem ignorado; nenhuma linha com data some da prévia.
- Mês da parcela k/N importada (055, D-17): `mes-parcela.ts`. Período da fatura pelas compras à vista e 1/N; data anterior avança k−1 meses, sem passar do mês da fatura; sem essas compras, o mês é o que a pessoa confirma.
- Ano da compra sem ano na fatura (056, D-20): `ano-compra.ts`. É o da data mais recente até o vencimento impresso; sem vencimento com ano, até o fim do mês que a pessoa confirma. Nunca o ano do relógio. Data impressa com ano ou editada não muda.
