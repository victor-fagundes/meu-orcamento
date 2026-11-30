# 051 · Notas para o plano

Itens de "Resolver no plano" da 3ª conferência (29/11/2026). O `plano.md` deve resolver um por um.

1. **Pergunta de Corrigir parcelamento:** a spec define Cancelar e Esc, que voltam ao formulário. Recomendo o mesmo para toque fora e voltar do navegador, para não perder o que foi digitado. **Decisão do PM (29/11/2026):** toque fora e voltar do navegador também voltam ao formulário preenchido, sem gravar.
2. **Voltar do navegador (R7):** o componente atual não trata isso. É a parte mais delicada: fechar a folha não pode tirar a pessoa da página nem deixar um passo sobrando no histórico. Esc com um diálogo sobre a folha também precisa de tratamento, porque cada um escuta a tecla por conta própria.
3. **Foco no plano:** a 044 não diz qual campo recebe o foco ao abrir. Usar o valor do mês, como na 037, sem selecionar o texto.
4. **Barra em 360 px:** cinco abas iguais teriam uns 69 px cada, e "Lançamentos" pode não caber. Larguras desiguais devem resolver; medir no teste.
5. **Ajustes em 960 px:** o redirecionamento de `/app/ajustes` para Categorias sai. Como o servidor não sabe a largura da tela, menu e Categorias serão escolhidos pelo estilo. Cuidar também de "Itens arquivados", que é uma aba de Categorias no endereço.
6. **Entre 720 e 959 px:** hoje o menu fica ao lado da página a partir de 720 px. Isso muda para 960 px, sem mudar a barra lateral.
7. **Testes antigos:** os que esperam Corrigir parcelamento como diálogo, ou Ajustes abrindo em Categorias no celular, serão trocados.
8. **Teclado aberto:** 390×500 é só uma simulação. O teste no seu celular continua necessário.
