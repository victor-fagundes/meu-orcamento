---
name: conferir-spec
description: Confere uma spec antes de passar a ready — contradições com o resumo do produto, as decisões e outras specs, tamanho, e se cada critério é testável. Use com o número da spec.
argument-hint: <numero da spec>
---
1. Leia `specs/$ARGUMENTS*/spec.md`, `docs/RESUMO_PRD.md`, `docs/SPEC_INVENTORY.md` e, em `docs/DECISOES_ASSUMIDAS_v1_0.md`, só as decisões que tocam o tema da spec.
2. Abra outra spec só quando esta a citar, ou quando o resumo apontar a mesma área. Leia apenas a seção relevante.
3. Confira:
   a. Contradição com o resumo, as decisões ou uma spec citada (valor, prazo, texto, regra).
   b. Regra sem critério de aceite, ou critério sem regra.
   c. Critério que não dá para testar: vago, sem número ou sem resultado que se possa observar.
   d. Dinheiro sem exemplo em centavos. Dado de usuário sem o caso de outra conta (404).
   e. Tela sem artboard citado, ou sem os estados vazio, carregando, erro e sucesso.
   f. Mais de 8 KB, ou regra escrita mais de uma vez.
   g. Número, status e dependências batem com o inventário.
4. Entregue uma tabela (item, problema, onde, sugestão) e um veredito: "pronta para ready" ou "ajustar antes". Escreva para o PM, em linguagem simples.
5. Não altere a spec sem o PM pedir.
