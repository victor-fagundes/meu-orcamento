# Resumo do produto · o que vale hoje

Fonte: PRD v1.0 (`docs/PRD_Meu_Orcamento_v1_0.txt`), specs até a 055 e da 057 à 060, decisões do PM até 1 dez 2026 (`docs/DECISOES_ASSUMIDAS_v1_0.md`, D-10 a D-25) e auditoria visual (`docs/auditoria-visual-2026-11/RELATORIO.md`). Entre colchetes, onde está o detalhe. Em dúvida, abra só essa seção ou spec.
**Atualize este arquivo sempre que uma spec virar verified ou o PM tomar uma decisão de produto.**

## Produto
- App pessoal de orçamento: planejar por item e mês, lançar gastos, acompanhar o consumo e receber alertas. [PRD 1–3]
- Web em produção (Vercel + Neon). [024]
- Mobile: React Native/Expo, depois da correção visual do web. O design system já tem versão para React Native. O Android nativo atual (Material 3) fica como exceção até ser substituído. [D-10]

## Estrutura do orçamento
- Quatro tipos, nesta ordem: Receitas, Despesas fixas, Despesas variáveis, Anuais. [041]
- Categoria agrupa os itens de um tipo; o item recebe plano e lançamentos. A palavra é sempre "categoria", nunca "grupo". Nome até 40 caracteres, único no tipo (ignora maiúsculas e acento). [041, D-11]
- Um item só: plano importado cai no item do catálogo, não cria item extra. [022]
- Arquivar item ou categoria tira do Orçamento e dos lançamentos novos; o histórico fica. Não há desarquivar nem reordenar. Renomear só categoria. [003, 041, 047, D-07]
- Catálogo inicial sem lançamentos. Dados de exemplo só com dois toques e só preenchem plano. [002, 047]

## Dinheiro, datas e parcelas
- Centavos inteiros em tudo. [PRD 6]
- Parcelas de 1 a 60, só no cartão, resto nas primeiras (R$ 100,00 em 3 = 33,34 + 33,33 + 33,33). [001, 007, D-12]
- Competência: débito, PIX e dinheiro pelo mês da data; cartão pelo mês da fatura. Fechamento de 1 a 28; compra no dia do fechamento vai para a fatura seguinte; sem fechamento, mês da compra; mudar o fechamento não move lançamento gravado. Editar sem mudar a data mantém o mês; trocar o pagamento acompanha a fatura nova (spec 057). [006, D-04, 047, D-17, D-18]
- Plano: 12 valores por item e ano, com "Aplicar também aos próximos meses". Alterar um mês não muda o histórico. "Copiar ano anterior" copia os 12 meses do item, e a tela Ano copia todos (spec 059). [004, 044, D-12, D-21]
- Compra parcelada em andamento (spec 060): data e valor total da compra original, começando na parcela escolhida; as anteriores não são criadas. A prévia mostra o valor e o mês de cada parcela. Nenhuma parcela de R$ 0,00. [D-22]
- Corrigir parcelamento: "Só esta parcela" ou "Esta e as próximas", dentro do painel ou da folha de edição. Falha ao salvar mantém a pergunta aberta. [045, 051, D-12]

## Telas do web
- **Formulários:** folha de baixo abaixo de 720 px e painel de 460 px a partir daí, inclusive o plano do item; rodapé sempre visível. Voltar do navegador, Esc e toque fora fecham só o de cima, sem gravar. Aviso com Desfazer fixo na tela. Em 360 e 390 px, nada passa da largura. [051] Campos de formulário usam os controles do navegador; filtros de lista são botões com menu a partir de 720 px e folha de baixo abaixo disso, tela a tela no lote 6. [D-12, 066]
- **Casca:** lateral de 240 px a partir de 720 px; barra inferior abaixo. Áreas: Resumo, Orçamento, Lançamentos, Ano, Ajustes. "Registrar lançamento" de qualquer tela: botão flutuante abaixo de 720 px (Resumo, Orçamento, Lançamentos e Ano) e no topo da barra lateral a partir de 720 px. É o único botão de criar de cada tela: "+ Registrar" abre o lançamento no contexto (mês; filtros em Lançamentos); em Orçamento, Cartões e Categorias vira "+ Novo", com menu "Lançamento" e a ação da tela. Conteúdo limitado a 960 px. [042, D-13, D-28, D-31: lote 6]
- **Resumo:** "Disponível neste mês" (planejado de despesas − gasto de despesas), frase de uso do planejado e dias restantes, quatro cartões por tipo que abrem o Orçamento, banner de alerta acima dos cartões, chips de filtro (sem botão "Filtros"), ocultar valores, cartão "Gasto por semana". A rosca e as barras do PRD saíram. [043, D-12] Lote 6, parte 6: segue os artboards `web-resumo-v2` e `telas-app/resumo-v2`; blocos "Em breve" só quando a função existir (até lá, Disponível na largura toda e "Gasto por semana" maior). [D-33]
- **Orçamento:** tipos fechados por padrão, consumo por item com frase de estado, plano em painel lateral. Conta nova: cartão de orientação no topo ("Comece definindo o plano dos seus itens") e itens zerados recolhidos. [044, D-12]
- **Lançamentos:** lista do mês por competência, busca no mês, selo da fatura, coluna Pagamento com o apelido do cartão, editar por escopo, excluir com desfazer em 10 s. [045, 009, 010, D-12]
- **Ano:** realizado de janeiro a dezembro por tipo; "Sobra no ano" = receitas − despesas. Filtro "Categorias ›" de seleção múltipla, que só esconde linhas (totais e sobra com tudo), lembrado no navegador, em Realizado e Planejado: entra na parte do Ano do lote 6. [046, D-29]
- **Ajustes:** grupo Dia a dia (Conta, Categorias e itens, Cartões, Limites de alerta, Itens arquivados) e grupo Dados e arquivos (Importar planilha, Importar fatura, Exportar, Dados de exemplo). Simulador de competência fora do menu. `/app/ajustes` mostra só o menu abaixo de 960 px; a partir daí, o menu e Categorias. Excluir conta e Sair da conta no fim, só no menu. Sair sempre com confirmação. Categorias fica dentro de Ajustes. [047, D-12]
- **Cartões:** desativado pode ser reativado pela lista de inativos. [D-12]
- **Entrada:** Entrar, Criar conta, Esqueci a senha, sessão expirada (com o e-mail já preenchido). Duas colunas a partir de 960 px. [048, D-12, D-13]
- **Mês:** setas "Mês anterior" e "Próximo mês" em Resumo, Orçamento e Lançamentos; trocar de mês mantém tipo e filtros. Em Lançamentos, item filtrado sem lançamento no mês diz o motivo e oferece "Limpar filtro". [053, D-23] No Resumo, filtro de pagamento mostra "—" no disponível e no planejado. [042, 043, 045, D-12]
- **Tema:** Claro (padrão até o fim do lote 6), Escuro ou Automático (igual ao aparelho), em Ajustes › Conta, guardado na conta e aplicado já na abertura. O escuro é proposta, a validar depois do claro. [047, 068, D-13, D-30]

