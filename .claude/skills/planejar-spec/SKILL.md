---
name: planejar-spec
description: Escreve o plano técnico e a lista de tarefas de uma spec ready em plano.md, ao lado da spec, para o PM aprovar antes de programar. Use com o número da spec.
argument-hint: <numero da spec>
model: opus
---
1. Abra só `specs/$ARGUMENTS*/spec.md`. Se o status não for `ready`, pare e avise.
2. Leia apenas o código que a spec toca. Para localizar, use um subagente de busca e traga só a conclusão.
3. Escreva `plano.md` na pasta da spec, com até 5 KB:
   - **Resumo para o PM:** três linhas, sem termo técnico.
   - **Arquivos que mudam:** caminho e o que muda em cada um.
   - **Banco:** se há migração e qual.
   - **Testes escritos antes:** um ou mais por critério de aceite, com o nome do critério.
   - **Tarefas:** T1, T2… em ordem, pequenas, cada uma ligada às regras e critérios que atende.
   - **Riscos:** o que pode quebrar em outras telas ou specs.
   - **O que depende do PM:** contas, chaves, aprovação de artboard.
4. Não edite código. Mostre o resumo para o PM e peça aprovação.
