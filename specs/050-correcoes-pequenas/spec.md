# 050 · Correções pequenas da checagem de saúde

Status: verified (PM, 2026-11-30, testada pelo PM no site local) · Ready: PM, 2026-11-29 · Criada: 2026-11-29 · Revisada após 2ª conferência: 2026-11-29 · Depende de: 011, 014, 016, 020, 024, 041, 043, 044, 047, 048

## Objetivo
Corrigir defeitos pequenos achados na checagem de saúde de 28/11: um valor de dinheiro com ponto, formatação duplicada, um limite de alerta que ninguém consegue editar, a duração da sessão e a prévia da Vercel que não monta. Nenhuma tela nova.

## Regras de negócio
- **R1. Campo de valor da prévia da fatura em PDF.**
  - Fora do campo, mostra o valor com `formatarBRL`. Estorno aparece com sinal (2000 → "−R$ 20,00").
  - Enquanto a pessoa digita, o texto fica como ela escreveu, sem erro. Ao sair do campo, lê com `lerBRL` e formata. Sair sem editar não muda nada.
  - Ao sair: "1.234" → 123400; vazio → "Informe o valor."; "abc", "186," ou "186.40" → "Valor inválido."; "0" → "O valor precisa ser diferente de zero."
  - Digitar negativo marca a linha como estorno; positivo desmarca. Na importação, o estorno segue a escolha da 016: "Importar como receita" grava receita do valor sem sinal (−4000 → receita de 4000); "Ignorar" não grava.
  - Linha com valor inválido: o texto fica no campo, a linha fica fora da importação e conta como ignorada. Corrigir o valor a traz de volta.
  - Sem `toFixed` e sem `Number(...)` sobre texto (`src/components/import-pdf-panel.tsx:148-150`).
- **R2. Formatação única.** `fromCents` e `formatBRL` de `src/domain/money.ts` saem; quem exibe usa `formatarBRL`. `toCents` continua na planilha, no plano e na gravação de lançamentos, pelo site e pela API.
- **R3. Só o limite global.** O limite por categoria sai do cálculo de alerta (`limiteDaCategoria` em `src/domain/alertas.ts`), da frase "Perto do limite" do Orçamento, de renomear categoria (que hoje grava em `cats_json`) e da ação de salvar limites. A API `/api/v1/limites` ignora `cats` ao receber, sem erro, e deixa de devolver `cats`. A coluna `cats_json` fica no banco, sem uso.
- **R4. Sessão de 30 dias.** A sessão dura 30 dias. Quando usada, renova se já passaram 24 horas da última renovação: com 23h59 não renova, com 24h renova. Vale para o banco e para o cookie do navegador, navegando por links ou abrindo uma página direto.
- **R5. Montagem sem banco.** Nenhuma página abre o banco enquanto o site é montado. `/`, `/login`, `/cadastro` e as páginas de `/app` são montadas a cada pedido.
- **R6. Lint limpo.** Os 3 avisos atuais saem (`import-planilha-panel.tsx:119` e `resumo-mes.ts:127`), sem mudar a marca de reimportação da planilha.

## Critérios de aceite
- [x] **CA1.** Linha sem parcela com 18640 centavos mostra "R$ 186,40". Digitar "1.234,56" e sair mostra "R$ 1.234,56"; depois de confirmar, o lançamento fica com 123456 centavos. Digitar "186," não mostra erro antes de sair (R1).
- [x] **CA2.** Ao sair do campo, cada entrada da R1 dá o resultado previsto, inclusive "1.234" → 123400 (R1).
- [x] **CA3.** Estorno de 2000 aparece "−R$ 20,00". Entrar e sair sem editar mantém o estorno. Digitar "40,00" desmarca. Com "Importar como receita", −4000 grava receita de 4000; com "Ignorar", nada é gravado (R1).
- [x] **CA4.** Prévia com uma linha válida e uma inválida: confirmar importa só a válida, e a inválida conta como ignorada. Corrigir o valor e confirmar importa as duas (R1).
- [x] **CA5.** Nenhum arquivo define ou importa `fromCents` ou `formatBRL`. Testes de `formatarBRL`: 18640 → "R$ 186,40", 0 → "R$ 0,00", −4000 → "−R$ 40,00". A API recebe `valorCentavos` 18640 e grava 18640. Registrar e editar R$ 1.234,56 no site grava 123456 (R2).
- [x] **CA6.** Categoria com 50% em `cats_json`, limite global de 80% e plano de 10000: gasto de 6000, sem alerta nem "Perto do limite"; gasto de 8000, alerta preventivo e "Perto do limite · 80%". Teste de domínio escrito antes (R3).
- [x] **CA7.** Renomear categoria não altera `cats_json`. Envio à API com global 70 e `cats` (mesmo inválido, como 150) grava 70 e não muda `cats_json`. A leitura não traz `cats` (R3).
- [x] **CA8.** Em Limites, salvar 70 e reabrir mostra 70. Digitar 101 e salvar: o campo mantém 101, aparece "Fora de 1 a 100. O valor salvo foi mantido." e, ao reabrir, mostra 70. Salvar na conta A não muda a conta B (R3).
- [x] **CA9.** Com o relógio substituído: sessão criada no dia 1, sem uso, vale no dia 30 e expira no dia 31. Uso no dia 10 leva o prazo ao dia 40. Um uso 23h59 depois da última renovação não renova; um uso com 24h renova (R4).
- [x] **CA10.** Teste de navegador: um uso 24 horas depois do login avança o prazo do cookie, tanto por link quanto abrindo a página direto (R4).
- [x] **CA11.** `npm run build` sem `DATABASE_URL` e sem nenhum arquivo `.env*` além do exemplo termina sem erro. Na saída, `/`, `/login`, `/cadastro` e as páginas de `/app` aparecem como dinâmicas. A prévia da Vercel do PR passa (R5).
- [x] **CA12.** `npm run lint` com 0 erros e 0 avisos; `npx tsc --noEmit` e `npm test` sem falha. Reimportar a mesma planilha continua marcado como reimportação (R6).

## Telas
- Limites (`web-ajustes-limites.dc.html`), Orçamento e Resumo: muda o valor da frase e do alerta, não a aparência. Estados sem mudança.
- Importar fatura: não tem artboard. Mudam só o formato do valor, o sinal do estorno e as mensagens do campo.

## Substitui
- 011 (AC-401.5) e o trecho da 044 que usam o limite próprio da categoria (D-12).

## Fora de escopo
Regra dos 100% e frases dos alertas (lote 2), reativar cartão (GAP-012), copiar ano anterior (GAP-013), remover `cats_json`, banco de teste para as prévias (GAP-011).

## Perguntas abertas
Nenhuma.

## Verificação
Implementação, 30/11/2026: 228 de 228 testes de código; tipos e lint limpos; 43 de 49 testes de navegador (as 6 falhas também ocorrem na `main`, GAP-015). CA11: a montagem sem banco e a prévia do PR 3 passaram.
Não verificado: capturas em 1280 e 390 px, claro e escuro; frase "Perto do limite" na tela (só em código); estorno como receita no navegador (só em código); produção.
PM, 30/11/2026: verified, testada pelo PM no site local.
