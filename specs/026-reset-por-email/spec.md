# 026 · Recuperar a senha por e-mail

Status: draft · Reescrita: 2026-11-29 · Revisada após 2ª conferência: 2026-11-29 · Depende de: 001, 024, 048, 050 (implementar depois dela) · `design.md` desta pasta é histórico

## Objetivo
Quem esqueceu a senha recebe um link por e-mail, escolhe uma senha nova e volta a entrar, sem perder o orçamento. Hoje, em produção, nenhum e-mail sai e não existe a página da senha nova.

## Regras de negócio
- **R1. Confirmação única.** Esqueci a senha (048) mostra a mesma confirmação com ou sem conta. Sem conta, nada sai.
- **R2. O e-mail.** Pelo Brevo (plano gratuito). Assunto "Redefinir senha do Meu Orçamento", remetente "Meu Orçamento". Corpo: "Use o link para criar uma nova senha. Ele vale por 30 minutos. Se você não pediu, ignore este e-mail." e o link. Nunca leva senha.
- **R3. O link.**
  - Abre `/nova-senha` com o código depois de `#`, que não chega ao servidor. Salvar envia o código no corpo do pedido.
  - Vale por menos de 30 minutos. Só salvar a senha gasta o link: abrir, mesmo várias vezes, não gasta.
  - Só um pedido aceito pelo Brevo invalida os links anteriores da conta. Acima do limite ou com falha de envio, o link anterior continua valendo. A biblioteca de login não faz isso sozinha.
- **R4. Limite de envios.**
  - No máximo 3 pedidos por endereço em 60 minutos corridos. Conta todo pedido, com ou sem conta, inclusive com falha, e "Reenviar" também conta.
  - O endereço é comparado sem espaços nas pontas e em minúsculas.
  - A contagem fica no banco com um código derivado do endereço, nunca o e-mail, e some depois de 60 minutos.
  - Acima do limite, a confirmação aparece igual e nada sai.
- **R5. Tempo igual.** A resposta não espera o envio, e o envio é concluído depois dela, também na Vercel. Com ou sem conta, a confirmação demora o mesmo.
- **R6. Página Nova senha.** Na moldura atual da Entrada (048): "Nova senha", "Confirmar senha" e "Salvar nova senha".
  - No campo Nova senha: vazio → "Informe a senha."; menos de 8 caracteres → "Use pelo menos 8 caracteres."; mais de 128 → "Use no máximo 128 caracteres."
  - No campo Confirmar: vazio → "Informe a senha."; diferente → "As senhas não são iguais."
  - Falha ao salvar, em aviso acima do botão: "Não foi possível salvar. Os campos continuam preenchidos."
  - Nesses casos nada muda e o link continua valendo. Espaço conta. Dois cliques em Salvar gravam uma vez.
- **R7. Senha aceita.** Troca a senha e encerra todas as sessões da conta, inclusive a que estiver aberta no mesmo navegador. As outras abas e aparelhos vão para Entrar. Abre Entrar com "Senha alterada. Entre com a nova senha." O orçamento não muda.
- **R8. Link inválido.** Vencido, gasto, substituído, sem código, ou que vence com a página aberta (ao salvar): "Este link não vale mais. Peça um novo." e "Pedir novo link", que abre Esqueci a senha.
- **R9. Falhas.** Brevo recusa ou não responde: a confirmação da R1, e o log guarda só "falha no envio". Falha de internet ou do nosso servidor: a frase da 048.
- **R10. Sem chave do Brevo.** Em desenvolvimento, o link aparece no terminal: é a única exceção à R11. Em produção, o log guarda só "envio não configurado" e a tela mostra a confirmação.
- **R11. Privacidade.** Em produção, nenhum log guarda senha, link, código ou e-mail. Erro da rota de login responde só "Não foi possível concluir.", sem pilha de erro, e o log também não guarda a pilha.

