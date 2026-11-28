# Resumo do produto · o que vale hoje

Fonte: PRD v1.0 (`docs/PRD_Meu_Orcamento_v1_0.txt`), specs verified até a 048 e decisões do PM até 28 nov 2026. Entre colchetes, onde está o detalhe. Em dúvida, abra só essa seção ou spec.
**Atualize este arquivo sempre que uma spec virar verified ou o PM tomar uma decisão de produto.**

## Produto
- App pessoal de orçamento: planejar por item e mês, lançar gastos, acompanhar o consumo e receber alertas. [PRD 1–3]
- Web em produção (Vercel + Neon). [024]
- Mobile: React Native/Expo, a construir. O Android nativo atual fica até ser substituído. [decisão PM 28 nov 2026; 027–039 como histórico]

## Estrutura do orçamento
- Quatro tipos, nesta ordem: Receitas, Despesas fixas, Despesas variáveis, Anuais. [041]
- Categoria agrupa os itens de um tipo; o item recebe plano e lançamentos. Nome de categoria até 40 caracteres, único no tipo (ignora maiúsculas e acento). [041]
- Um item só: plano importado cai no item do catálogo, não cria item extra. [022]
- Arquivar item ou categoria tira do Orçamento e dos lançamentos novos; o histórico fica. Não há desarquivar nem reordenar. Renomear só categoria. [003, 041, 047, D-07]
- Catálogo inicial sem lançamentos. Dados de exemplo só com dois toques e só preenchem plano. [002, 047]

## Dinheiro, datas e parcelas
- Centavos inteiros em tudo. [PRD 6]
- Parcelas de 1 a 60, resto nas primeiras (R$ 100,00 em 3 = 33,34 + 33,33 + 33,33). Grupo gravado de uma vez. [001, 007]
- Competência: débito, PIX e dinheiro pelo mês da data; cartão pelo mês da fatura. Fechamento de 1 a 28; compra no dia do fechamento vai para a fatura seguinte; sem fechamento, mês da compra; mudar o fechamento não move lançamento gravado. [006, D-04, 047]
- Plano: 12 valores por item e ano, com "Aplicar também aos próximos meses". Alterar um mês não muda o histórico. "Copiar ano anterior" só avisa quando não há plano. [004, 044, D-08]

## Telas do web
- **Casca:** lateral de 240 px a partir de 720 px; barra inferior abaixo. Áreas: Resumo, Orçamento, Lançamentos, Ano, Ajustes. Sem botão flutuante. [042]
- **Resumo:** "Disponível neste mês" (planejado de despesas − gasto de despesas), frase de uso do planejado e dias restantes, quatro cartões por tipo que abrem o Orçamento, filtros por tipo, pagamento e categoria, ocultar valores, gráfico por semana. A rosca e as barras do PRD saíram. [043]
- **Orçamento:** tipos fechados por padrão, consumo por item com frase de estado ("Dentro do planejado", "Perto do limite · N%", "Estourou em R$ X"…), plano em painel lateral. [044]
- **Lançamentos:** lista do mês por competência, busca no mês, selo da fatura, editar por escopo ("só esta" ou "esta e as próximas"), excluir com desfazer em 10 s. [045, 009, 010]
- **Ano:** realizado de janeiro a dezembro por tipo; "Sobra no ano" = receitas − despesas. [046]
- **Ajustes:** grupo Dia a dia (Conta, Categorias e itens, Cartões, Limites de alerta, Itens arquivados) e grupo Dados e arquivos (Importar planilha, Importar fatura, Exportar, Simulador de competência, Dados de exemplo); Excluir conta e Sair da conta no fim. Sair sempre com confirmação. [047]
- **Entrada:** duas colunas a partir de 720 px; Entrar, Criar conta, Esqueci a senha, sessão expirada. [048]
- **Tema:** Claro, Escuro ou Sistema, guardado no navegador; padrão Claro. [047]

## Alertas
- Limite global inteiro de 1 a 100, padrão 80%. Preventivo ao chegar no limite; atingido em 100%. [011, 047]
- Limite por categoria: fora do produto por enquanto, no backlog. [decisão PM 28 nov 2026; PRD 5.10 desatualizado neste ponto]

## Dados
- Importar planilha CSV, XLSX, XLS ou ODS, com prévia antes de gravar e marcação de duplicata. Produto aceita até 10 MB; a hospedagem limita a 4 MB. [014, 020, 024, D-05]
- Importar planejamento pela planilha (positivo substitui; negativo ou ilegível zera o mês; vazio não apaga). [015, 020]
- Importar fatura em PDF com texto; sem leitura de imagem. O arquivo não é guardado. [016, Q-07]
- Exportar CSV ou JSON em centavos, só da própria conta. Sem movimento: "Não havia movimento para exportar." [017, 047]
- Excluir conta: imediato, digitando EXCLUIR. Sem prazo de 30 dias. [D-06, 047]
- Telemetria sem dado pessoal. [018]

## Conta e acesso
- Senha com no mínimo 8 caracteres. Credencial errada mostra uma frase só, sem dizer qual campo falhou. [048]
- Esqueci a senha não revela se o e-mail tem conta. Link vale 30 minutos e funciona uma vez. [048; decisão PM 28 nov 2026]
- A fazer (reescrever a 026): envio do e-mail pelo Brevo gratuito e a página de escolher a nova senha. [026]
- Recurso de outra conta responde 404. [001]

## Visual
- A aparência segue `docs/identidade-visual`; a estrutura segue `packages/design-system`. Material 3 proibido no web e no mobile. [decisão PM 28 nov 2026]

## Pendências conhecidas
- O site não está fiel à identidade visual. Auditoria completa pendente; a 049 não deve virar verified antes disso.
- Posição do banner de alerta no Resumo: a 043 (FR-022) e a 044 divergem. Confirmar com o PM.
- Tema escuro marcado como pendente na identidade visual.
- Specs da fase mobile ainda sem número. As citações a 051, 056 e 057 nas specs 047–049 estão obsoletas.