## Alertas
- Limite global inteiro de 1 a 100, padrão 80%. Compara centavos: atenção ao chegar no limite ("chegou a" ou "passou de 80% do planejado"); igual ao plano, "no limite" em azul, depois dos outros; acima, "estourou em R$ x". O tipo entra na frase só quando duas categorias com o mesmo nome estão juntas nos alertas. [011, 047, 062, D-25]
- Limite por categoria: fora do produto e do cálculo de alerta. [D-12, spec 050]

## Dados
- Importar planilha CSV, XLSX, XLS ou ODS, com prévia antes de gravar e marcação de duplicata. Produto aceita até 10 MB; a hospedagem limita a 4 MB. [014, 020, 024, D-05]
- Importar planejamento pela planilha (positivo substitui; negativo ou ilegível zera o mês; vazio não apaga). [015, 020]
- Importar fatura em PDF com texto; sem leitura de imagem. O arquivo não é guardado. Na prévia, pagamento, juros, IOF e parcelas de próximas faturas vêm ignorados; valor negativo ou com "+ R$" é estorno; o boleto do Inter vem ignorado, e nenhuma linha com data some (D-19). A confirmação grava tudo ou nada. Compra ou parcela já lançada no cartão vem desmarcada como duplicata, e a pessoa pode importar mesmo assim. A parcela k/N entra no mês da fatura em que é cobrada; fatura só de parcelas pede o "Mês desta fatura". [016, 052, 054, 055, 058, Q-07, D-15 a D-17, D-19]
- Exportar CSV ou JSON em centavos, só da própria conta. Sem movimento: "Não havia movimento para exportar." [017, 047]
- Excluir conta: imediato, digitando EXCLUIR. Sem prazo de 30 dias. [D-06, 047]
- Telemetria sem dado pessoal. [018]

## Conta e acesso
- Senha com no mínimo 8 caracteres. Credencial errada mostra uma frase só, sem dizer qual campo falhou. [048]
- Sessão dura 30 dias e, quando usada, renova se já passaram 24 horas da última renovação. [D-12, spec 050]
- Esqueci a senha não revela se o e-mail tem conta. Link por e-mail (Brevo gratuito), vale 30 minutos e funciona uma vez; página de nova senha. Até a 026, a página mostra só "A recuperação de senha por e-mail ainda não está disponível." e "Voltar para entrar". [D-12, 048, spec 026]
- Recurso de outra conta responde 404. [001]

## Visual
- A aparência segue `docs/identidade-visual`; a estrutura segue `packages/design-system`. Material 3 proibido no web e no mobile novo. Fonte Manrope. [D-10, D-14]
- Em 390 px, os artboards do app (`telas-app/`) valem para o site. [D-13]
- Regras visuais fixadas pelo PM (campo 48 px, raio de cartão 16, botões à direita no computador e com largura total no celular etc.): ver D-14.

## Pendências conhecidas
- Correção visual do web em 8 lotes, na ordem do relatório da auditoria. Lote 1 (051) verified em 30 nov; lote 2 (062) verified em 1 dez. Specs 042–049 ficam `implemented` até cada lote passar pela revisão do PM.
- Specs 052, 054, 055 e 058 verified com fatura real do Inter (30 nov).
- Editar sem mudar a data (GAP-026): spec 057 verified (30 nov). Compra sem ano na data (GAP-018): spec 056 verified (1 dez); a fatura do Inter traz o ano (D-20).
- Mês e ano atuais no horário de Brasília (GAP-040; D-24): spec 061 verified (1 dez).
- Ordem (PM, 1 dez): 056, lotes 2 a 8, auditoria visual final, 026, Vai sobrar/Vai faltar, app, demais melhorias do appim.
- Prévia da Vercel sem banco (GAP-011).
