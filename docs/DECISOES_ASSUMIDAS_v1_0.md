# Decisões assumidas — Meu Orçamento (refino v1.0)

*Decisões de produto tomadas para destravar histórias e Sprint 1. Revisar com Victor antes de contrato/fechamento de escopo.*

---

## Q-05 · Compra no dia do fechamento

**Decisão assumida (D-04):** Compra **no dia do fechamento** vai para a **fatura do mês seguinte** (regra Inter).

**UX:** Aviso no cadastro do cartão: *"Alguns bancos podem tratar o dia do fechamento de forma diferente. Confira no app do seu cartão."*

**MVP:** Sem override manual de competência por lançamento (fica para fase 2).

---

## Q-06 · Duplicidade na reimportação

**Decisão assumida (D-05):** Duplicata = mesma **data** + **valor (centavos)** + **descrição normalizada** (trim, lower, sem acento) + **meio de pagamento** (incl. cartão id).

**Comportamento:**
- Na prévia: linha marcada como *possível duplicata* (não importa por padrão).
- Checkbox por linha: *Importar mesmo assim*.
- Reimportação do mesmo arquivo: modal de confirmação + resumo de duplicatas (na fatura em PDF, vale a D-16).

---

## Q-07 · PDF escaneado

**Mantido fora do MVP.** Mensagem: *"Este PDF parece ser uma imagem. Baixe o PDF original no app do banco (com texto selecionável) ou lance manualmente."*

---

## Golden files (fixtures de QA)

Usar arquivos reais do Victor como baseline:

| Fixture | Caminho sugerido |
|---------|------------------|
| Planilha controle | `Controle_Financeiro_Victor_Atualizado.xlsx` (Downloads) |
| Export cartão | `fatura-inter-2026-12.csv` (Downloads) |
| PDF Inter | PDF de fatura Inter com texto (adicionar quando disponível) |

**Meta Release B:** ≥ 90% das linhas de compra corretas no Inter; ≥ 80% no parser genérico.

---

## Fatiamento de release (confirmado para planejamento)

| Release | Conteúdo | Critério de go-live |
|---------|----------|---------------------|
| **A** | Épicos 1–7 + MO-1102 | Usuário planeja, lança, acompanha, alerta — sem import |
| **B** | Épicos 8–9 + export + telemetria | Migração planilha + PDF |

---

## D-06 · Exclusão de conta

Imediata, depois de digitar EXCLUIR. Apaga a conta e, em cascade, o orçamento, os itens, os cartões, os lançamentos e a sessão. Frase diferente não apaga. Sem retenção de 30 dias nesta versão.

## D-07 · Renomear e reordenar

Fora desta versão. O MVP cria e arquiva item.

## D-08 · Copiar ano anterior

A ação informa que não há plano de outro ano e não altera os doze valores.

## D-09 · Filtro de período do Resumo

Mês de competência, pelas setas. Intervalo livre de datas fica fora desta versão. “Limpar filtros” zera pagamento e categoria, não o mês.

---

*08/11/2026 · complementado em 16/11/2026*

---

## Decisões do PM em 28 e 29/11/2026

### D-10 · Plataforma e visual
- Mobile novo em React Native/Expo, usando o mesmo design system. Começa depois da correção visual do web.
- O Android nativo (`android/`, Material 3) fica como exceção até ser substituído. Não recebe correção visual.
- Material 3 proibido no web e no mobile novo. A aparência segue `docs/identidade-visual`.

### D-11 · Vocabulário
- "Categoria" em todo lugar, nunca "grupo". Os artboards que dizem "grupo" serão corrigidos.
- Em divergência entre a microcopy e o artboard, vale a microcopy. No computador, "Toque de novo" vira "Clique de novo". "Sair" usa cor neutra.

