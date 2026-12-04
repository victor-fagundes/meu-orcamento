---
name: conferir-spec
description: Confere uma spec antes de passar a ready — contradições com o resumo do produto, as decisões e outras specs, tamanho, e se cada critério é testável. Use com o número da spec.
argument-hint: <numero da spec>
model: opus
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
4. Classifique cada achado em uma de duas listas:
   - **Impede o ready:** a implementação faria a coisa errada, um critério não tem como passar, ou falta uma decisão de produto.
   - **Resolver no plano:** precisão de teste, nome de arquivo, caso-limite que quem implementa decide sem mudar o produto. Esses vão para o `plano.md` ou para a implementação, não voltam para a spec.
5. Veredito: se a primeira lista estiver vazia, "pronta para ready", mesmo com itens na segunda. Se não, "ajustar antes".
6. Se a spec já tiver passado por uma conferência (veja a linha de status), só a primeira lista impede o ready.
7. Escreva para o PM, em linguagem simples. Marque quais itens são escolha de produto. Não altere a spec sem o PM pedir.
