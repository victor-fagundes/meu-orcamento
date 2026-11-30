# Plano · 052 Leitura completa da fatura em PDF

Aprovado pelo PM em 30/11/2026, com a garantia T7a.

## Resumo para o PM
A prévia passa a mostrar todas as compras da fatura, cada uma com sua data e seu valor.
O que não é compra vem desmarcado; o que não deu para ler aparece com aviso, sem sumir.
Nada muda na aparência nem nos lançamentos já gravados.

## Arquivos que mudam
- `src/domain/pdf-linhas.ts` (novo): junta textos por altura em linhas, acha as colunas e dá a ordem.
- `src/domain/pdf-compras.ts` (novo): lê data, valor, compras e casos da R6.
- `src/domain/import-pdf.ts`: monta a prévia com os dois acima; sem corte de 300; confiança nova.
- `src/lib/parse-pdf.ts`: devolve os textos com posição.
- `src/application/import-pdf.ts`: uma função de leitura para o site e a API; gravação tudo ou nada.
- `src/app/actions/import-pdf.ts`, `src/app/api/v1/import/pdf/parse/route.ts`: usam essa função.
- `src/components/import-pdf-panel.tsx`: sem corte de 100.
- `e2e/apoio/pdf.ts`: várias linhas, posições, colunas e acentos.

## Banco
Sem migração.

## Como resolver os pontos delicados
1. **Altura:** mesma linha se a diferença for menor que metade da letra. Textos quase colados viram uma palavra.
2. **Colunas:** há segunda coluna quando, em 2 ou mais linhas, uma data vem depois de um valor no mesmo alinhamento. Só textos desse alinhamento vão para a direita. Assim, título à esquerda não afeta a direita (CA16), e um "Vencimento" no alto não vira compra.
3. **"03/12":** sem ano, só é data no começo da linha, da coluna ou depois de um valor. No resto, é parcela.
4. **Texto antes da data:** com valor, aparece ignorada; sem valor, não aparece (R5 exige começar com data).
5. **Texto depois do valor:** não conta, salvo outro valor (inválida) ou outra data (nova compra).
6. **`ignore`:** a R6 já marca na leitura; depois, só a pessoa muda (050).
7. **Só linhas ignoradas:** a confiança fica 0%, como hoje sem linhas válidas.

## Testes escritos antes
- CA1 a CA6, CA15, CA16: `src/application/leitura-fatura.test.ts`, do PDF ao resultado, com o leitor real.
- CA7: mesmo arquivo (120 e 301 linhas); tela em `e2e/importar-fatura.spec.ts`.
- CA8: `pdf-compras.test.ts`, com relógio fixo.
- CA9: `leitura-fatura.test.ts` e aviso em `e2e/importar-fatura.spec.ts`.
- CA10: `leitura-fatura.test.ts`, rota (400) e tela.
- CA11: `leitura-fatura.test.ts` e gravação em `import-pdf.test.ts`.
- CA12: `e2e/importar-fatura.spec.ts`, com cartão próprio e conta B.
- CA13: `src/app/api/v1/import/pdf/parse/route.test.ts`.
- CA14: teste que procura `.pdf` no Git; testes da 050 sem mudança de resultado.

## Tarefas
- [ ] T1. Gerador de PDFs fictícios e fatura F (R11; CA1–CA7).
- [ ] T2. Textos com posição e linhas visuais (R1; CA1–CA4).
- [ ] T3. Data e valor (R3, R4; CA6, CA8).
- [ ] T4. Compras, inválidas e duas colunas (R2, R5, R7, R8; CA5, CA6, CA9).
- [ ] T5. Linhas ignoradas e títulos (R6; CA2, CA11, CA15, CA16).
- [ ] T6. Confiança e cortes (R8, R9; CA7, CA9).
- [ ] T7. Leitura única no site e na API, e PDF sem compras (R10; CA10, CA13).
- [ ] T7a. Garantia do PM: a importação grava tudo ou nada. Erro em qualquer linha marcada: nenhuma é gravada e a pessoa vê a mensagem de falha. Teste (`import-pdf.test.ts`): falha forçada na linha 150 de 301, zero lançamentos gravados.
- [ ] T8. Navegador, conta B, varredura de `.pdf` (CA7, CA12, CA14).
- [ ] T9. Rodar tudo, capturas, spec e inventário `implemented`, PR.

## Riscos
- **Bancos reais:** os testes são fictícios; posição dos textos varia. Por isso o seu teste com 2 bancos é obrigatório.
- **Colunas com só uma linha lado a lado:** lidas pela R2, mas sem separar títulos.
- **Importar centenas de linhas:** a gravação é linha a linha; medir com 301. A T7a já grava em lote, numa operação só.
- **Android:** usa a mesma API e recebe mais linhas; o formato não muda.
- **Até a 054:** importar a mesma fatura de novo grava em dobro.

## O que depende do PM
Aprovar este plano. Antes do `verified`, testar no site local com faturas de 2 bancos, fora do projeto. Sem conta, chave ou artboard novo.