### D-12 · Comportamento
- Limite de alerta por categoria sai do produto e do cálculo. Vale só o limite global.
- Sessão dura 30 dias e, quando usada, renova se já passaram 24 horas da última renovação.
- Recuperação de senha: link de 30 minutos, gasto só ao salvar a senha. Só um pedido aceito pelo Brevo invalida os links anteriores.
- Cartão desativado pode ser reativado pela lista de inativos.
- Banner de alerta do Resumo fica acima dos cartões.
- Orçamento de conta nova: cartão de orientação no topo e itens zerados recolhidos.
- Corrigir parcelamento: duas opções ("Só esta parcela", "Esta e as próximas"), dentro do painel.
- Parcelar só no cartão.
- Simulador de competência sai do menu de Ajustes.
- Categorias fica dentro de Ajustes.
- "Copiar ano anterior" deve copiar o plano do ano anterior.
- Resumo sem botão "Filtros": seguem os chips do artboard.
- "Aplicar também aos próximos meses" fica e entra no artboard do plano.
- Coluna Pagamento mostra o apelido do cartão.
- Campos de formulário (data e lista de opções) usam os controles do navegador.
- Filtros de lista usam botões como no artboard ("Todos os itens ›"): a lista de opções abre no menu do DS a partir de 720 px e numa folha que sobe de baixo abaixo disso, em todas as telas. A folha de opções é peça reutilizável do DS. Cada tela muda na sua parte do lote 6; a primeira é Lançamentos (066). Os chips de filtro do Resumo seguem o artboard do Resumo (D-14). (PM, 2 dez 2026; substitui "Data e lista de opções usam os controles do navegador" nos filtros.)
- Sessão expirada: e-mail já preenchido, só o campo de senha.
- Sair e Excluir conta só no menu de Ajustes, sem repetir na página Conta. Conta fica no grupo Dia a dia.
- As setas de mês voltam em Orçamento e Lançamentos, como a 042 e a 045 pedem (PM, 30/11/2026; spec própria depois da 051).
- O "—" do Resumo com filtro de pagamento fica (PM, 30/11/2026).
- Até a 026, Esqueci a senha mostra só "A recuperação de senha por e-mail ainda não está disponível." e o botão "Voltar para entrar", sem campo de e-mail (PM, 30/11/2026).

### D-13 · Larguras e tema
- Conteúdo limitado a 960 px.
- Em 390 px, os artboards do app valem para o site.
- Telas de duas colunas (Entrada e menu de Ajustes ao lado da página) só a partir de 960 px. A barra lateral continua a partir de 720 px.
- Painel de alertas: painel flutuante de 360 px no computador, folha de baixo no celular.
- Tema escuro é proposta: validar depois que o claro estiver fiel. Padrão Claro.

### D-14 · Regras visuais
- Campo com 48 px de altura e borda com contraste mínimo de 3:1.
- Botões de diálogo e de rodapé: à direita no computador, largura total no celular.
- "Desfazer" na cor de ação.
- Raio de cartão 16 no web; raio do seletor 12.
- Tamanhos fora da escala nos artboards são arredondados para a escala. Título com peso 700.
- Chips: seletor segmentado para escolha única (tipo no Orçamento, Realizado/Planejado no Ano, abas de Categorias); chip de filtro só nos filtros do Resumo.
- Fonte Manrope confirmada.

*29/11/2026*

### D-15 · Leitura da fatura em PDF
- Pagamento, juros e IOF com data aparecem na prévia já ignorados; a pessoa pode marcar.
- Linha com texto antes da data (salvo depois do valor de outra compra) e linha abaixo de "próximas faturas" ou "lançamentos futuros" também aparecem já ignoradas.
- Valor negativo na fatura é estorno (substitui "negativo = despesa" do PRD 5.13).
- Datas como "12 MAI" e "12 de mai. 2026" são lidas.
- PDF com texto e sem compras: "Nenhuma compra encontrada neste PDF. Confira o arquivo ou lance manualmente."
- Compra sem ano na data: spec própria, antes de janeiro de 2027.
- Fatura importada de novo e parcela 2/N já lançada: spec própria, logo depois da 052.
- A 052 foi testada com as faturas disponíveis (1 banco: Inter); falta testar com um segundo banco quando houver fatura.

### D-16 · Duplicata na fatura em PDF
- Na fatura, a janela de "mesmo arquivo" da D-05 é trocada pelo resumo de duplicatas na prévia.
- Lançamento com data, valor ou descrição mudados depois da importação volta como novo.
- Mesma fatura em outro cartão: avisa, sem bloquear.
- Parcela: exceção à D-05, com diferença de até N−1 centavos e o mesmo k/N.
- Parcela 2/N é reconhecida pela data original da compra. A data é testada com PDFs fictícios na 055 (PM, 30/11).
- Parcela 1/N depois da k/N: grava só as parcelas que faltam.
- Parcelas antecipadas: a 1/N não gera a parcela que já está em outra linha marcada da mesma fatura.
- Compra sem ano na data (GAP-018): spec 056, depois da 055.
- Parcela k/N importada sozinha no mês errado (GAP-022): spec 055, depois da 054 e antes da 051.

