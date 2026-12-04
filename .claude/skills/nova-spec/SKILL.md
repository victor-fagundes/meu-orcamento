---
name: nova-spec
description: Cria uma nova spec SDD (status draft) a partir de uma história do PRD. Use quando o PM pedir uma nova spec ou funcionalidade.
model: sonnet
---
1. Leia `docs/RESUMO_PRD.md` e `docs/SPEC_INVENTORY.md` (próximo número e duplicidade). Abra o PRD completo só na seção que o resumo não cobrir.
2. Identifique a história. Se não houver, pare e pergunte ao PM.
3. Crie `specs/<n>-<slug>/spec.md` seguindo `modelo-spec.md` desta pasta.
   - Teto de 8 KB.
   - Cada regra aparece uma vez, nos critérios de aceite. A história e os casos-limite não repetem o que já está neles.
   - Textos e layout de tela ficam no artboard: a spec aponta o arquivo e registra só as diferenças intencionais.
4. Status inicial: `draft`. Não implemente nada.
5. Acrescente a linha da spec em `docs/SPEC_INVENTORY.md`.
6. Liste as perguntas abertas ao PM em linguagem simples, com uma recomendação para cada, e espere resposta antes de passar a `ready`.
