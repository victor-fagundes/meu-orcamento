# 050 · Correções pequenas da checagem de saúde

Status: draft · Criada: 2026-11-29 · Revisada após /conferir-spec: 2026-11-29 · Depende de: 011, 016, 024, 041, 044, 047, 048

## Objetivo
Corrigir defeitos pequenos achados na checagem de saúde de 28/11: um valor de dinheiro com ponto, formatação duplicada, um limite de alerta que ninguém consegue editar, a duração da sessão e a prévia da Vercel que não monta. Nenhuma tela nova.

## Regras de negócio
- **R1. Campo de valor da prévia da fatura em PDF.** Fora do campo, mostra o valor com `formatarBRL` ("R$ 186,40"). Enquanto a pessoa digita, o texto fica como ela escreveu, sem erro no meio da digitação ("186,"). Ao sair do campo, lê com `lerBRL` e formata. Casos:
  - vazio: "Informe o valor.";
  - texto que não é número ("abc"): "Valor inválido.";
  - zero: "O valor precisa ser diferente de zero.";
  - negativo: mantém o sinal ("-40,00" → −4000 centavos) e segue a regra de estorno da 016.
  Sem `toFixed` e sem `Number(...)` sobre texto (`src/components/import-pdf-panel.tsx:148-150`).
- **R2. Uma formatação nas telas do site.** Para exibir, `formatarBRL`; para ler o que a pessoa digita, `lerBRL`. `fromCents` e `formatBRL` de `src/domain/money.ts` saem. `toCents` continua na leitura de planilha e na API usada pelo Android, que envia "186.40". O leitor de `plano.ts` não muda nesta spec.
- **R3. Só o limite global.** O limite por categoria sai de todos os lugares:
  - o cálculo de alerta (`limiteDaCategoria` em `src/domain/alertas.ts`);
  - a frase "Perto do limite" do Orçamento;
  - renomear categoria, que hoje grava em `cats_json`;
  - a ação de salvar limites;
  - a API `/api/v1/limites`, que passa a ignorar `cats` sem erro, para não quebrar o Android.
  A coluna `cats_json` continua no banco, sem leitura nem gravação.
- **R4. Sessão de 30 dias.** A sessão dura 30 dias e, quando usada, renova no máximo uma vez por dia. A renovação vale para o banco e para o cookie do navegador, tanto navegando por links quanto abrindo uma página direto.
- **R5. Montagem sem banco.** Nenhuma página abre o banco enquanto o site é montado: `/`, `/login`, `/cadastro` e a moldura das páginas do app. Página que precisa de sessão ou de banco é montada a cada pedido.
- **R6. Lint limpo.** Os 3 avisos atuais são resolvidos (`import-planilha-panel.tsx:119` e `resumo-mes.ts:127`), sem mudar o comportamento da marca de reimportação da planilha.

## Critérios de aceite
- **CA1.** Prévia do PDF com 18640 centavos mostra "R$ 186,40". Digitar "1.234,56" e sair do campo mostra "R$ 1.234,56". Depois de confirmar a importação, o lançamento fica com 123456 centavos. Digitar "186," não mostra erro antes de sair do campo (R1).
- **CA2.** Ao sair do campo: vazio mostra "Informe o valor."; "abc" mostra "Valor inválido."; "0" mostra "O valor precisa ser diferente de zero."; "-40,00" fica −4000 centavos, tratado como estorno (R1).
- **CA3.** Nenhum arquivo define ou importa `fromCents` ou `formatBRL`. Os testes de formatação passam a cobrir `formatarBRL`: 18640 → "R$ 186,40", 0 → "R$ 0,00", −4000 → "−R$ 40,00". Os testes de `toCents` continuam passando, e a API do Android que recebe "186.40" grava 18640 (R2).
- **CA4.** Categoria com 50% gravado em `cats_json`, limite global de 80% e plano de 10000 centavos: com gasto de 6000 não há alerta nem "Perto do limite"; com 8000 há alerta preventivo e "Perto do limite · 80%". Teste de domínio escrito antes da mudança (R3).
- **CA5.** Renomear categoria não altera `cats_json`. Um envio à `/api/v1/limites` com `cats` responde sucesso e `cats` é ignorado (R3).
- **CA6.** Em Limites, salvar 70 e reabrir mostra 70. Tentar 101 é recusado e continua 70. Salvar na conta A não muda o limite da conta B (R3).
- **CA7.** Com o relógio substituído: sessão criada no dia 1, sem uso, vale no dia 30 e expira no dia 31. Uso no dia 10 leva o prazo ao dia 40. Dois usos no mesmo dia renovam uma vez só (R4).
- **CA8.** Teste de navegador: depois de um uso no dia seguinte ao login, o prazo do cookie também avança, tanto navegando por link quanto abrindo a página direto (R4).
- **CA9.** `npm run build` sem `DATABASE_URL` e sem `.env.local` termina sem erro. A prévia da Vercel do PR passa (R5).
- **CA10.** `npm run lint` com 0 erros e 0 avisos; `npx tsc --noEmit` e `npm test` sem falha. A reimportação da mesma planilha continua marcada como reimportação (R6).

## Telas
- Limites: `web-ajustes-limites.dc.html`. A aparência não muda.
- Importar fatura: não tem artboard. A aparência e os estados não mudam, só o formato do valor e as mensagens do campo.

## Substitui
- 011 (AC-401.5) e o trecho da 044 que usam o limite próprio da categoria: substituídos pela R3 (D-12).

## Fora de escopo
- Regra dos 100% e frases dos alertas (lote 2 da correção visual).
- Reativar cartão (GAP-012) e copiar ano anterior (GAP-013).
- Remover a coluna `cats_json`.
- Banco de teste para as prévias (GAP-011).

## Perguntas abertas
Nenhuma.

## Verificação
Preenchido pelo PM: data e resultado.