*30/11/2026*

### D-17 · Mês da parcela na fatura em PDF
- O período da fatura sai das compras à vista e 1/N. Data no período não muda; anterior avança, sem passar do mês da fatura.
- Sem essas compras, a prévia pede o "Mês desta fatura", e o mês das parcelas sai dele. Sem confirmar, não importa.
- A parcela também é duplicata com outra data, se descrição, k/N, cartão e mês são iguais e o valor está no limite (amplia a D-16).
- Parcela de "próximas faturas" marcada pela pessoa vai para o mês futuro dela.
- Editar um lançamento só recalcula o mês quando a data muda (GAP-026): spec 057, entre a 055 e a 056.

*30/11/2026*

### D-18 · Mês ao editar um lançamento
- Trocar o cartão ou a forma de pagamento sem mudar a data: à vista, mês da data pela regra do pagamento novo; parcela, anda a mesma diferença, sem perder a posição.
- Mudar a data de uma parcela: mês recalculado só pela data nova (PRD 5.5).
- Vale também para as parcelas feitas à mão. A criação não muda.
- Se o fechamento do cartão antigo mudou depois da gravação, a troca de cartão pode errar o mês da parcela: aceito, corrige-se pela data.
- A 057 inclui a gravação tudo ou nada em "Esta e as próximas" e o 404 ao excluir lançamento de outra conta.

*30/11/2026*

### D-19 · Leitura da fatura do Inter em PDF
- "+ R$" ou "+R$", com o "+" separado do texto anterior, é estorno em qualquer banco (completa a D-15); sem o "R$" ("DISNEY + 43,90"), é compra. O "Manual", de origem não conhecida, é tratado como estorno.
- Nenhuma linha com data some da prévia: no máximo, vem ignorada. Em fatura do Inter, as linhas do boleto vêm ignoradas, com qualquer número de valores. Só título, linha digitável e linha sem data não aparecem (PM, na aprovação do plano).
- O boleto é reconhecido por "Recibo do Pagador", "Ficha de Compensação" ou linha digitável, a conferir com a fatura real.
- O já gravado não é corrigido: o crédito que entrou como gasto se exclui à mão; a sobra "(Parcela )" fica e não causa duplicata.

*30/11/2026*

### D-20 · Ano da compra sem ano na fatura em PDF
- O ano sai do vencimento impresso: a data mais recente, com aquele dia e mês, que não passa dele.
- Sem vencimento com ano, a prévia pede o "Mês desta fatura", como na 055. O dia da importação não define o ano.
- Parcela a partir da 12ª: a data impressa é tratada como a da compra original. Vale também para as linhas de "próximas faturas" que a pessoa marcar.
- PDFs fictícios no formato do Inter, sem ano nas compras. A fatura real do Inter traz o ano, então a 056 não é urgente: substitui o prazo "antes de janeiro de 2027" da D-15 e fica depois da 053 na ordem.

*30/11/2026*

### D-21 · Plano por ano e Copiar ano anterior (spec 059)
- O plano passa a ser por ano (substitui a D-08). O atual vale para 2026 e para os anos anteriores com lançamento; 2027 começa zerado, sem herança.
- "Copiar ano anterior" troca os 12 meses do item e pergunta antes se já houver valor diferente. A tela Ano ganha "Copiar planejamento de 2026", para todos os itens.
- Planilha e dados de exemplo gravam no ano atual.
- O Android antigo grava sem ano, e vale o atual. Risco aceito: em dezembro de 2026, o PM não edita o plano pelo app Android.

*30/11/2026*

### D-22 · Compra parcelada em andamento (spec 060)
- A pessoa informa a data da compra original e o valor total da compra; o app calcula o mês e o valor de cada parcela.
- A prévia mostra o valor de cada parcela (ex.: "7 parcelas de R$ 150,90"), para comparar com a fatura antes de salvar.
- O campo "Começa na parcela" aparece sempre que "Parcelar" está ligado, com 1. Diferença em relação ao artboard aprovada.
- Sem aviso de parcela já existente: fica no GAP-032.
- Criar lançamento com item ou cartão de outra conta responde 404.
- Nenhuma parcela de R$ 0,00: compra parcelada com menos de R$ 0,01 por parcela é bloqueada, com mensagem.
- Corrigir a data de uma parcela segue a D-18; o mês errado fica no GAP-033.

