# Plano · 055 Mês da parcela k/N

Aprovado pelo PM em 30/11/2026. Cuidado pedido: a mudança no seletor não altera a aparência de Lançamentos, Categorias, Resumo e Simulador; conferir com os testes e captura antes e depois de cada tela.

## Resumo para o PM
A parcela importada passa a cair no mês da fatura em que é cobrada, nos dois formatos de data do banco.
Fatura só de parcelas pede o mês antes de importar; a parcela já lançada é reconhecida mesmo com outra data.
Nada já gravado muda de mês.

## Arquivos que mudam
- `src/domain/mes-parcela.ts` (novo): período, mês de cada linha, se precisa do mês e quais opções. Puro; usa `competenciaCartao` da 006.
- `src/domain/import-pdf.ts`: a linha ganha `leitura` (`compra`, `naoCompra` ou `faturaSeguinte`), que não muda quando a pessoa marca ou desmarca.
- `src/domain/duplicata-fatura.ts`: casa também pelo mês, depois da data; idem nas parcelas da 1/N.
- `src/application/import-pdf.ts`: grava o mês calculado; comparação e confirmação recebem `mesFatura` e o fechamento; a busca de lançamentos passa a ser por datas ou meses.
- `src/app/actions/import-pdf.ts`, `src/app/api/v1/import/pdf/comparar/route.ts`, `confirm/route.ts`: `mesFatura` opcional.
- `src/app/app/ajustes/importar-fatura/page.tsx`: envia o fechamento do cartão à tela.
- `src/components/import-pdf-panel.tsx`: campo com o `Select` do design system, que já mostra erro. Meses agrupados por ano.
- `packages/design-system/src/web/select.tsx`: `role="alert"` no erro.
- `src/domain/CLAUDE.md`, `src/app/api/v1/README.md`: regra da D-17 e o campo novo.

## Banco
Sem migração. A trava da 054 continua.

## Pontos da conferência
- **Testes da 054:** CA12, CA13 e CA18 informam 2026-06 ao importar só a 02/03; resultados iguais. CA11 só compara e não muda.
- **O que a leitura ignorou:** fica em `leitura`, separado de `ignore`. Prévia antiga, sem `leitura`, usa `ignore`.
- **Busca:** datas da fatura ou, para parcelas, os meses calculados (inclusive os que a 1/N geraria), sempre no orçamento da sessão.
- **Estorno k/N:** só pede o mês com "Importar como receita".
- **Erro no campo:** `Select` do design system, em vez do seletor antigo.
- **Sem fechamento** (limite conhecido): vale o limite da R3; sem tratamento extra.

## Decisões do plano
- Ordem de quem casa: data e valor exato; data e valor próximo; mês e valor exato; mês e valor próximo.
- O servidor exige o mês só se, depois das duplicatas, sobrar k/N a gravar. Cartão é conferido antes (404 vem primeiro).
- Escolher o mês refaz a comparação; Confirmar espera o fim dela, como na 054. Com erro, o foco vai ao campo.
- Desmarcar todas as k/N esconde o campo e guarda a escolha.

## Testes escritos antes
- `mes-parcela.test.ts`: CA1 a CA16, CA26 e CA27, só as contas; opções da R4; prévia antiga sem `leitura`.
- `duplicata-fatura.test.ts` (domínio): CA19 a CA21; ordem de quem casa; 1/3 e 2/3 marcadas na mesma fatura com datas diferentes.
- `import-pdf.test.ts` ou `mes-da-fatura.test.ts` (novo, com PDF e banco): CA1 a CA23 e CA26 a CA28, nos cartões 20, 5 e sem.
- `rotas.test.ts`: CA11 (400), CA23 (404), CA24, CA28 (mês desprezado); comparar com mês inválido.
- `confirmacao-dupla.pg.test.ts`: duas confirmações do CA2 ao mesmo tempo, uma grava.
- `e2e/importar-fatura.spec.ts`: CA11, CA24 e CA28 (trocar cartão); novo PDF limpa; teclado; 390 px, sem erro no console.
- CA25: rodar tudo e varrer `.pdf`.

## Tarefas
- [x] T1. Marca `leitura` (R1, R8; CA12).
- [x] T2. Período e mês da k/N (R1 a R3, R7; CA1 a CA10, CA13, CA15).
- [x] T3. Sem referência e próximas faturas (R4, R5; CA11, CA14, CA26, CA27).
- [x] T4. Duplicata pelo mês (R6; CA17 a CA22).
- [x] T5. Gravação e comparação no servidor (R4, R6 a R8; CA1 a CA23, CA28).
- [x] T6. API e aplicativo antigo (R4, R8; CA11, CA23, CA24).
- [x] T7. Campo na tela e estados (R4; CA11, CA16, CA28).
- [x] T8. Navegador, 390 px, claro e escuro (CA24).
- [x] T9. Rodar tudo, spec e inventário `implemented`, resumo, PR.

## Riscos
- **Editar em Lançamentos** ainda desfaz o mês, até a 057.
- **Duplicata a mais:** compras na mesma loja com mesmos valor, k/N e mês podem vir desmarcadas (aceito, D-17).
- **`role="alert"` no `Select`:** vale também em Lançamentos, Categorias, Resumo e Simulador; os testes de navegador dessas telas rodam.
- **Aba aberta na publicação:** fatura só de parcelas recebe o erro; basta recarregar.
- **Android nativo:** idem, sem o campo.
- **Datas sem ano:** em janeiro, o período sai errado até a 056.

## O que depende do PM
Aprovar este plano e as capturas do campo (não há artboard). No fim, a fatura real no site local.

## Verificação (30/11/2026)
- 416 testes de código, 5 de PostgreSQL, tipos e lint limpos; 67 de navegador passam, 1 pulado (spec 053).
- Seletor: 36 de 36 arquivos iguais byte a byte antes e depois (Lançamentos, Categorias, Resumo, Simulador; 1280 e 390 px; claro e escuro; com painel e erro).
- Mudou do plano: `src/app/api/v1/README.md` não descreve esta API e não foi alterado.
- Não verificado: fatura real (PM); cartão sem fechamento no navegador (coberto com banco); Android; Neon; leitor de tela real.
- Navegador: Chrome instalado, porque o Chromium do Playwright não está na máquina.
- Achado fora do escopo: `POST /api/v1/cartoes` grava fechamento 1 quando ele não é enviado.
