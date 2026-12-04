# Meu Orçamento

App de orçamento pessoal: planejar por item e mês, lançar gastos (cartão e parcelas), acompanhar consumo e receber alertas. Web em produção: Next.js 15, React 19, TypeScript, Drizzle, PostgreSQL (Neon em produção, PGlite em dev), Better Auth, Vitest, Playwright. Mobile: React Native/Expo, a construir; o Android nativo em `android/` fica até ser substituído.

O PM (Victor) não é desenvolvedor. Explique decisões técnicas em linguagem simples e recomende uma opção.

## Ler conforme a tarefa (não leia tudo sempre)
| Tarefa | Ler |
|---|---|
| Spec nova | `docs/RESUMO_PRD.md` e `docs/SPEC_INVENTORY.md`. PRD completo só na seção que faltar. |
| Implementar ou corrigir | Só `specs/<n>/spec.md` da tarefa e o artboard citado nela. |
| Tela | `packages/design-system/CLAUDE.md` (carrega sozinho em `src/app`, `src/components` e no design system). |
| Regra de domínio | `src/domain/CLAUDE.md` (carrega sozinho em `src/domain`). |
| Status e número de spec | `docs/SPEC_INVENTORY.md` é a única fonte. |

Specs antigas e já verified não precisam ser lidas, salvo se a tarefa mexer nelas.

## Regras que valem em qualquer arquivo
- Dinheiro sempre em centavos inteiros, nunca float, também em API, banco, importação e exportação. Formatar com `formatarBRL`, ler com `lerBRL`.
- Recurso de outro usuário responde 404, não 403. Tudo filtrado pelo orçamento da sessão.
- Cartão: competência pelo mês da fatura; compra no dia do fechamento vai para a fatura do mês seguinte.
- Plano por mês com sobrescritas; alterar um mês não muda o histórico.
- Regra de negócio nova: escreva o teste antes do código.
- Alterou arquivo de tela (`.tsx`, `.css`)? Siga as regras de tela, mesmo que a tarefa não pareça visual.
- Interface só com a identidade visual (`docs/identidade-visual`) e o design system, no web e no mobile. Material 3 proibido.
- Proibido `any`, `console.log` e `TODO` no código entregue.
- Não busque no histórico de outras sessões sem o PM pedir.
- O repositório é público: nunca envie dados reais do PM (faturas, planilhas, valores, nomes de estabelecimentos), nem em testes, relatórios ou registros.
- Nunca envie dados reais do PM ao repositório (faturas, planilhas, valores, capturas com dados reais).

## Modo econômico (PM, 4 dez)
Vale por cima das regras de testes e capturas abaixo.
- Rodada completa de navegador só no GitHub. No computador: testes de unidade e os de navegador da tela mexida.
- Saída de testes só com as falhas e o total.
- Capturas: use o comparador e abra só as que mudaram, sem descrevê-las.
- Spec pequena: uma conferência só e plano curto dentro da própria spec.
- Nada de verificações em segundo plano. Relatórios curtos.

## Processo
- Uma spec por vez. Status: draft → ready → implemented → verified. **Só o PM marca verified.**
- Fatia vertical: banco, domínio, API e tela da mesma spec juntos.
- Ao mudar status de spec, atualize `docs/SPEC_INVENTORY.md`.
- Arquivos do projeto ficam no repositório, nunca soltos em Downloads ou na pasta pessoal.
- Snapshots visuais só são atualizados após aprovação do PM.
- Fluxo SDD: `/nova-spec` cria → `/conferir-spec <n>` confere → PM marca `ready` → `/planejar-spec <n>` (histórias grandes) → PM aprova o plano → `/implementar-spec <n>` → `/revisar-tela <nome>` → PM marca `verified`.
- Tarefa grande: mostre o plano antes de editar.
- Commit que muda código, testes ou configuração vai por branch e PR, com os testes passando; direto na main, só documentos.
- PR é juntado com a rodada local passando (`npm run test:e2e:partes` ou os arquivos sozinhos); não esperar nem repetir os testes do GitHub. Uma rodada completa por PR; três só quando o PR mexer na estrutura dos testes.
- Junte o PR sem perguntar quando a rodada local passar, ou quando só falhar algo conhecido do GAP-029 que passa ao rodar sozinho (fluxo "Um arquivo sozinho").
- Pare e chame o PM só em: falha nova, mudança no banco de produção, escolha de produto, ou para o verified, que é do PM.
- Relatórios e perguntas ao PM em português.

## Comandos
`npm test` · `npx tsc --noEmit` · `npm run lint`. Rodada completa local = `npm run test:e2e:partes` (tipos, lint e testes de unidade antes; depois o navegador nas mesmas partes do GitHub, uma por vez, com o resultado de todas no fim; feche o site local antes). Nunca rode todos os testes de navegador de uma vez. Um arquivo sozinho: `npx playwright test e2e/<arquivo>`. Cada rodada guarda o registro completo em `registros-de-testes/` (fora do git): leia lá o nome da falha.
Capturas de todas as telas (390 e 1280 px, claro e escuro; feche o site local antes): `CAPTURAS=antes npx playwright test -c tests/visual/telas.config.ts`, depois o mesmo com `CAPTURAS=depois`, e `node tests/visual/comparar.mjs antes depois` lista as que mudaram; `node tests/visual/lado-a-lado.mjs <antes.png> <depois.png> <saida.png>` junta duas para olhar. Tire antes e depois no mesmo dia (as telas mostram dias do mês). Imagens em `tests/visual/out/telas/` (fora do git).

## Economia de contexto
- Busca ampla: use subagente (Explore) e traga só a conclusão.
- Não abra `node_modules`, `.next`, `prototype/` nem arquivos `.zip`.
- Artboard `.dc.html`: abra só o da tela da tarefa; prefira captura de tela a ler o HTML.

## Ao terminar
Rode tipos e testes e diga o que não foi verificado.

## Ao errar
Quando o PM corrigir um erro seu, proponha uma linha para este arquivo evitar a repetição.
