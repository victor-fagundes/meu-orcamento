---
name: implementar-spec
description: Implementa uma spec com status ready, em fatia vertical, com testes. Use com o número da spec.
argument-hint: <numero da spec>
model: sonnet
---
1. Abra só `specs/$ARGUMENTS*/spec.md`. Se o status não for `ready` (ou `implemented`, em correção), pare e avise.
2. Se existir `plano.md` aprovado na pasta da spec, siga as tarefas dele, na ordem. Se não existir, mostre o plano (arquivos, testes, telas) e espere a aprovação antes de editar.
3. Escreva primeiro os testes das regras de negócio; veja-os falhar.
4. Implemente banco, domínio, API e tela juntos. Dinheiro em centavos; outra conta responde 404.
5. Tela: abra só o artboard citado na spec. Cubra os estados vazio, carregando, erro e sucesso.
6. Rode `npx tsc --noEmit`, `npm run lint` e `npm test`.
7. Compare a captura da tela com o artboard em 1280 px e 390 px, no claro e no escuro, e liste as diferenças.
8. Marque os critérios de aceite atendidos e as tarefas concluídas. Marque `implemented` (nunca `verified`) na spec e em `docs/SPEC_INVENTORY.md`. Liste o que não foi verificado, incluindo o que precisa de olho humano.
