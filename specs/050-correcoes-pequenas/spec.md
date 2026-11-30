# 050 · Correções pequenas da checagem de saúde

Status: draft · Criada: 2026-11-29 · Depende de: 011, 016, 024, 047

## Objetivo
Corrigir defeitos pequenos achados na checagem de saúde de 28/11: um valor de dinheiro com ponto, regras de dinheiro duplicadas, um limite de alerta que ninguém consegue editar, a duração da sessão e a prévia da Vercel que não monta. Nenhuma tela nova.

## Regras de negócio
- **R1.** A prévia da fatura em PDF mostra e lê valores com `formatarBRL` e `lerBRL`. Mostra "R$ 186,40"; digitar "186,40" grava 18640 centavos. Sem `toFixed`, sem `Number(...)` sobre texto com casa decimal (`src/components/import-pdf-panel.tsx:148`).
- **R2.** Uma função só para formatar e uma para ler dinheiro. `fromCents` e `formatBRL` de `src/domain/money.ts` saem, e quem as usa passa para `formatarBRL` e `lerBRL`. Se o domínio precisar, importa só o núcleo de formatação do design system, sem componentes nem React.
- **R3.** O alerta usa só o limite global. `limiteDaCategoria` sai de `src/domain/alertas.ts`. O campo `cats_json` deixa de ser lido e gravado; a coluna continua no banco, sem uso. A ação de salvar limites aceita só o global.
- **R4.** A sessão dura 30 dias e renova a cada uso, no máximo uma vez por dia.
- **R5.** Nenhuma página abre o banco enquanto o site é montado. A página `/cadastro` passa a ser montada a cada pedido. A prévia da Vercel monta sem `DATABASE_URL`.
- **R6.** Os 3 avisos atuais do lint são resolvidos: a dependência do `useEffect` em `import-planilha-panel.tsx:119` e as variáveis sem uso em `resumo-mes.ts:127`.

## Critérios de aceite
- **CA1.** Prévia do PDF com um valor de 18640 centavos mostra "R$ 186,40". Editar para "1.234,56" grava 123456 (R1).
- **CA2.** Nenhum arquivo do projeto define ou importa `fromCents` ou `formatBRL`. Os testes de formatação continuam passando (R2).
- **CA3.** Categoria com limite antigo de 50% gravado em `cats_json` e limite global de 80%: com 60% de consumo, não há alerta preventivo; com 80%, há (R3). Teste de domínio escrito antes da mudança.
- **CA4.** A tela de Limites continua igual e salva o global como antes (R3).
- **CA5.** Sessão criada no dia 1 e sem uso continua válida no dia 30 e expira no dia 31. Usar o app no dia 10 estende o prazo para o dia 40 (R4). Teste com o relógio substituído.
- **CA6.** `npm run build` sem `DATABASE_URL` termina sem erro (R5). A prévia da Vercel do PR passa.
- **CA7.** `npm run lint` com 0 erros e 0 avisos; `npx tsc --noEmit` e `npm test` sem falha (R6).

## Telas
Nenhuma tela muda de aparência. A prévia do PDF só troca o formato do número.

## Fora de escopo
- A regra dos 100% e as frases dos alertas (lote 2 da correção visual).
- Reativar cartão (GAP-012) e copiar ano anterior (GAP-013).
- Remover a coluna `cats_json` do banco.
- Banco de teste para as prévias da Vercel (GAP-011).

## Perguntas abertas
Nenhuma.

## Verificação
Preenchido pelo PM: data e resultado.
