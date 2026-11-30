# 026 · Recuperar a senha por e-mail

Status: draft · Reescrita: 2026-11-29 (a versão anterior, de 17/11, está no histórico do git) · Depende de: 001, 024, 048

## Objetivo
Quem esqueceu a senha recebe um link por e-mail, escolhe uma senha nova e volta a entrar, sem perder o orçamento. Hoje, em produção, nenhum e-mail sai e não existe a página da senha nova.

## Regras de negócio
- **R1.** Esqueci a senha (048) mostra a mesma confirmação com ou sem conta para o e-mail. Sem conta, nenhum e-mail sai.
- **R2.** Com conta, sai um e-mail pelo Brevo (plano gratuito). Assunto "Redefinir senha do Meu Orçamento", remetente "Meu Orçamento", uma frase e o link. O e-mail nunca leva senha.
- **R3.** O link vale 30 minutos e funciona uma vez. Um pedido novo invalida os links anteriores da mesma conta.
- **R4.** No máximo 3 envios por e-mail a cada hora. Além disso, a confirmação aparece igual e nada sai.
- **R5.** O link abre a página Nova senha, na moldura da Entrada (048): campos "Nova senha" e "Confirmar senha" e botão "Salvar nova senha".
- **R6.** Senha com menos de 8 caracteres: "Use pelo menos 8 caracteres." Campos diferentes: "As senhas não são iguais." Nos dois casos nada muda e o link continua valendo. Espaço conta na senha.
- **R7.** Senha aceita: troca a senha, encerra todas as sessões da conta em todos os aparelhos e abre Entrar com o aviso "Senha alterada. Entre com a nova senha." O orçamento não muda.
- **R8.** Link vencido, já usado ou substituído: a página mostra "Este link não vale mais. Peça um novo." e o botão "Pedir novo link", que abre Esqueci a senha.
- **R9.** Falha do Brevo: a pessoa vê a mesma confirmação da R1, para não revelar que a conta existe. A falha é registrada sem e-mail, sem link e sem senha.
- **R10.** Em desenvolvimento, sem chave do Brevo, o link aparece no terminal. Em produção, sem chave, nada é gravado em registro.
- **R11.** Nenhum registro de erro ou de telemetria guarda senha, link completo ou e-mail.

## Critérios de aceite
- **CA1.** Conta existente: o pedido gera um e-mail com o link, sem senha no corpo (R2). Teste com o envio substituído, sem rede.
- **CA2.** E-mail sem conta: mesma confirmação e nenhum envio (R1).
- **CA3.** Quarto pedido na mesma hora: mesma confirmação e nenhum envio (R4).
- **CA4.** Link aberto em até 30 minutos mostra a página Nova senha. Com 31 minutos mostra "Este link não vale mais. Peça um novo." (R3, R8).
- **CA5.** Senha de 7 caracteres ou confirmação diferente: mensagem do campo, senha antiga ainda entra e o link continua valendo (R6).
- **CA6.** Senha aceita: a nova entra, a antiga falha, a sessão aberta em outro navegador é encerrada, e itens e lançamentos continuam iguais (R7).
- **CA7.** Link já usado, ou anterior a um pedido mais novo: "Este link não vale mais. Peça um novo." (R3, R8).
- **CA8.** Brevo recusa o envio: a tela mostra a confirmação da R1 e o registro não contém o e-mail nem o link (R9, R11).
- **CA9.** Link de outra conta não troca a senha desta conta (isolamento).

## Telas
- Esqueci a senha e link enviado: artboards `web-esqueci` e `web-esqueci-enviado`, já usados na 048.
- Nova senha e link inválido: **não têm artboard.** Primeiro passo da implementação: desenhar os dois na identidade, a partir de `web-esqueci`, e pedir a aprovação do PM antes de montar a tela.
- Estados: enviando (botão com carregando), erro de campo, link inválido, sucesso (aviso em Entrar).
- Diferenças intencionais: nenhuma.

## O que o PM precisa fazer
1. Criar uma conta gratuita no Brevo e verificar o e-mail remetente.
2. Gerar a chave de envio.
3. Colocar a chave na Vercel, no ambiente de produção. O Claude Code diz o nome exato da variável.

## Fora de escopo
Trocar a senha estando logado, entrar com Google, trocar o e-mail da conta, entrar só pelo link, domínio próprio.

## Perguntas abertas
- **Falha do Brevo (R9):** mostrar a confirmação normal protege a privacidade, mas a pessoa espera um e-mail que não chega. A alternativa seria avisar a falha, o que revela que a conta existe. **Recomendação:** manter a R9. Num app pessoal o risco é baixo, mas o comportamento fica igual ao de qualquer serviço sério, e o limite de 300 envios por dia dificilmente será atingido.

## Verificação
Preenchido pelo PM: data e resultado. Prova manual: pedir o link com a conta real, abrir no celular, salvar a senha nova, entrar com ela e falhar com a antiga.
