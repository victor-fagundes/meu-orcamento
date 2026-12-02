# 064 · Tokens (lote 4 da correção visual)

Status: implemented · Implemented: 2026-12-02 · Ready: PM, 2026-12-02 · Conferida, com 4 ajustes · Criada: 2026-12-02 · Perguntas respondidas: PM, 2026-12-02 (D-27) · Depende de: 062, 063 · Origem: auditoria visual (2.3, seção 5 "Lote 4", G5, G14, G22, G35; 02 §2, §3, §5, §8, §9), D-13, D-14, D-26, D-27

## Objetivo
Pôr em token os valores visuais que hoje estão escritos direto no CSS do web, e aplicar as decisões de token que faltam (raio 16, título 700, 960 px, scrim e sombras no escuro). As telas herdam a correção sem mudar a montagem.

## Já resolvido (código, 2 dez)
- G5: `entradaLargura` está no gerador (`css.ts`), `tokens.css` bate com ele e `tokens-sync.test.ts` passa, também no GitHub ("Testes do design system").
- Scrim: o token `--md-scrim` existe e é usado nos dois fundos (051). Falta só o valor do escuro.
- Cartões: todos usam 16 (`--radius-xl`), exceto o BlocoSaldo (20).
- Larguras do painel (460), popover (360), busca (360), puxador e alturas de controle (48, 56, 20…) já viraram token na 051 e na 063.

## Regras de negócio
- **R1. Gerador.** Todo token novo nasce em `tokens.ts` e chega ao `tokens.css` pelo `gen:css`; o CSS nunca é editado à mão. O teste de sincronia continua passando.
- **R2. Raio do cartão web (D-14).** Token de raio de cartão = 16. Todo cartão do web o usa, inclusive o BlocoSaldo, que hoje tem 20.
- **R3. Scrim por tema (G22, D-27).** Claro como hoje, rgba(25, 28, 32, 0,32). Escuro: preto com 60%, rgba(0, 0, 0, 0,6).
- **R4. Sombras no escuro (TEMA-ESCURO, D-27).** No escuro, elevação 1, 2 e FAB ficam sem sombra; a separação é pela cor (cartão sobre fundo). O popover de Alertas e Semana e o menu de ações ganham contorno de 1 px na cor de linha. Diálogo e folha já têm o fundo escurecido.
- **R5. Peso do título (D-14, D-27).** Peso 700 em todos os títulos de 28 e 20 px: cabeçalho das telas, Ano, diálogo, folha, painel, cartão e entrada. Valor do saldo, totais, botões, marca e destaques da tabela continuam 800. O peso vem de token, não de número.
- **R6. "Desfazer" (D-14, D-27).** Cor de ação do tema oposto, por token: #ADC6FF no claro, #0058BE no escuro (como hoje).
- **R7. Largura do conteúdo (D-13, G35, D-27).** A partir de 720 px, cabeçalho e conteúdo da área logada medem no máximo 960 px (`--content-max-width`), na mesma coluna, centralizada no espaço ao lado da barra lateral. Até 1280 px nada muda (1280 − 240 − 2×40 = 960).
- **R8. Info (DECISOES §54).** Tokens semânticos de info (fundo e texto), com os valores de hoje do banner info (seleção). O banner passa a usá-los.
- **R9. Demais valores em token, sem mudança visual:**
  - pesos 400, 500, 700 e 800 (de `typography.weights`);
  - letter-spacing −0,02em, −0,04em e 0,04em;
  - bordas de 1 px (linha) e 1,5 px (contorno);
  - larguras do diálogo (440), do select dos filtros do Resumo (240) e da frase do cartão vazio (420);
  - FAB do design system (o web não usa FAB): altura 56, raio de token e `bottom: calc(var(--bottom-bar-height) + var(--space-4))`;
  - trilho do medidor (8) e selo (padding 2);
  - marca da barra lateral: espaços pela escala (gap 12, padding 8 e 16).

