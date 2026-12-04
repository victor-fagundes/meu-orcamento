---
name: revisar-tela
description: Audita uma tela implementada contra a identidade visual e o design system. Use com o nome da tela.
argument-hint: <nome da tela>
model: sonnet
---
1. Localize só o artboard da tela em `docs/identidade-visual/` e o código correspondente.
2. Delegue ao subagente `revisor-ds` a checagem do `packages/design-system/CHECKLIST.md`.
3. Tire captura da tela e do artboard nas mesmas larguras (1280 px e 390 px) e temas (claro e escuro) e compare: componentes, tokens, espaços, textos, nomes de saldo, estados, botão flutuante só no celular, formulário em folha de baixo (celular) ou painel lateral (web).
4. Entregue uma tabela: item, esperado, encontrado, severidade. Não corrija sem o PM pedir.
