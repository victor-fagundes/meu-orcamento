# Plano · 061 Mês e ano atuais pelo horário de Brasília

Aprovado pelo PM em 01/12/2026.

## Resumo para o PM
"Hoje" sai de um lugar só, no horário de Brasília. O título usa o mesmo mês que a lista carregou. Sem banco novo, migração nem mudança de aparência.

## Arquivos que mudam
- Regra: `src/domain/hoje.ts` (novo, com teste); `src/domain/plano.ts`, `src/application/lancamentos.ts` e `ano.ts` passam a usá-la.
- Telas: páginas de Resumo, Orçamento, Lançamentos e Ano; `src/app/actions/ano.ts`.
- Título e setas: `src/app/app/layout.tsx`, `src/components/casca-app.tsx` e um componente novo que informa o mês carregado.
- Formulário e importação: `lancamentos-tela.tsx`, `import-planilha-panel.tsx`.
- API e exportação: API do Ano, as 2 de exportação e a ação de exportar.
- Limpeza: `planoMesAtual` (`src/lib/money-format.ts`), sem uso.
- Testes: `e2e/mes-de-brasilia.spec.ts`, `playwright.mes.config.ts`, `playwright.config.ts`.

## Pontos da conferência
1. **Título:** a página informa o mês carregado. Antes disso, ou em falha, vale o mês que o servidor manda com a estrutura da tela. Com `?mes=` válido, vale o endereço.
2. **Ano ou Ajustes abertos na virada:** o menu leva ao mês do último carregamento da estrutura, até recarregar (R4).
3. **"Próximo ano" na virada:** cada troca de ano usa o hoje daquele momento.
4. **Relógio do aparelho adiantado:** só em CA1 a CA3. O formulário usa o relógio do aparelho no fuso de Brasília (R8).
5. **CA9:** dois testes, seta e menu, com o relógio avançando no servidor e no navegador.
6. **CA11:** só a planilha; a fatura não abre um mês depois de confirmar.
7. **Servidor em UTC:** em `playwright.mes.config.ts`; os testes da 053 e do Ano rodam junto.
8. **CA3:** conta nova, só com Mercado planejado.
9. **CA16:** capturas antes do código, em 15/12 às 12h; depois, comparação ponto a ponto.

## Tarefas
- [x] T0. Plano gravado e capturas de antes.
- [x] T1. Teste da data de Brasília falhando; depois a regra (CA15).
- [x] T2. Testes de navegador em UTC falhando.
- [x] T3. Telas, título e setas (CA1 a CA9).
- [x] T4. Formulário, importação, exportação e API (CA10 a CA12).
- [x] T5. Outra conta, vazio e falha (CA13, CA14).
- [x] T6. Capturas e comparação (CA16).
- [x] T7. Tipos, lint, testes; spec e inventário `implemented`; PR sem juntar.

## Riscos
- **Cabeçalho comum:** CA16 e os testes da 053 protegem.
- **Primeiro instante da tela:** o teste confere o HTML inicial.
- **Importar planejamento:** abre o Orçamento sem mês no endereço; entra no teste da virada.
- **GAP-029:** falha com reinício por memória no registro: rodar o arquivo sozinho e, se passar, registrar. Outra falha: parar e investigar.
- **PR 17:** conferir arquivos de teste em comum antes de juntar e avisar o PM.
