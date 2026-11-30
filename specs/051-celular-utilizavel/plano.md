# Plano · 051 Celular utilizável

Aprovado pelo PM em 30/11/2026. No fim: capturas lado a lado em 390 e 1280 px, lista dos testes antigos trocados e o que não foi verificado; PR sem juntar.

## Resumo para o PM
No celular, os formulários passam a abrir como folha por cima da barra, e dá para tocar em Salvar.
O aviso com Desfazer fica sempre visível, nada passa da largura da tela e Ajustes abre no menu.
No computador, o plano do item passa a abrir por cima, como painel lateral.

## Arquivos que mudam
No design system (`packages/design-system/src`):
- `core/tokens.ts`, `core/css.ts`, `tokens.css` gerado: camadas, topo da folha, altura de 90%, largura de 460 px, cor do fundo escurecido e `--entrada-largura` (R1, R2, R9).
- `tests/tokens-sync.test.ts`: ignora a diferença de quebra de linha do Windows (R9).
- `web/foco.ts`: pilha de aberturas; Esc e Tab só valem para a de cima; foco inicial no primeiro campo (R7).
- `web/historico.ts` (novo): voltar do navegador fecha só o de cima (R7).
- `web/formulario-container.tsx`, `base/contratos.ts`: folha abaixo de 720 px por padrão, corpo que rola, rodapé fixo, espaço para uma pergunta dentro; saem `folhaNaEstreita` e `encaixado` (R2, R3).
- `web/dialogo.tsx`, `painel.tsx`, `snackbar.tsx`, `navegacao-principal.tsx`, `base.css`: camadas, aviso fixo, pílula só no ícone e o que hoje passa da tela (R1, R4, R5, R8).

Nas telas:
- `lancamentos-tela.tsx`: Corrigir parcelamento dentro do formulário (R3).
- `orcamento-tela.tsx`: plano sobreposto (R3).
- `cartoes-tela.tsx`, `categorias-tela.tsx`: sem as opções removidas (R3). Nova categoria já só existe em Ajustes.
- `ajustes-moldura.tsx`, `ajustes/page.tsx`, `ajustes/simulador/page.tsx`: menu, Voltar, Simulador fora (R6).
- `globals.css`: camada do "pular para o conteúdo" (R1).

## Banco
Sem migração.

## Notas da conferência
1. **Corrigir parcelamento:** toque fora e voltar também voltam ao formulário preenchido (PM, 29/11).
2. **Voltar do navegador:** abrir cria um passo no histórico. Voltar fecha e consome o passo; Cancelar, Salvar, Esc e toque fora o retiram. Se o endereço mudou no meio, não retira nada. Diálogo sobre a folha tem o próprio passo.
3. **Foco no plano:** valor do mês, sem selecionar o texto.
4. **Barra em 360 px:** largura pelo conteúdo, medida no teste.
5. **Ajustes em 960 px:** `/app/ajustes` desenha menu e Categorias; o estilo esconde Categorias abaixo de 960 px. "Itens arquivados" abre a aba pelo endereço, como hoje. Endereço antigo com parâmetros continua a funcionar.
6. **720 a 959 px:** o menu de Ajustes sai do lado da página; a lateral da casca fica.
7. **Testes antigos:** trocar os que esperam Corrigir como diálogo, Ajustes abrindo em Categorias, Simulador no menu e plano encaixado. A lista vai no PR.
8. **Teclado aberto:** 390×500 no teste; no celular real, o PM.

## Testes escritos antes
- `tests/web/foco.test.tsx`, `componentes-3.test.tsx`: Esc e Tab só no de cima, foco inicial, rodapé, pergunta dentro (CA5, CA9).
- `tests/web/historico.test.tsx` (novo): um passo por abertura, nenhum sobrando (CA9).
- `tokens-sync.test.ts`: LF e CRLF; teste que acusa `z-index` fora dos tokens (CA10).
- `e2e/celular.spec.ts` (novo), 390 e 719 px, claro e escuro onde a R10 pede: CA1 a CA3, CA5 a CA7, CA9, CA11; 720 e 1280: CA4.
- `e2e/ajustes.spec.ts`: CA8.
- `e2e/parcela-n.spec.ts` (060): CA18 em 390 px com **toque** em Salvar, sem o atalho do teclado.

## Tarefas
- [ ] T1. Tokens, gerador e sincronia (R9; CA10).
- [ ] T2. Pilha de foco e histórico, só com testes (R7; CA9).
- [ ] T3. Folha, painel e rodapé (R2; CA1, CA3, CA4).
- [ ] T4. Camadas e Resumo (R1, R8; CA2).
- [ ] T5. Orçamento, Cartões e Categorias (R3; CA1, CA4).
- [ ] T6. Corrigir parcelamento dentro do formulário (R3; CA5).
- [ ] T7. Aviso fixo (R4; CA6).
- [ ] T8. Larguras e barra (R5; CA7).
- [ ] T9. Ajustes (R6; CA8).
- [ ] T10. Escuro e menos movimento (R7, R10; CA9, CA11).
- [ ] T11. **CA18 da 060 em 390 px**, por toque; marcar o critério se passar.
- [ ] T12. Rodar tudo, capturas lado a lado em `auditoria-visual/lote-1/`, documentos, PR sem juntar na main.

## Riscos
- **Voltar do navegador** é o ponto mais delicado: pode deixar passo sobrando ou tirar a pessoa da página. Por isso a T2 vem antes das telas.
- **Todas as telas mudam de aparência em 390 px**, e o plano muda em 1280 px. Comparo as outras telas em 1280 px com as de antes: só devem mudar painel, aviso e Orçamento com plano. Outra mudança: paro e mostro.
- **059:** a pergunta "Copiar o plano?" passa a abrir sobre o painel; os testes dela rodam de novo.
- **Importar fatura e planilha** podem passar da tela em 390 px (GAP-021): a tabela rola dentro; a coluna Valor cortada fica para o lote 6.

## O que depende do PM
- Aprovar este plano.
- Aprovar as capturas e testar no próprio celular antes de `verified`.
- Artboard da folha não existe: vale topo de 28 px e puxador cinza.
