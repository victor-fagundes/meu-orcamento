# Plano · 059 Plano por ano e Copiar ano anterior

Aprovado pelo PM em 30/11/2026, com duas garantias, cada uma com teste: (1) rodar a conversão duas vezes dá o mesmo resultado, sem duplicar o plano; (2) antes da P3, confirmar pelos registros dos PRs anteriores que o merge na main publica a produção sozinho.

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
0. **PM:** snapshot no Neon. Ninguém usa o site, o app ou a API de P1 até o fim de P4.
1. **P1. Cópia de segurança:** o script só lê o banco e grava todas as tabelas em `data/copias/` (fora do git, com dados pessoais).
2. **P2. Ensaio na cópia:** restaura a P1 em um PostgreSQL temporário nesta máquina, roda a migração e a conferência da P4. Só segue com 0 diferença; prova também que a cópia volta.
3. **P3. Publicação:** repete a P1 se algo mudou; `npm run db:migrate` na produção; P4 no banco; só então o merge na `main`, que publica.
4. **P4. Conferência:** item a item, os 12 meses: cópia = coluna antiga = 2026, com 0 diferença e somas em centavos iguais; anos anteriores da R3 iguais; 2027 vazio. Repete depois de publicar. O PM compara Ano, Planejado 2026, com a captura de antes.

**Garantia 2, conferida em 30/11:** o merge do PR 10 (`09d2cf2`) e os pushes seguintes na `main` geraram sozinhos publicações `production` na Vercel. Todo push na `main` publica: nenhum entre a P1 e a P3. O script `conferir-publicacao.mjs` repete a conferência.

Diferença em qualquer passo: parar. Antes do merge, o site antigo segue com a coluna antiga. Depois, voltar a publicação anterior na Vercel; o que foi editado no site novo não volta. O snapshot é o último recurso.
O PM digita o endereço do banco no próprio terminal; ele não entra em arquivo nem no chat. Os scripts mostram contagens, somas e diferenças, sem nomes.

## Testes escritos antes
- `domain/plano.test.ts`: CA5 a CA8, CA10, CA11.
- `application/planos.test.ts` (novo): CA1 a CA3, CA5 a CA14, CA17.
- `planos.pg.test.ts` (novo): CA1 e CA12 com falha no meio; converter duas vezes (garantia 1); duas cópias ao mesmo tempo; cópia de segurança, ensaio e conferência com dados fictícios, e a conferência acusando 1 centavo a menos.
- `ano-grade.test.ts`: CA4, CA10. `export-orcamento.test.ts`: CA15.
- Rotas: CA16, CA17. Navegador (`orcamento`, `ano`, `importar-planilha`): CA2, CA5, CA7, CA10, CA13.
- Publicação: PR cujo merge não virou `production` é acusado (garantia 2).
- CA18: suíte completa, tipos e lint.

## Tarefas
- [ ] T1. Tabela, migração e conversão (R1, R3; CA1).
- [ ] T2. Os quatro scripts e seus testes (R3; garantias 1 e 2).
- [ ] T3. Ler e gravar por ano em todas as telas (R1, R2; CA2 a CA4).
- [ ] T4. Copiar no item: domínio, gravação e tela (R4 a R6; CA5 a CA9).
- [ ] T5. Copiar tudo no Ano (R7; CA10 a CA12).
- [ ] T6. Planilha, exemplo, item novo e fusão (R8; CA13, CA14).
- [ ] T7. Exportar, API e outra conta (R9 a R11; CA15 a CA17).
- [ ] T8. Navegador, capturas, inventário e `CLAUDE.md` do domínio (CA18). PR sem merge.
- [ ] T9. P1 a P4, cada passo com o OK do PM.

## Decisões do plano
- Ano atual no horário de Brasília. Cópia trava o item; item arquivado não se copia.
- Botão do Ano em Realizado e Planejado. Sem nada no ano anterior, frase da 046.
- "Item não encontrado." aparece no painel; as outras falhas, como hoje.

## Riscos
- Gravação pelo site antigo entre a conversão e a publicação: a P4 repetida acusa.
- Leitura esquecida na coluna antiga: um teste proíbe seu uso fora da conversão.
- Na virada, 2027 mostra "Sem valor planejado" até a cópia. Publicar em dezembro.

## O que depende do PM
Aprovar o plano; snapshot; horário sem uso; rodar P1, P3 e P4 no terminal; OK do merge; aprovar as capturas.
