# Plano · 067

Aprovado pelo PM em 2 dez, com o botão da lateral "+ Registrar" e o espaço no fim das 4 telas no celular.

## Resumo para o PM
- O formulário de registrar sai de dentro de Lançamentos e passa para a moldura comum, que todas as telas usam.
- No computador, o botão fica no topo da barra lateral; no celular, o botão flutuante fica em quatro telas, e o aviso de Desfazer sobe acima dele.
- O formulário abre na data certa do mês da tela, e a tela aberta se atualiza sozinha depois de salvar.

## Arquivos que mudam
- `src/domain/registro-data.ts` (novo): `dataInicialRegistro(mesDaTela | null, hoje)` (R4).
- `src/components/formulario-lancamento.tsx` (novo): os campos do formulário (item, valor, data, descrição, pagamento, cartão, parcelas), tirados de `lancamentos-tela.tsx` sem mudar texto nem regra; a edição continua usando-os.
- `src/components/registrar-lancamento.tsx` (novo): provedor da casca. Abre o painel "Registrar lançamento", busca itens e cartões ao abrir, grava com `criarLancamentoAction`, mostra "Lançamento salvo.", chama `router.refresh()` e devolve o foco a quem abriu. Exporta `useRegistrar()` com `abrir(origem)` e `focarBotao()`.
- `src/app/actions/lancamentos.ts`: `opcoesRegistroAction()`, itens e cartões ativos da conta da sessão.
- `src/components/casca-app.tsx`: envolve a casca no provedor; passa o botão da lateral e o flutuante ao `ShellApp`, com o flutuante só nas áreas que a R2 lista.
- `src/components/lancamentos-tela.tsx`: sai o "Registrar" do cabeçalho e o modo "novo"; o vazio chama `abrir("vazio")`; o foco que ia a `#registrar` vai a `focarBotao()`.
- DS `contratos.ts`, `shell-app.tsx` e `fab.tsx`:
  - `ShellApp` ganha `acaoPrincipal` (topo da lateral) e `flutuante`;
  - o `Fab` web passa a desenhar o botão, só abaixo de 720 px.
- DS `tokens.ts`: `fabAltura` passa de 56 para 48; rodar `gen:css`. `base.css`:
  - flutuante com o anel de foco e `z-index` de navegação;
  - aviso acima do botão quando a casca tem flutuante;
  - espaço no fim do conteúdo em Resumo, Orçamento, Lançamentos e Ano (R7);
  - botão da lateral com a largura dela.

## Banco
Sem migração.

## Testes escritos antes
- Unidade `registro-data.test.ts` (CA3): mês atual → hoje; out/2026 com hoje 2026-12-02 → 2026-10-01; sem mês → hoje; virada de ano.
- DS `componentes-3`: `ShellApp` desenha `acaoPrincipal` e `flutuante`; o `Fab` tem nome acessível próprio (CA2, CA7).
- e2e `navegacao-067.spec.ts`:
  - CA1: botão da lateral nas 6 telas, em 1280 px.
  - CA2: botão flutuante em 4 telas e ausente em 3, com "+ Registrar", o nome e 48 px.
  - CA3: data em Orçamento de out/2026, em Resumo, em Ano e em Ajustes no computador.
  - CA4: centavos sobem no Resumo, no Orçamento e no Ano, e a linha nova aparece em Lançamentos.
  - CA5: o parcelado aberto pelo Orçamento grava 3334, 3333 e 3333.
  - CA6: falha por rota interceptada.
  - CA7: teclado, anel de foco, Esc e Salvar devolvem o foco ao botão, alvo de 48 px. Também o foco depois de editar um lançamento que muda de mês (ponto 1).
  - CA8: aviso e botão sem interseção; rodapé acima do botão com 20 lançamentos.
  - CA9: barra em 360 e 390 px; o botão flutuante atrás do fundo escurecido.
  - CA10: sem sessão vai para Entrar; item de outra conta responde 404.
  - Ponto 2: a posição de rolagem fica igual depois de abrir e fechar o formulário.
- CA11: capturas antes e depois e `comparar.mjs`; em 390 px, o último item de Resumo, Orçamento, Lançamentos e Ano rolado até o fim, acima do botão flutuante (PM).

## Tarefas
- T1. Domínio: `dataInicialRegistro`, com o teste antes (R4 · CA3).
- T2. DS: `fabAltura`, `Fab` web, `ShellApp` com `acaoPrincipal` e `flutuante`, CSS do aviso, do fim do conteúdo e das camadas, com os testes do DS (R2, R6 a R8 · CA2, CA7 a CA9).
- T3. Separar `formulario-lancamento.tsx` de `lancamentos-tela.tsx`, sem mudar o comportamento: os e2e de Lançamentos continuam passando (R3).
- T4. Provedor `registrar-lancamento.tsx` e `opcoesRegistroAction`, ligados na casca. Estados:
  - carregando: o botão Salvar fica desligado e a lista não aparece vazia;
  - erro: `role="alert"`;
  - sem itens (R1 a R5 · CA1, CA4 a CA6, CA10).
- T5. Lançamentos:
  - tirar o "Registrar" do cabeçalho;
  - o estado vazio passa a usar o provedor;
  - o foco depois de editar vai ao botão da casca;
  - atualizar os e2e que usam `#registrar` (8 arquivos) e o "sem flutuante" do `casca.spec.ts`.
- T6. e2e `navegacao-067.spec.ts`, a rodada local em partes, as capturas e a comparação de tipografia do botão com o artboard (CA11).
- T7. Spec e inventário: `implemented`. Atualizar o resumo do produto, na Casca.

## Riscos
- Separar o formulário (cerca de 300 linhas) pode mudar foco ou ordem dos campos; a T3 vem sozinha, conferida pelos e2e de Lançamentos.
- O flutuante pode tapar o fim de Resumo e Orçamento: o CA8 cobre Lançamentos, as capturas as outras.
- O `casca.spec.ts` tem 2 falhas antigas na main (GAP-015), que não contam como novas.

## O que depende do PM
- Aparência do botão da lateral e o espaço no fim das 4 telas, nas capturas. Texto sem itens aprovado (2 dez).
