# Plano · 059 Plano por ano e Copiar ano anterior

Aprovado pelo PM em 30/11/2026, com duas garantias, cada uma com teste: (1) converter duas vezes dá o mesmo resultado, sem duplicar; (2) antes da P3, confirmar pelos PRs anteriores que o merge na main publica sozinho.

## Resumo para o PM
O plano passa a ser guardado por ano: mexer em 2027 não muda 2026, e "Copiar ano anterior" passa a copiar.
Antes de mexer no banco real: snapshot, cópia de segurança e ensaio na cópia. O site novo só entra depois da conversão.
O plano antigo fica guardado, sem uso, para conferir valor por valor e para voltar atrás.

## Arquivos que mudam
- `src/db/schema.ts`, `src/db/pglite.ts`, `src/test/banco.ts`: tabela `planos`.
- `src/domain/plano.ts`: copiar ano, quando confirmar, o que copiar em tudo, ano válido.
- `src/application/plano.ts`: ler e gravar por ano, copiar item e copiar tudo.
- Leitura por ano: `ano.ts`, `alertas-mes.ts` e `export-orcamento.ts` (aplicação), `domain/ano-grade.ts`, `lib/competencia-nav.ts`, páginas Orçamento e Resumo, API `ano`, `plano` e `resumo`.
- Gravação: `catalog.ts`, `itens.ts`, `import-planilha.ts`, `item-unico.ts`.
- `domain/export-orcamento.ts`: `planosPorAno`.
- API `plano/copiar-ano` (nova); `actions/plano.ts` e `actions/ano.ts`.
- Telas: `orcamento-tela.tsx`, `ano-tela.tsx`, `import-planilha-panel.tsx`.
- `scripts/`: `copia-seguranca.mjs`, `ensaiar-conversao.mjs`, `conferir-plano.mjs`, `conferir-publicacao.mjs`.

## Banco
Migração `0002_planos`: tabela `planos` (item, ano, 12 centavos em JSON; única por item e ano; apagada com o item) e conversão da R3, com 2026 fixo. Um só bloco: falhou, desfaz. A coluna antiga não é apagada nem usada; sai em outra spec. No PGlite, converte só ao criar a tabela.

## Produção, nesta ordem
0. **Snapshot no Neon:** dispensado pelo PM em 30/11, que assumiu o risco; a volta atrás conta só com a cópia da P1 e a publicação anterior na Vercel. Ninguém usa o site, o app ou a API de P1 até o fim de P4.
1. **P1. Cópia de segurança:** o script só lê o banco e grava todas as tabelas em `data/copias/` (fora do git, com dados pessoais).
2. **P2. Ensaio na cópia:** restaura a P1 em um PostgreSQL temporário nesta máquina, roda a migração e a conferência da P4. Só segue com 0 diferença; prova que a cópia volta.
3. **P3. Publicação:** repete a P1 se algo mudou; `npm run db:migrate` na produção; P4 no banco; só então o merge na `main`, que publica.
4. **P4. Conferência:** item a item, os 12 meses: cópia = coluna antiga = 2026, com 0 diferença e somas em centavos iguais; anos anteriores da R3 iguais; 2027 vazio. Repete depois de publicar. O PM compara Ano, Planejado 2026, com a captura de antes.

**Garantia 2, conferida em 30/11:** o merge do PR 10 (`09d2cf2`) e os pushes seguintes na `main` geraram sozinhos publicações `production` na Vercel. Todo push na `main` publica: nenhum entre a P1 e a P3. O script `conferir-publicacao.mjs` repete a conferência.

Diferença em qualquer passo: parar. Antes do merge, o site antigo segue com a coluna antiga. Depois, voltar a publicação anterior na Vercel; o que foi editado no site novo não volta.
Endereço do banco: em arquivo fora do git, por ordem do PM, apagado no fim. Os scripts não o mostram.

## Testes escritos antes
- `domain/plano.test.ts`: CA5 a CA8, CA10, CA11.
- `application/planos.test.ts` (novo): CA1 a CA3, CA5 a CA14, CA17.
- `conversao-plano.test.ts` (novo): CA1 e garantia 1. `producao-059.pg.test.ts` (novo): duas cópias ao mesmo tempo; P1, P2 e P4 com dados fictícios, acusando 1 centavo a menos.
- `ano-grade.test.ts`: CA4, CA10. `export-orcamento.test.ts`: CA15.
- Rotas: CA16, CA17. Navegador (`orcamento`, `ano`, `importar-planilha`): CA2, CA5, CA7, CA10, CA13.
- `plano-guardas.test.ts` (novo): garantia 2; ninguém usa a coluna antiga.
- CA18: suíte completa, tipos e lint.

## Tarefas
- [x] T1. Tabela, migração e conversão (R1, R3; CA1).
- [x] T2. Os quatro scripts e seus testes (R3; garantias 1 e 2).
- [x] T3. Ler e gravar por ano em todas as telas (R1, R2; CA2 a CA4).
- [x] T4. Copiar no item: domínio, gravação e tela (R4 a R6; CA5 a CA9).
- [x] T5. Copiar tudo no Ano (R7; CA10 a CA12).
- [x] T6. Planilha, exemplo, item novo e fusão (R8; CA13, CA14).
- [x] T7. Exportar, API e outra conta (R9 a R11; CA15 a CA17).
- [x] T8. Navegador, capturas, inventário e `CLAUDE.md` do domínio (CA18). PR sem merge.
- [x] T9. P1 a P4 em 30/11/2026, por ordem do PM: cópia completa; ensaio, banco antes do merge e P4 com 0 diferença (88 itens, 1.056 valores, 2025 e 2026); PR 11 em `production` (`b4f0f6d`).

## Decisões do plano
- Ano atual no horário de Brasília. Cópia trava o item; item arquivado não se copia.
- Botão do Ano em Realizado e Planejado. Sem nada no ano anterior, frase da 046.
- "Item não encontrado." aparece no painel; as outras falhas, como hoje.

## Riscos
- Gravação pelo site antigo entre a conversão e a publicação: a P4 repetida acusa.
- Leitura esquecida na coluna antiga: um teste proíbe seu uso fora da conversão.
- Na virada, 2027 mostra "Sem valor planejado" até a cópia. Publicar em dezembro.

## O que depende do PM
Comparar o Ano com a captura de antes e ver 2027 vazio.
