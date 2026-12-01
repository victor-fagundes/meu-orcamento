# Plano · 053 Setas de mês em Orçamento e Lançamentos

Aprovado pelo PM em 30/11/2026, com a frase do vazio e os dois GAPs (o do fuso em P2).

## Resumo para o PM
As setas aparecem em Orçamento e Lançamentos, e o botão desce quando não cabe.
O filtro de item passa a dizer por que a lista está vazia.
O Resumo não muda. Sem banco novo nem migração.

## Arquivos que mudam
- `src/components/casca-app.tsx`: setas nas três telas com mês; botão que desce só em Orçamento e Lançamentos.
- `packages/design-system`: `ShellApp` (opção de o botão descer), `CabecalhoTela` (sai a opção que escondia as setas), `CartaoVazio` (botão contornado opcional), `base.css`.
- `src/app/app/lancamentos/page.tsx` e `src/application/itens.ts`: nome do item filtrado, só na conta da sessão.
- `src/domain/lancamentos-lista.ts`: qual vazio mostrar; item inválido ou de outra conta é ignorado.
- `src/components/lancamentos-tela.tsx`: nome no campo, cartão vazio e "Limpar filtro".
- `error.tsx` de Orçamento e Lançamentos: ver "Achado".

## Pontos da conferência
1. **Foco:** "Limpar filtro" leva ao campo Item.
2. **Arquivado:** a busca do nome inclui itens arquivados.
3. **CA8:** data fixa no navegador e no servidor. A divergência de fuso fica no GAP-040 (P2).
4. **CA12:** teste primeiro; se o aviso sumir na troca de mês, sobe para a estrutura comum.
5. **CA14:** servidor só de teste faz falhar a leitura de um mês combinado. Não vai para produção.
6. **CA16:** captura do Resumo antes do código, com conta própria, dados fixos e mês passado; depois, comparação ponto a ponto.
7. **CA17:** "título sem mês, sem flutuante, e Sair" vira "setas só nas telas com mês, sem flutuante, e Sair"; "Fixas marcada, categorias fechadas e sem setas na página" vira "Fixas marcada, categorias fechadas e setas no cabeçalho".

## Achado (CA14)
Pelo código, depois de uma falha ao abrir um mês, as setas mudariam o endereço sem sair da tela de erro, e "Tentar de novo" não buscaria os dados. Confirmar com teste e corrigir em Orçamento e Lançamentos. O Resumo fica no GAP-041 (P2).

## Frase do vazio
Título "Nenhum lançamento de {item} neste mês.", frase "Limpe o filtro de item para ver os outros lançamentos." e botão "Limpar filtro".

## Tarefas
- [x] T0. Plano gravado e capturas do Resumo antes do código (CA16).
- [x] T1. Testes do filtro e da outra conta falhando; depois a regra (CA6, CA15).
- [x] T2. Cabeçalho no design system, com testes (CA10).
- [x] T3. Setas ligadas e testes de navegação (CA1 a CA5, CA7 a CA9, CA11, CA13, CA17).
- [x] T4. Vazio do item e foco (CA6).
- [x] T5. Aviso com Desfazer e falha ao carregar (CA12, CA14).
- [x] T6. Capturas em 390 e 1280 px, claro e escuro, ao lado do artboard, e comparação do Resumo.
- [x] T7. Tipos, lint e todos os testes; spec e inventário `implemented`; resumo e backlog.

## Riscos
- **Resumo:** usa o mesmo cabeçalho; o CA16 protege.
- **Entre 720 e cerca de 1100 px:** o botão pode ficar na segunda linha, conforme o título.
- **Navegador de teste:** Edge instalado, sem mudar a configuração do projeto.
- **GAP-029:** falha só na rodada completa é relatada com o resultado do arquivo sozinho.

## Depende do PM
Aprovar as capturas da T6.