*30/11/2026*

### D-23 · Setas de mês em Orçamento e Lançamentos (spec 053)
- No celular, o botão desce para a linha de baixo quando não couber ao lado das setas. O mês centralizado do artboard fica para o lote 3, nas três telas juntas.
- Filtro em item sem lançamento no mês novo: o filtro fica, a lista vazia diz o motivo ("Nenhum lançamento de Mercado neste mês.") e oferece limpar o filtro.
- Mês inválido no endereço fica no GAP-038 (P3).
- "Mês atual" no horário de Brasília em todas as telas: spec pequena logo depois da 053 (GAP-040, P2).

*30/11/2026*

### D-24 · Mês e ano atuais pelo horário de Brasília (spec 061)
- A data do lançamento novo abre com o hoje de Brasília, mesmo com o aparelho em outro fuso.
- Tela aberta na virada do mês fica no mês carregado até recarregar ou trocar de mês.
- O dia no nome do arquivo exportado segue Brasília.

*01/12/2026*

### D-25 · Lote 2 da correção visual (spec 062)
- Saldo e totais do Resumo lado a lado só a partir de 960 px.
- Gasto igual ao plano gera alerta azul, depois dos outros; no limite exato, "chegou a 80%". O alerta do total continua.
- O medidor do saldo usa o limite da conta, e o alerta separa categorias de mesmo nome em tipos diferentes, com o tipo na frase só quando duas categorias com o mesmo nome estão juntas nos alertas (PM, 1 dez, após as capturas).
- Semanas: barras horizontais no celular, semana inteira clicável, frase no lugar do gráfico em mês sem gasto e sem filtro.
- O nome repetido é corrigido também no componente do app; o MenuAcoes é corrigido, não removido.

*01/12/2026*

### D-26 · Lote 3 da correção visual (spec 063)
- Alertas e Semana no computador: popover de 360 px junto ao botão (decisão 12 da auditoria).
- Lista do Orçamento em cartões, um por tipo.
- Ano, Realizado: "—" só na célula sem lançamento; com lançamento, o zero mostra "0". O Planejado mantém "zero = —" da 046, porque o plano do ano não distingue zero de "sem plano".
- Ano: mês atual com ponto abaixo do nome e "mês atual" para leitor de tela (cor não é o único sinal).
- Filtros do Resumo: só a aparência de chip de filtro muda; o funcionamento fica para o lote 6.
- Navegação lateral do computador só com texto, sem ícones.
- Borda do campo com 3:1 (D-14) fica para o lote 5.
- A 063 sai em dois PRs: controles; depois cartão, tabelas e telas.
- Corrigir e Excluir parcelamento continuam sem opção marcada (051).

*01/12/2026*