## Critérios de aceite
Teste antes do código. Claro e escuro, em 390 e 1280 px.
- [x] **CA1.** Um teste varre `base.css` e `globals.css` e falha se houver cor fixa (hex ou rgba), `font-weight` numérico, `letter-spacing` com número, borda de 1 ou 1,5 px escrita direto, ou um dos valores de largura e altura da R9 escrito direto. Exceções listadas no próprio teste: as do lote 5 (marca, alvos de toque) e as do lote 8 (importação) (R9).
- [x] **CA2.** `tokens-sync.test.ts` passa; o teste novo confere que os tokens de R2 a R9 existem no `tokens.css` gerado (R1).
- [x] **CA3.** BlocoSaldo do Resumo em 1280 px com raio 16, igual aos totais (R2).
- [ ] **CA4.** No escuro, com um diálogo aberto (Sair), o fundo fica visivelmente mais escuro que a página; o teste de contraste do DS, com a cor do fundo calculada sobre a página, mede cartão sobre o fundo escurecido ≥ 1,5:1 (R3).
  *Pendente do PM (2 dez): com preto 60% (D-27), cartão sobre o fundo escurecido mede 1,17:1; nenhum fundo escurecido chega a 1,5:1, porque o cartão escuro (#1B1C20) já é quase preto (preto puro dá 1,22:1). O teste confere que o fundo é preto 60% e que separa mais que o valor antigo (1,06:1). O fundo ficou visivelmente mais escuro nas capturas.*
- [x] **CA5.** No escuro, cartões, popover e FAB sem `box-shadow`; popover de Alertas e menu de ações com contorno de 1 px. No claro, sombras iguais às de hoje e sem contorno novo (R4).
- [x] **CA6.** Títulos da R5 com peso 700 em Resumo, Orçamento, Ano, Ajustes, diálogo e entrada; valor do saldo e totais continuam 800 (R5).
- [x] **CA7.** "Desfazer" após excluir lançamento usa o token, com contraste ≥ 4,5:1 sobre o snackbar nos dois temas (R6).
- [x] **CA8.** Em 1600 px, o conteúdo do Resumo e do Lançamentos mede 960 px, centralizado ao lado da barra lateral, e o cabeçalho fica na mesma coluna; em 1280, nada muda (R7).
- [x] **CA9.** Banner info (gasto igual ao plano, 062) com a mesma aparência de hoje, pelos tokens de info (R8).
- [x] **CA10.** Capturas antes e depois (`comparar.mjs`): só mudam as telas com títulos, o BlocoSaldo e, no escuro, as com sombra, popover, diálogo ou folha. Qualquer outra diferença é erro (R9).
- [x] **CA11.** Nada passa da largura em 360 e 390 px.

## Telas
- Referência: canvases `docs/identidade-visual/design-system-canvas/ds-style-guide`, `ds-tema-escuro` e `ds-grid`; `decisoes/TEMA-ESCURO.md`.
- Estados: sem estado novo.
- Diferenças intencionais: título 700 onde o artboard usa 800 (D-14); raio 16 onde o artboard usa 20 (D-14); "Desfazer" em #ADC6FF no claro, onde os canvases usam #0058BE (D-27).

## Fora de escopo
- Lote 5: borda do campo com 3:1 e contraste (D-14), alvos de 48 px (seta 36, sino 40, botões 44 do cabeçalho), cores da marca e componente de marca (G4), foco do campo de arquivo.
- Lote 6 (telas): título 26 px das subpáginas de Ajustes, frase 44/48 da entrada, menu de Ajustes com 250 px, coluna de marca da entrada, troca de tema em Ajustes › Conta (GAP-051: não existe na tela, conferido em 2 dez).
- Lote 8: margens soltas nos painéis de importação e o FileField.
- App nativo (`packages/design-system/src/native`): os tokens novos ficam em `tokens.ts` e servem ao app, mas as peças nativas não mudam agora.
- Validação da paleta escura (D-13: o escuro continua proposta).

## Perguntas abertas
Nenhuma. Respondidas pelo PM em 02/12/2026 (D-27).

## Verificação
Preenchido pelo PM.