## Critérios de aceite
O envio é substituído nos testes, sem rede.
- **CA1.** Conta existente: sai um e-mail com o remetente, o assunto, o corpo da R2 e o link `/nova-senha#…`, sem senha (R2, R3).
- **CA2.** E-mail sem conta: mesma confirmação, nenhum envio (R1).
- **CA3.** Quatro pedidos (um deles por Reenviar) e, em outro teste, quatro simultâneos: 3 envios em cada. " Ana@X.com " e "ana@x.com" contam juntos. Aos 60 minutos do primeiro, um novo envio sai. A contagem não guarda o e-mail (R4).
- **CA4.** Com o Brevo demorando 5 s, em 20 pedidos com conta e 20 sem conta, a diferença entre as medianas é de até 200 ms, e os envios são concluídos depois da resposta (R5).
- **CA5.** Link aberto aos 29min59 mostra Nova senha; aos 30min, a frase da R8. Abrir duas vezes mostra Nova senha nas duas (R3, R8).
- **CA6.** Cada caso da R6 mostra a frase no campo previsto. 8 e 128 caracteres são aceitos, e 8 com espaço também. Falha forçada mostra o aviso, mantém os campos, a senha antiga ainda entra e o link vale (R6).
- **CA7.** Senha aceita: a nova entra, a antiga falha, outra sessão vai para Entrar e aparece "Senha alterada. Entre com a nova senha." Itens e lançamentos iguais. Dois cliques gravam uma vez. Com sessão aberta no mesmo navegador, Nova senha abre e, depois de salvar, essa sessão também termina (R6, R7).
- **CA8.** Link gasto mostra a frase da R8. Link anterior a um pedido aceito também. Link anterior a um 4º pedido bloqueado, ou a uma recusa do Brevo, continua valendo (R3, R8).
- **CA9.** Link sem código, ou vencido com a página aberta e depois Salvar: frase da R8, e "Pedir novo link" abre Esqueci a senha (R8).
- **CA10.** Brevo recusa, e em outro teste não responde: confirmação da R1 e log "falha no envio", sem e-mail nem link. Falha de internet: frase da 048 (R9, R11).
- **CA11.** Desenvolvimento sem chave: link no terminal. Produção sem chave: a tela mostra a confirmação e o log tem só "envio não configurado" (R10).
- **CA12.** Erro forçado na rota de login: resposta "Não foi possível concluir.", sem pilha; o log não traz pilha, e-mail nem link (R11).
- **CA13.** Com o link da conta A, a senha de A muda e a de B continua entrando.
- **CA14.** Nova senha em 390 e 1280 px, nos temas claro e escuro, só pelo teclado, com os estados "enviando" e "conferindo o link", como na 048 (FR-015).
- **CA15.** Link enviado, em 390 e 1280 px, claro e escuro: "Voltar para entrar" é o botão principal, com a largura toda, e "Reenviar link" é botão de texto, abaixo dele, como em `web-esqueci-enviado` (auditoria EV1; PM, 3 dez, pela 069).

## Telas
- Esqueci a senha e link enviado: `web-esqueci`, `web-esqueci-enviado` e, em 390 px, `esqueci-senha` do app (D-13).
- Nova senha e link inválido: **não têm artboard.** Os dois são desenhados a partir de `web-esqueci` e aprovados pelo PM **antes** do `ready`.
- Duas colunas a partir de 960 px (D-13) chega com a correção da moldura da Entrada, no lote 6. Esta spec usa a moldura como estiver.

## O que o PM precisa fazer
1. Criar a conta gratuita no Brevo e verificar o e-mail remetente.
2. Gerar a chave de envio.
3. Na Vercel, ambiente de produção: `BREVO_API_KEY` e `BREVO_SENDER_EMAIL`.
4. Na prova manual, conferir também a caixa de spam: sem domínio próprio, remetente Gmail ou Yahoo tende a cair lá.

## Substitui
- 048 (FR-013): falha do Brevo mostra a confirmação (R9).

## Fora de escopo
Trocar a senha estando logado, entrar com Google, trocar o e-mail da conta, entrar só pelo link, domínio próprio.

## Perguntas abertas
Nenhuma.

## Verificação
Preenchido pelo PM: data e resultado. Prova manual: pedir o link com a conta real, abrir no celular, salvar a senha nova, entrar com ela e falhar com a antiga.