### D-27 · Lote 4 da correção visual (spec 064)
- Título com peso 700: todos os títulos de 28 e 20 px (cabeçalho das telas, Ano, diálogo, folha, painel, cartão, entrada). Valor do saldo, totais, botões, marca e destaques da tabela continuam 800.
- "Desfazer" na cor de ação do tema oposto, como o site já faz (#ADC6FF no claro, #0058BE no escuro). O azul de ação do claro sobre o aviso escuro teria cerca de 2:1; o canvas é que está errado.
- Fundo escurecido no tema escuro: preto com 60%.
- Sem sombra no escuro, o popover de Alertas e Semana e o menu de ações ganham contorno de 1 px na cor de linha.
- Acima de 1280 px, o conteúdo de 960 px fica centralizado ao lado da barra lateral, com o cabeçalho na mesma coluna.

*02/12/2026*

### D-28 · Registrar lançamento de qualquer tela
- Celular (abaixo de 720 px): botão flutuante no canto inferior direito, em Resumo, Orçamento, Lançamentos e Ano (não em Ajustes nem na Entrada). Sempre abre "Registrar lançamento", já no mês da tela, acima da barra de baixo e sem cobrir o aviso de Desfazer. No Orçamento, "Novo item" fica no cabeçalho.
- Computador (720 px ou mais): botão "Registrar lançamento" fixo no topo da barra lateral, em todas as telas. O "Registrar" do cabeçalho de Lançamentos sai em todas as larguras, também no celular (PM, 2 dez, spec 067).
- Substitui a 042 (sem botão flutuante no site) e os botões flutuantes por tela dos artboards do app.

*02/12/2026*

### D-29 · Parte do Ano do lote 6: filtro de categorias
- Filtro "Categorias ›" no Ano, pela D-12: menu a partir de 720 px e folha de baixo abaixo disso, com seleção múltipla. Filtra só categorias; itens ficam de fora por enquanto.
- O filtro só esconde linhas: os totais de tipo e a "Sobra no ano" continuam calculados com tudo. Com filtro, aviso "Mostrando X de Y categorias" (ex.: "Mostrando 4 de 12 categorias").
- O navegador lembra a escolha.
- Vale para Realizado e Planejado.

*02/12/2026*

### D-30 · Troca de tema guardada na conta (lote 6, parte 3)
- Ajustes › Conta ganha "Tema": Claro, Escuro e Automático (igual ao aparelho; o leitor de tela lê "Automático, igual ao aparelho"), no fim da página Conta, abaixo dos dados da conta (spec 068, GAP-051).
- Coluna nova do tema no banco de produção aprovada, com ponto de restauração no Neon antes de aplicar.
- Padrão Claro até o fim do lote 6, porque o escuro ainda tem contraste pendente (GAP-052).
- A escolha fica guardada na conta e vale em qualquer aparelho; a tela abre já no tema escolhido, sem piscar o claro. Substitui "guardado no navegador" do resumo (047, D-13).
- A troca de tema é a parte 3 do lote 6; o Resumo passa a ser a parte 4.

*03/12/2026*

### D-31 · Um só botão de criar por tela (lote 6, parte 5)
- O botão de registrar passa a ser o único botão de criar em cada tela. Saem os botões próprios do cabeçalho e do conteúdo (ex.: "Novo item" no Orçamento, "+ Nova categoria" em Categorias, "Adicionar cartão" em Cartões).
- Resumo, Lançamentos e Ano: "+ Registrar" abre direto o formulário de lançamento, já preenchido pelo contexto: o mês da tela (data pela regra da 067, R4) e, em Lançamentos, os filtros ativos de item e pagamento.
- Telas com ação própria (Orçamento; Cartões e Categorias em Ajustes): o botão vira "+ Novo" e abre um menu curto, com "Lançamento" sempre em primeiro e a ação da tela em segundo, acompanhando a aba (ex.: "Item em Variáveis").
- Vale no celular (botão flutuante) e no computador (botão da barra lateral). No celular, o botão passa a aparecer também em Cartões e Categorias.
- Muda os artboards do Orçamento (botão no cabeçalho), de Cartões e de Categorias: decisão do PM.
- Substitui na D-28 e na 067 o "Novo item" no cabeçalho do Orçamento e a falta do botão flutuante nas subtelas de Ajustes com ação própria; na 044, "Novo item" no topo do conteúdo; na 047, "+ Nova categoria" e "Adicionar cartão" no conteúdo. A Entrada continua na parte 4; o Resumo passa a ser a parte 6.

*03/12/2026*

### D-32 · Open Finance e categorização automática
- Integrar o Open Finance pelo plano pessoal gratuito do Meu Pluggy (GAP-058). A spec da integração começa conferindo os termos atuais do plano pessoal do Meu Pluggy.
- Categorização automática sem IA, por regras (GAP-059).
- As duas entram depois de "Vai sobrar / Vai faltar" (GAP-024) e antes do app mobile.
- Open Finance sai da lista de fora do escopo do ARCHITECTURE.
- O protótipo do appim (artifact do claude.ai, fora do repositório) é a referência das melhorias do appim (GAP-060 a GAP-067). "Importar e conciliar" (GAP-063) é planejado junto com o Open Finance. A ordem das demais melhorias não muda.

*04/12/2026*

### D-33 · Resumo pelos artboards v2 (lote 6, parte 6)
- O Resumo passa a seguir `telas-web/web-resumo-v2.dc.html` (computador) e `telas-app/resumo-v2.dc.html` (celular), no lugar de `web-resumo-dados` e `telas-app/resumo`. A organização vem do protótipo do appim (artifact do claude.ai, fora do repositório).
- No lote 6 entra só o que já existe: "Disponível neste mês", os quatro cartões por tipo, "Gasto por semana", alertas, ocultar valores e setas de mês.
- Os blocos "Em breve" dos artboards não aparecem até a função existir. Enquanto isso, o Disponível ocupa a largura toda e o "Gasto por semana" fica maior.
- O Resumo continua como parte 6 do lote 6.

*04/12/2026*
