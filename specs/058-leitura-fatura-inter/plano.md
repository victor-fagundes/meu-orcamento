# Plano · 058 Leitura da fatura do Inter

Aprovado pelo PM em 30/11/2026, com dois ajustes, cada um com teste: (1) o "+" só marca estorno em "+ R$" ou "+R$"; (2) nenhuma linha com data some da prévia.

## Resumo para o PM
O crédito com "+ R$" passa a aparecer como estorno, e não é mais gravado como gasto.
A parcela fica com a descrição limpa, e o que já foi importado com a sobra "(Parcela )" não entra em dobro.
O boleto do Inter vem ignorado e não baixa a confiança; nada com data some, e nada já gravado muda.

## Arquivos que mudam
- `src/domain/pdf-compras.ts`: "+ R$" e "+R$" como sinal do valor (R1).
- `src/domain/pdf-inter.ts` (novo, sem I/O): reconhece o início do boleto (R6).
- `src/domain/import-pdf.ts`: identifica o banco antes de ler as páginas; aplica R5 a R7; tira a marca inteira da parcela (R3).
- `src/domain/duplicata-fatura.ts`: as duas chaves (data e mês) desprezam a sobra, só em parcela (R4). `normalizarDescricaoDuplicata` não muda: a planilha também usa.
- `e2e/apoio/fatura-i.ts` (novo): fatura I. `src/domain/CLAUDE.md`: D-19.
- Não mudam: tela, gravação, rotas e `src/lib/parse-pdf.ts`.

## Banco
Sem migração.

## Pontos da conferência
1. **Cabeçalho e boleto reais:** formato suposto. Último passo é o PM importar a fatura real; se sobrar linha, ele informa só as palavras, sem números.
2. **Boleto:** entra com `leitura: "naoCompra"`; não serve para achar o mês da fatura, mesmo marcado. Teste próprio.
3. **Dois k/N:** a forma escrita ("Parcela 03 de 12", "parc. 03/12") tem preferência; sem ela, vale o primeiro, como hoje. "LOJA 24/48 (Parcela 03 de 12)" → "LOJA 24/48", 3/12.
4. **Boleto em duas colunas:** começa na altura do título e vale para todas as colunas abaixo dele.
5. **CA18:** a regra é a 054, R10.

## Decisões do plano
- O "+" só é sinal no começo de uma palavra e com "R$" logo depois.
- Linhas do boleto não contam para descobrir as colunas: datas alinhadas criariam coluna falsa.
- Linha do boleto com valor inválido vem ignorada; para entrar, a pessoa corrige o valor e marca.
- Linha digitável: 47 dígitos nos blocos 5-5, 5-6, 5-6, 1 e 14; o código do banco antes dela não atrapalha.
- Parênteses só saem em par, em volta da marca. "LOJA - (Parcela 03 de 12)" fica "LOJA -", igual ao gravado sem a sobra.
- Descrição que era só a sobra se compara com "Sem descrição".

## Testes escritos antes
- `pdf-compras.test.ts`: CA3 (ajuste 1); dois valores com "+" continuam inválidos.
- `import-pdf.test.ts` (domínio): CA4; ponto 3.
- `pdf-inter.test.ts` (novo): título com e sem acento; linha digitável com código do banco antes; 46 dígitos não é boleto.
- `fatura-inter.test.ts` (novo, em `src/application`, com PDF e banco):
  - leitura: CA1, CA2, CA5 a CA8; ajuste 2 (toda linha com data segue na prévia); página depois do boleto; ponto 4;
  - gravação: CA9, CA10;
  - duplicata: CA11 a CA15; sobras "Parcela" e "()"; 1/N que não gera a parcela já gravada com a sobra;
  - mês: CA16, CA17; ponto 2;
  - outra conta: CA18.
- `rotas.test.ts`: CA1 e CA9 pela API; CA7 (400); CA18 (404).
- `e2e/importar-fatura.spec.ts`: CA9, CA10 e CA11; sinal na tela e no Status.
- CA19: suíte completa, tipos, lint e varredura de `.pdf`. Nenhum teste da 006, 050, 052, 054 e 055 pode ser alterado.

## Tarefas
- [x] T1. Fatura I e testes de leitura, falhando (CA1 a CA8).
- [x] T2. "+" como estorno (R1, R2; CA2, CA3).
- [x] T3. Descrição da parcela e comparação sem a sobra, no mesmo commit (R3, R4; CA4, CA11 a CA14).
- [x] T4. Linha com data não some (R5; CA1, CA5, CA7).
- [x] T5. Boleto, confiança e vazio (R6, R7; CA1, CA5 a CA8).
- [x] T6. Gravação, crédito antigo e mês da parcela (R2, R8; CA9, CA10, CA15 a CA17).
- [x] T7. API, outra conta e navegador (CA18, CA19).
- [x] T8. `CLAUDE.md` do domínio, inventário (`implemented`), resumo e relatório do que não foi verificado.

## Riscos
- **Em outros bancos:** "DISNEY + R$ 43,90", com o "+" solto, vira estorno e fica fora por padrão. Aparece com sinal e se corrige no campo Valor.
- **Cabeçalho com data** continua na prévia como "Sem descrição", ignorado (ajuste 2).
- **Boleto antes de compras na mesma página:** as compras abaixo dele vêm ignoradas e precisam ser marcadas.
- **Sobra no meio da descrição** ("LOJA (Parcela ) SP"): a R4 só trata o fim; reimportar traria essa linha como nova.
- **054 e 055:** a chave de duplicata muda; o teste de regressão é a suíte atual, sem alteração.
- **Crédito já gravado como gasto:** importar o estorno como receita sem excluir o gasto deixa os dois. Definido na D-19.

## O que depende do PM
- Aprovar este plano.
- No fim, importar a fatura real no site local e excluir à mão o crédito gravado como gasto.
