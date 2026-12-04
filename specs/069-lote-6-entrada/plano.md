# Plano · 069 Entrada

## Resumo para o PM
1. No computador, a marca ganha o painel de 560 px com fundo próprio e o formulário fica centrado no resto, também em 1920 px.
2. No celular, a tela começa no topo como no app; Criar conta e Esqueci a senha ganham "‹" e o título.
3. A sessão expirada mostra só E-mail (já preenchido), Senha e Entrar; o e-mail some do navegador ao sair ou excluir a conta.

## Arquivos que mudam
- `packages/design-system/src/core/tokens.ts` (+ `npm run gen:css`): `entradaPainel` 560, marca 40 e 72, nome 26 no celular, frase 44/48 e `tracking.entrada` −0,03em. `tests/tokens-sync.test.ts` ganha os valores.
- `packages/design-system/src/web/base.css` (`.mo-entrada*`, linhas 645-676): duas colunas a partir de 960 px (painel `field` de 560 px à esquerda, formulário centrado no resto); abaixo, coluna única a partir do topo, margem 24; links sem espaço extra (alvo de 48 px com margem negativa ou `gap` menor); título "Entrar" escondido abaixo de 960 com as regras de `.mo-sr`; barra "‹" só abaixo de 960.
- `src/components/entrada-moldura.tsx`: props `titulo` e `voltar?`. Um só `h1` (o título), com o "‹" (link para `/login`) antes dele quando `voltar`; o formulário vem antes da marca no código (a marca não é título e vem depois na leitura) e a ordem visual sai do CSS; o apoio só em Entrar.
- `src/components/entrar-form.tsx`: título pela moldura; frase nova na falha de conexão; na sessão expirada, sem "Esqueci a senha" e "Criar conta", e-mail da cópia e foco na Senha (sem cópia, foco no E-mail); grava a cópia ao entrar.
- `src/components/criar-conta-form.tsx` e `esqueci-senha-form.tsx`: título e "‹" pela moldura; Senha com apoio fixo "Use pelo menos 8 caracteres." (`ajuda` do `Campo`), que vira o erro.
- `src/domain/entrada.ts` (+ teste): `FRASE_FALHA_ENTRAR`; `FRASE_FALHA` fica para Criar conta.
- `src/lib/ultimo-email.ts` (novo): ler, gravar e apagar a cópia (`mo-ultimo-email`).
- `src/components/dialogo-sair.tsx` e `excluir-tela.tsx`: apagam a cópia junto com a marca de sessão.
- `tests/visual/telas.spec.ts`: telas públicas também em 1920 px, mais Entrar com erro e Sessão expirada.
- Testes antigos: `e2e/entrada.spec.ts` (duas colunas em 720 → 960; "Entrar" visível em 390 → só para o leitor), `e2e/lote-4-tokens.spec.ts:104` (seletor do `h1`).

## Banco
Não há migração.

## Testes escritos antes
- Unidade `src/domain/entrada.test.ts`: frase nova (CA9). `src/lib/ultimo-email.test.ts`: grava, lê e apaga (CA10).
- e2e `e2e/entrada-069.spec.ts`:
  - CA1 painel 0–560 com fundo `field` e centro do formulário em 920 ±2, nas quatro telas;
  - CA2 1920: painel 560, centro 1240 ±2;
  - CA3 959 × 960;
  - CA4 marca 40 px na linha do nome, frase 44/48 e −0,03em;
  - CA5 390: topo ≤ 48 px, símbolo 72, margem 24, `h1` escondido em Entrar e na sessão expirada, "‹" leva a Entrar;
  - CA6 distâncias dos links ≤ 12 px e alvo ≥ 48 px;
  - CA7 um `h1` e nenhum título antes;
  - CA8 marca parada com o banner;
  - CA9 falha simulada e apoio da senha;
  - CA10 sessão expirada com e sem cópia, e depois de Sair.
- CA11: capturas `antes`/`depois` e `comparar.mjs`.

## Tarefas
- T1. Capturas: públicas em 1920, erro e sessão expirada no `telas.spec.ts`; tirar as "antes" com o resto do código da main.
- T2. Testes de unidade e e2e da 069, falhando.
- T3. Tokens e `gen:css`. R1–R3.
- T4. Moldura e CSS: colunas, painel, topo, barra "‹", título único. R1–R5, R9; CA1–CA5, CA7, CA8.
- T5. Links perto do campo e do botão. R4; CA6.
- T6. Textos: falha de conexão e apoio da senha. R7; CA9.
- T7. Sessão expirada: links fora, cópia do e-mail, foco; apagar ao Sair e Excluir. R8; CA10.
- T8. Ajustar os testes antigos; tipos, lint, unidade e `npm run test:e2e:partes`.
- T9. Capturas "depois", lado a lado em 1280, 1920 e 390 px, claro e escuro, ao PM (CA11).
- T10. Status `implemented` e PR; juntar com a rodada local passando.

## Riscos
- Entre 720 e 959 px a entrada passa a ter uma coluna só (D-13): muda o que o `entrada.spec.ts` espera em 720.
- Os ajudantes de login de quase todos os testes usam `input[name="email"]`, `input[name="password"]` e o botão "Entrar": os nomes ficam iguais.
- Formulário antes da marca no código: a ordem do Tab não muda (a marca não tem nada clicável).
- A cópia do e-mail fica no navegador até Sair ou Excluir: em computador compartilhado, quem abrir a sessão expirada vê o e-mail (decisão do PM, P3).

## O que depende do PM
- Plano aprovado pelo PM em 3 dez ("siga com a 069"); falta, na T9, aprovar as capturas.
