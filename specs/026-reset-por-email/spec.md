# 026 · Recuperar a senha por e-mail

Status: draft · Reescrita: 2026-11-29 · Revisada após /conferir-spec: 2026-11-29 · Depende de: 001, 024, 048 · `design.md` desta pasta é histórico da versão de 17/11

## Objetivo
Quem esqueceu a senha recebe um link por e-mail, escolhe uma senha nova e volta a entrar, sem perder o orçamento. Hoje, em produção, nenhum e-mail sai e não existe a página da senha nova.

## Regras de negócio
- **R1. Confirmação única.** Esqueci a senha (048) mostra a mesma confirmação com ou sem conta. Sem conta, nada sai.
- **R2. O e-mail.** Sai pelo Brevo (plano gratuito). Assunto "Redefinir senha do Meu Orçamento", remetente "Meu Orçamento". Corpo: "Use o link para criar uma nova senha. Ele vale por 30 minutos. Se você não pediu, ignore este e-mail." e o link. Nunca leva senha.
- **R3. O link.** Vale 30 minutos e funciona uma vez. Um pedido novo invalida os links anteriores da mesma conta. O login não faz isso sozinho: é trabalho desta spec.
- **R4. Limite de envios.** No máximo 3 envios por endereço em 60 minutos corridos; "Reenviar" conta. A contagem fica no banco. Acima do limite, a confirmação aparece igual e nada sai.
- **R5. Tempo igual.** A resposta da tela não espera o envio, e o envio termina mesmo assim na Vercel. Com ou sem conta, a confirmação demora o mesmo.
- **R6. Página Nova senha.** Na moldura da Entrada (048): "Nova senha", "Confirmar senha" e o botão "Salvar nova senha". Mensagens:
  - vazio: "Informe a senha.";
  - menos de 8 caracteres: "Use pelo menos 8 caracteres.";
  - mais de 128: "Use no máximo 128 caracteres.";
  - campos diferentes: "As senhas não são iguais.";
  - falha ao salvar: "Não foi possível salvar. Os campos continuam preenchidos."
  Nesses casos nada muda e o link continua valendo. Espaço conta. Dois cliques em Salvar gravam uma vez.
- **R7. Senha aceita.** Troca a senha, encerra todas as sessões da conta (as outras abas e aparelhos vão para Entrar) e abre Entrar com "Senha alterada. Entre com a nova senha." O orçamento não muda.
- **R8. Link inválido.** Vencido, usado, substituído, sem código, ou que vence com a página aberta (ao salvar): "Este link não vale mais. Peça um novo." e o botão "Pedir novo link", que abre Esqueci a senha.
- **R9. Falhas.** Se o Brevo recusar ou não responder, a pessoa vê a confirmação da R1, e o registro guarda só "falha no envio". Falha de internet ou do nosso servidor segue a frase da 048.
- **R10. Sem chave do Brevo.** Em desenvolvimento, o link aparece no terminal; é a única exceção à R11. Em produção, o registro guarda só "envio não configurado" e a tela mostra a confirmação.
- **R11. Privacidade.** Em produção, nenhum registro guarda senha, link ou e-mail. Erro da rota de login não devolve a pilha de erro ao navegador nem a grava.

## Critérios de aceite
O envio é substituído nos testes, sem rede.
- **CA1.** Conta existente: sai um e-mail com o assunto, o corpo da R2 e o link, sem senha (R2).
- **CA2.** E-mail sem conta: mesma confirmação, nenhum envio (R1).
- **CA3.** Quarto pedido em 60 minutos: confirmação e nenhum envio. Com 61 minutos, um novo envio sai (R4).
- **CA4.** Com o Brevo demorando 5 s, a confirmação aparece em até 2 s, com conta e sem conta (R5).
- **CA5.** Link aberto em até 30 minutos mostra Nova senha; com 31 minutos, a frase da R8 (R3, R8).
- **CA6.** Vazio, 7 caracteres, 129 caracteres e campos diferentes mostram a mensagem da R6. A senha antiga ainda entra e o link continua valendo (R6).
- **CA7.** Senha aceita: a nova entra, a antiga falha, outra sessão aberta é mandada para Entrar, e itens e lançamentos continuam iguais. Dois cliques em Salvar gravam uma vez (R6, R7).
- **CA8.** Link já usado mostra a frase da R8. Em outro teste, o link anterior a um pedido novo mostra a mesma frase (R3, R8).
- **CA9.** Link sem código, ou que vence com a página aberta e depois Salvar: frase da R8 (R8).
- **CA10.** Brevo recusa: confirmação da R1, e o registro tem "falha no envio" sem e-mail nem link (R9, R11).
- **CA11.** Desenvolvimento sem chave: o link aparece no terminal. Produção sem chave: registro "envio não configurado", sem link (R10).
- **CA12.** Um erro forçado na rota de login devolve mensagem sem pilha de erro (R11).
- **CA13.** Com o link da conta A, a senha de A muda e a de B continua entrando (isolamento).
- **CA14.** Nova senha em 390 e 1280 px, com foco no primeiro campo ao abrir.

## Telas
- Esqueci a senha e link enviado: `web-esqueci`, `web-esqueci-enviado` e, em 390 px, `esqueci-senha` do app (D-13).
- Nova senha e link inválido: **não têm artboard.** O primeiro passo é desenhar os dois a partir de `web-esqueci`. Nenhuma tela é montada antes da aprovação do PM.
- Estados: enviando, conferindo o link, erro de campo, falha ao salvar, link inválido, sucesso (aviso em Entrar).

## O que o PM precisa fazer
1. Criar a conta gratuita no Brevo e verificar o e-mail remetente.
2. Gerar a chave de envio.
3. Na Vercel, ambiente de produção: `BREVO_API_KEY` e `BREVO_SENDER_EMAIL`.
4. Na prova manual, conferir também a caixa de spam. Sem domínio próprio, um remetente Gmail ou Yahoo tende a cair no spam.

## Substitui
- 048 (FR-013): a falha do Brevo passa a mostrar a confirmação (R9). Falha de internet ou do servidor continua como na 048.

## Fora de escopo
Trocar a senha estando logado, entrar com Google, trocar o e-mail da conta, entrar só pelo link, domínio próprio.

## Perguntas abertas
Nenhuma. A R9 segue a recomendação aceita pelo PM em 29/11.

## Verificação
Preenchido pelo PM: data e resultado. Prova manual: pedir o link com a conta real, abrir no celular, salvar a senha nova, entrar com ela e falhar com a antiga.
