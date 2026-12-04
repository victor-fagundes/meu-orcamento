# Plano · 068 troca de tema

## Resumo para o PM
1. A Conta ganha "Tema" no fim da página; a escolha vai para a sua conta e a tela muda na hora.
2. O servidor já manda a página no tema certo, então o claro não pisca; "Automático" segue o aparelho sozinho.
3. Os testes que hoje forçam o escuro pelo navegador passam a pedir o escuro pela conta.

## Arquivos que mudam
- `src/db/schema.ts`: coluna `tema` em `user` (`light` | `dark` | `system`, padrão `light`).
- `drizzle/0003_tema.sql` (+ `meta`): a migração. `src/test/banco.ts` (lista `MIGRACOES`) e `src/db/pglite.ts` (`ADD COLUMN IF NOT EXISTS`).
- `src/lib/auth.ts`: `user.additionalFields.tema` (somente leitura pelo cadastro), para vir na sessão.
- `src/domain/tema.ts` (novo): valores aceitos e conversão Claro/Escuro/Automático ↔ `light`/`dark`/`system`.
- `src/app/api/v1/conta/tema/route.ts` (novo): `PUT` grava o tema da própria sessão; 401 sem sessão (`requireApiSession`), 400 em valor inválido.
- `src/middleware.ts`: nas rotas `/app`, marca o pedido como área logada (cabeçalho interno). Entrar, Criar conta e Esqueci a senha não consultam a sessão (PM, 3 dez).
- `src/app/layout.tsx`: só na área logada lê a sessão e põe o tema da conta no `<html>` (`data-theme` em Claro/Escuro; em Automático, sem `data-theme`, e o CSS segue o aparelho, como já faz `tokens.css`). Marca `data-tema-conta` para o script não sobrescrever.
- `src/app/script-tema.ts`: com `data-tema-conta`, só copia a escolha para `mo-tema` (a cópia no navegador); sem ele (antes de entrar), usa a cópia, ou Claro se não houver.
- `packages/design-system/src/web/tema.tsx`: `ThemeProvider` respeita o modo vindo do servidor quando houver conta (hoje o `localStorage` ganha).
- `packages/design-system/src/base/contratos.ts` e `web/seletor-segmentado.tsx`: `rotuloAcessivel` opcional por opção (para "Automático, igual ao aparelho").
- `src/components/conta-tela.tsx` e `src/app/app/ajustes/conta/page.tsx`: linha "Tema" no fim; troca otimista, volta e `Snackbar` de erro na falha.
- Testes que forçam o escuro por `mo-tema` (`e2e/celular`, `lote-2`, `lote-3-*`, `lote-4-tokens`, `lote-5`, `setas-de-mes`, `lancamentos`, `tests/visual/telas.spec.ts`): ajudante novo `e2e/apoio/tema.ts` grava o tema pela API depois de entrar.

## Banco
Sim: `0003_tema.sql`, `ALTER TABLE "user" ADD COLUMN "tema" text NOT NULL DEFAULT 'light'` com checagem dos três valores. Só acrescenta. Em produção, antes de juntar: ponto de restauração no Neon, depois `npm run db:migrate`.
Desfazer: voltar o código basta (a coluna sobra sem uso); se quiser apagar, `ALTER TABLE "user" DROP COLUMN "tema"`, ou restaurar o ponto do Neon (perde o que foi gravado depois dele).

## Testes escritos antes
- Unidade `src/domain/tema.test.ts`: conversões e valor inválido (CA8).
- Rota `route.test.ts`: grava, 400 inválido, 401 sem sessão, conta A não muda B (CA8).
- DS `componentes-3.test.tsx`: `rotuloAcessivel` e servidor vencendo `localStorage` (CA1, CA5).
- e2e `e2e/tema-068.spec.ts`, conta nova por teste:
  - CA1 posição, ordem, sem quebra em 390 px, nome acessível, teclado;
  - CA2 sem recarregar, recarga e segundo contexto;
  - CA3 HTML de `/app/resumo` com `data-theme="dark"` (pedido direto, sem script);
  - CA4 `emulateMedia` escuro → claro com a página aberta;
  - CA5 `mo-tema=dark` + conta sem escolha → claro;
  - CA6 sair → Entrar escuro; contexto limpo → claro;
  - CA7 falha simulada (`page.route` 500) → volta e aviso.
- CA9: capturas `antes`/`depois` e `comparar.mjs`.

## Tarefas
- T1. Testes de unidade e rota (CA8). R3.
- T2. Migração, `schema`, PGlite, `MIGRACOES`, `additionalFields`. R2, R3.
- T3. Rota `PUT /api/v1/conta/tema` e domínio. R3, CA8.
- T4. Layout, script e `ThemeProvider` (servidor manda). R4, R5, R6; CA3 a CA6.
- T5. `rotuloAcessivel` no DS e linha "Tema" na Conta, com erro. R1, R7; CA1, CA2, CA7.
- T6. Ajudante de tema e troca nos testes antigos e nas capturas.
- T7. e2e da 068, tipos, lint, unidade e rodada `npm run test:e2e:partes`.
- T8. Capturas lado a lado 1280/390, claro e escuro, ao PM (CA9).
- T9. Ponto de restauração no Neon, `db:migrate` em produção, junção.

## Riscos
- O layout raiz passa a ler um cabeçalho do pedido; as páginas de entrada já são dinâmicas, então não ficam mais lentas e não consultam a sessão.
- Sessão em cache do Better Auth pode trazer o tema antigo por instantes em outro aparelho; conferir no CA2.
- Os testes antigos que forçam o escuro quebram até a T6; capturas "antes" precisam ser tiradas antes da T4.
- `global-error.test.ts` espera `mo-tema` no HTML: continua valendo.

## O que depende do PM
- O PM cria a branch `antes-068` no Neon e avisa; a T9 só começa depois disso.
- Plano aprovado pelo PM em 3 dez, com o ajuste no Seletor segmentado; falta, na T8, aprovar as capturas.
