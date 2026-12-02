# Plano · 065 Lote 5: marca e acessibilidade

## Resumo para o PM
A marca fica igual no escuro, os campos ganham uma borda fina, e botões pequenos ficam fáceis de tocar.
Quem navega pelo teclado ou ouve a tela passa a encontrar título, conteúdo e nome de cada campo.
Endereço errado e falha geral ganham páginas próprias em português. Um PR só, sem mexer no banco.

## Arquivos que mudam
- `packages/design-system/src/core/tokens.ts`, `css.ts`, `web/tokens.css`: `brandInk`, `brandBlue`, `campoContorno` (claro #898C94, escuro #696B74) e as alturas de alvo (48) em token.
- `packages/design-system/src/web/marca.tsx` (novo): símbolo da marca, com tamanho por prop.
- `packages/design-system/src/web/campo-arquivo.tsx` (novo): `CampoArquivo`, com foco, 48 px e nome do arquivo.
- `packages/design-system/src/web/navegacao-principal.tsx`, `src/components/entrada-moldura.tsx`: usam `Marca`; a frase deixa de ser `h2`.
- `packages/design-system/src/web/base.css`: contorno em `.mo-campo__entrada`, `.mo-select__entrada` e no `CampoArquivo`; alvos de 48 px (setas, Voltar, sino, olho, cabeçalho do grupo, linha clicável da `Tabela`, botões do cabeçalho); fim das regras `.mo-entrada__marca-*` com `--md-text`/`--md-action`.
- `src/app/globals.css`: saem `.file-field`; a setinha de Categorias deixa de ser lida (desenho sem texto).
- `src/components/file-field.tsx`: removido; `import-planilha-panel.tsx` e `import-pdf-panel.tsx` usam `CampoArquivo`.
- `src/components/import-pdf-panel.tsx`: nomes "Importar linha n", "Data da linha n", "Descrição da linha n".
- `src/components/conta-tela.tsx`: "Esqueci a senha" com a classe do botão de texto.
- `src/components/casca-app.tsx`: único `main id="conteudo"`; telas, `loading.tsx` e `error.tsx` trocam `<main id="conteudo">` por `div`.
- `src/components/ano-tela.tsx`: título vira `h1`.
- `src/app/not-found.tsx` e `src/app/global-error.tsx` (novos; o segundo traz `html`, `body`, tema e CSS).
- `packages/design-system/src/native/reduzir-movimento.ts` (novo) e `dialogo.tsx`, `formulario-container.tsx`, `select.tsx`: `animationType="none"` com reduzir movimento.

## Banco
Sem migração.

## Testes escritos antes
- CA1: `e2e/lote-5.spec.ts` lê a cor da tinta e do azul na entrada, no escuro.
- CA2: `tests/web/lote-5.test.tsx` do DS: os dois arquivos usam `Marca`; nenhum `.tsx` tem #191C20 ou #0058BE.
- CA3: e2e, Tab até o campo de arquivo nas duas importações: anel de foco visível e altura ≥ 48.
- CA4: e2e em 390 px mede a caixa de cada alvo da lista (≥ 48 × 48) e confere o anel de foco em cada um (R3).
- CA5: `contraste.test.ts` ganha contorno × `card` e × `surface`, nos dois temas, ≥ 3,2.
- CA6: `tokens-literais.test.ts` passa a procurar alturas e larguras em px fixas (36, 40, 44) e os hex da marca; o comentário das exceções do lote 5 sai.
- CA7: e2e abre `/nao-existe` logado e sem sessão, e com tema escuro: texto do `web-404`, fundo escuro, botão leva a `/app/orcamento`.
- CA8: teste de unidade renderiza `global-error` e confere textos e "Tentar novamente".
- CA9: e2e mede o contraste do link na Conta nos dois temas (≥ 4,5).
- CA10: e2e na prévia da fatura com o PDF de teste confere os nomes acessíveis.
- CA11: e2e percorre as telas da lista e a 404: um `h1`, um `main`, um `#conteudo`, sem salto de título.
- CA12: e2e confere o nome acessível do botão de tipo ("Despesas") e `aria-expanded`.
- CA13: `tests/native/reduzir-movimento.test.ts` do DS, com `react-native` simulado.
- CA14: capturas antes e depois, no mesmo dia.

## Tarefas
- T1. Capturas "antes" (CA14).
- T2. Tokens de marca, contorno e alvos; testes de contraste e de literais (R1, R2, R4 · CA5, CA6).
- T3. `Marca` no DS; entrada e barra lateral passam a usá-la (R1 · CA1, CA2).
- T4. Contorno nos campos, na lista de escolha e no campo de arquivo (R4).
- T5. `CampoArquivo` no DS; trocar nas duas importações; remover `file-field` (R2, R3 · CA3).
- T6. Alvos de 48 px e foco nas peças da lista (R2, R3 · CA4).
- T7. Estrutura: `main` e `#conteudo` únicos, `h1` do Ano, frase da entrada, setinha de Categorias (R5, R6 · CA11, CA12).
- T8. Conta e prévia da fatura (R6 · CA9, CA10).
- T9. `not-found` e `global-error` (CA7, CA8).
- T10. Reduzir movimento no DS nativo (R7 · CA13).
- T11. Tipos, lint, testes, rodada e2e completa, capturas "depois" e lado a lado.

## Riscos
- Trocar o `main` das telas pode quebrar testes que procuram `main#conteudo` e o "Pular para o conteúdo" (`casca.spec.ts`).
- Cabeçalho do grupo e linhas com 48 px espicham Orçamento e Lançamentos; várias capturas mudam.
- A borda aparece em todos os campos.
- `global-error` não herda o layout: tema e fonte precisam vir nele.
- Se simular `react-native` no Vitest não der, o CA13 testa a função que escolhe a animação.
- Testes de importação que acham o campo de arquivo pelo rótulo.

## O que depende do PM
- Aprovar este plano.
- Nas capturas: se a borda ficou leve ou pesada, e aprovar os snapshots novos.
- A 404 segue o tema escolhido no site, como as outras telas (a troca em Conta é do lote 6, GAP-051).
