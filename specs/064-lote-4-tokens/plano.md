# Plano · 064 Tokens (lote 4)

## Resumo para o PM
1. Os valores visuais escritos "na mão" no estilo do site passam a vir da lista única de tokens; quase nada muda na tela.
2. Mudam de propósito: títulos mais leves (700), saldo com o mesmo raio dos outros cartões e, no escuro, fundo escurecido visível e sem sombras.
3. Em telas maiores que 1280 px, o conteúdo para em 960 px e fica centralizado. Um PR, com capturas antes e depois.

## Arquivos que mudam
- `packages/design-system/src/core/tokens.ts`: `scrim` vira `{ claro, escuro }`; tokens novos: raio de cartão (16), pesos (de `typography.weights`), letter-spacing (−0,02 / −0,04 / 0,04em), bordas (1 / 1,5), larguras (diálogo 440, filtro 240, frase do vazio 420), FAB (56), trilho do medidor (8), selo (2), cores de info (claro e escuro = seleção), elevação no escuro (`none`).
- `packages/design-system/src/core/css.ts`: gera os tokens novos; no bloco escuro, `--md-scrim`, `--elevation-*: none` e contorno flutuante (`--contorno-flutuante: 1px solid var(--md-line)`; no claro, `none`).
- `packages/design-system/src/core/tokens.css`: regerado com `npm run gen:css` (nunca à mão).
- `packages/design-system/src/web/base.css`: troca dos literais pelos tokens; BlocoSaldo com o raio de cartão; títulos (cabeçalho, Ano, diálogo, folha, painel, cartão, entrada) com o peso 700; FAB com `bottom: calc(...)`; banner info com os tokens de info; popover e menu de ações com o contorno; `.mo-shell__cabecalho` e `.mo-shell__conteudo` com `max-width: calc(var(--content-max-width) + 2 * var(--grid-margin-desktop))` e `margin-inline: auto`.
- `src/app/globals.css`: pesos (700/800) e bordas de 1 px por token; `.aj-h2` (título 20) com 700.

## Banco
Sem migração.

## Testes escritos antes
- `packages/design-system/tests/tokens-literais.test.ts` (novo): **CA1** varre `base.css` e `globals.css` (hex/rgba, `font-weight` numérico, `letter-spacing` numérico, borda de 1/1,5 px, 440/240/420/92px/56px), com a lista de exceções dos lotes 5 e 8; **CA2** confere no `tokens.css` gerado os tokens de R2 a R9.
- `tokens-sync.test.ts` (existe): **CA2**.
- `contraste.test.ts`: **CA4** compõe o scrim escuro sobre a superfície e mede cartão sobre ele ≥ 1,5:1; **CA7** "Desfazer" (`snackbarAction`) sobre o snackbar ≥ 4,5:1 nos dois temas.
- `e2e/lote-4-tokens.spec.ts` (novo): **CA3** raio do BlocoSaldo = 16 em 1280; **CA5** no escuro, `box-shadow: none` em cartão e popover, popover com borda de 1 px, e no claro sombra igual à de hoje; **CA6** peso 700 nos títulos e 800 no valor do saldo e totais; **CA8** em 1600 px, conteúdo de 960 centralizado e cabeçalho alinhado, e em 1280 a largura igual à de hoje; **CA9** cor do banner info igual à de antes; **CA11** sem rolagem lateral em 360 e 390.
- **CA10**: capturas `CAPTURAS=antes` e `depois` no mesmo dia, mais `comparar.mjs`; só as telas esperadas mudam.

## Tarefas
- T1. Capturas "antes" (CA10).
- T2. Testes de CA1, CA2, CA4 e CA7 (falhando).
- T3. Tokens novos em `tokens.ts` e `css.ts`; regerar `tokens.css` (R1, R3, R4, R8; CA2, CA4).
- T4. `base.css` e `globals.css` sem literais: pesos, letter-spacing, bordas, larguras, FAB, medidor, selo, marca (R9; CA1).
- T5. Raio do BlocoSaldo e peso 700 nos títulos (R2, R5; CA3, CA6).
- T6. Contorno do popover e do menu; banner info nos tokens (R4, R8; CA5, CA9).
- T7. Shell com 960 px centralizado (R7; CA8).
- T8. e2e `lote-4-tokens.spec.ts`; `npm test`, `npx tsc --noEmit`, `npm run lint`, testes do DS, `npm run test:e2e` (CA11).
- T9. Capturas "depois", comparação e lado a lado das que mudaram para o PM (CA10).

## Riscos
- e2e e snapshots que conferem peso 800 ou raio 20 do saldo (062, 063) vão falhar de propósito: ajustar só esses, citando a 064.
- `--elevation-*: none` no escuro também tira a sombra do snackbar e do FAB do DS; é o pedido (R4), mas confirmar nas capturas.
- O shell centralizado não pode afetar 720 a 1280 px nem o popover de Alertas, que se posiciona pelo botão (063 R18).
- O app nativo não importa `scrim` nem `elevation` no escuro (conferido); mudar o formato do `scrim` não o afeta.

## O que depende do PM
- Aprovar as capturas lado a lado (T9) antes de qualquer snapshot ser atualizado.
- Nada de contas ou chaves.
