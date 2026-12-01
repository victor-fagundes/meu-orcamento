# 053 · Setas de mês em Orçamento e Lançamentos

Status: verified (PM, 2026-12-01, conferida pelo PM a partir das capturas) · Ready: PM, 2026-11-30 · Criada e conferida: 2026-11-30 · Depende de: 042, 043, 044, 045, 051, 059 · Origem: GAP-020, D-12, D-23 · Histórias: MO-304 e MO-401

## Objetivo
Trocar de mês sem sair do Orçamento ou de Lançamentos. A 042, a 044 e a 045 pedem as setas, mas hoje elas só existem no Resumo.

## Regras de negócio
- **R1. Setas.** Orçamento e Lançamentos mostram "Mês anterior" e "Próximo mês" no cabeçalho, em todas as larguras, com a aparência das setas do Resumo. Cada toque anda um mês, sem limite no passado ou no futuro, e o título mostra o mês novo. Ano e Ajustes continuam sem elas.
- **R2. Endereço.** Trocar de mês grava `?mes=AAAA-MM` e conserva o resto do endereço: `tipo` e `aberta` no Orçamento; `q`, `item` e `pagamento` em Lançamentos. Cada troca entra no histórico do navegador.
- **R3. Dados.** Tudo na tela passa a ser do mês destino (044 FR-006, 045 FR-011). No Orçamento, o plano é o do ano do mês destino (059). Trocar de mês não grava nada.
- **R4. Filtro de item.** Se o item filtrado não tem lançamento no mês destino, o filtro continua valendo, e o campo mostra o nome dele, também depois de recarregar. Com outros lançamentos no mês e sem texto de busca, a lista vazia diz "Nenhum lançamento de {item} neste mês." e oferece "Limpar filtro", que tira só o item e mantém o mês e o pagamento. Item inexistente ou de outra conta no endereço é ignorado: o campo mostra "Todos os itens" e a lista não é filtrada.
- **R5. Espaço.** Título, setas e botão ("Novo item em …" ou "Registrar") nunca ficam um sobre o outro. Quando não cabem na mesma linha, o botão desce para a linha de baixo, à direita (D-23).
- **R6. Continuidade.** O foco fica na seta usada. O aviso com Desfazer continua na tela e no prazo. A escolha de ocultar valores continua.
- **R7. Resumo.** Nada muda: aparência, setas, filtros e endereço.

## Critérios de aceite
Testes Playwright em 390 e 1280 px, salvo onde dito. Valores em centavos no banco.
- **CA1.** Dado o Orçamento ou Lançamentos, quando a tela abre, então há um "Mês anterior" e um "Próximo mês", no cabeçalho e fora do conteúdo. Em Ano e Ajustes não há nenhum (R1).
- **CA2.** Dado `/app/orcamento?mes=2026-11&tipo=V&aberta=Alimentação&aberta=Lazer`, quando toco em "Próximo mês", então o título é "Orçamento · dezembro de 2026", o endereço tem `mes=2026-12`, Variáveis continua marcada e as duas categorias continuam abertas (R1, R2).
- **CA3.** Dado um item com plano de R$ 400,00 (40000) em dez/2026 e R$ 450,00 (45000) em jan/2027, quando vou de dezembro a janeiro e volto, então vejo R$ 400,00, R$ 450,00 e R$ 400,00, e os planos gravados não mudam (R2, R3).
- **CA4.** Dado gasto de R$ 105,00 (10500) para um plano de R$ 100,00 (10000) em novembro e nenhum gasto em dezembro, quando vou a dezembro, então total, realizado, frase do item e banner são os de dezembro (R3).
- **CA5.** Dado Lançamentos de novembro com `q=uber` e `pagamento=deb`, quando vou a dezembro, então o endereço tem `mes=2026-12`, `q=uber` e `pagamento=deb`, os campos mostram os dois e a lista traz só o débito de dezembro que combina (R2, R3).
- **CA6.** Dado o filtro no item Mercado e `pagamento=deb`, e dezembro com débito de outro item e nada de Mercado, quando vou a dezembro, então o campo mostra "Mercado" e a tela diz "Nenhum lançamento de Mercado neste mês."; recarregar mostra o mesmo. "Limpar filtro" mostra os débitos de dezembro, com `mes=2026-12` e `pagamento=deb` no endereço e sem `item`. Se Mercado só tem Pix em dezembro, vale "Nenhum lançamento com esses filtros.", sem "Limpar filtro" (R4; 045 FR-010).
- **CA7.** Dado um mês destino sem lançamento: com texto de busca, a tela mostra o resultado da busca, e limpar mostra o cartão de vazio; sem texto, mostra o cartão de vazio com o nome do mês. Voltar a novembro mantém os filtros (R2, R3).
- **CA8.** Dado `/app/orcamento` ou `/app/lancamentos` sem `?mes=`, quando toco em "Mês anterior", então o endereço leva o mês anterior ao atual (R2).
- **CA9.** Dado que fui de novembro a dezembro, quando recarrego, então continuo em dezembro; quando uso o Voltar do navegador, então vejo novembro, com o mesmo tipo e filtros. Trocar de área pelo menu leva o mês (R2, 042).
- **CA10.** Em 360, 390, 719, 720, 959, 960 e 1280 px, nos quatro tipos do Orçamento e em Lançamentos, com setembro e novembro no título: título, setas e botão não se sobrepõem, cada controle recebe o clique no próprio centro, e a largura do documento é igual à da tela (R5; 051 R5).
- **CA11.** Pelo teclado, Enter em "Próximo mês" duas vezes, esperando cada troca, anda dois meses, e o foco continua na seta. O foco é visível no claro e no escuro (R6).
- **CA12.** Dado que excluí um lançamento de novembro, quando vou a dezembro antes de 10 s, então Desfazer continua visível; ao usá-lo e voltar, a linha está em novembro, uma vez só (R6; 045).
- **CA13.** Dados os valores ocultos, quando troco de mês nas duas telas, então a lista continua com "R$ •••••" (R6).
- **CA14.** Falha ao carregar o mês destino mostra "Não foi possível carregar o mês." e "Tentar de novo", sem totais falsos (044, 045), e as setas continuam no cabeçalho (R1).
- **CA15.** Dado um lançamento de outra conta em dezembro, quando vou a dezembro, então ele não aparece na lista, nos totais nem no filtro de item, e alterá-lo pela API responde 404. Com `item` de outra conta ou inexistente no endereço, o nome não aparece e a lista mostra todos os lançamentos do mês (R3, R4).
- **CA16.** `e2e/resumo.spec.ts` passa sem alteração, e as capturas do Resumo em 390 e 1280 px, antes e depois, são iguais (R7).
- **CA17.** O teste "setas de mês no cabeçalho" (`lancamentos.spec.ts`) roda sem `skip` e passa. "título sem mês" (`casca.spec.ts`) e "sem setas na página" (`orcamento.spec.ts`) passam a esperar as setas no cabeçalho, e nenhuma dentro do conteúdo (R1).

## Telas
- 1280 px: `docs/identidade-visual/telas-web/web-orc-dados` e `web-lanc-lista`; setas: `web-resumo-dados`.
- 390 px: `docs/identidade-visual/telas-app/orcamento` e `lancamentos`.
- Estados: os da 044 e da 045, mais o vazio do item filtrado (R4), no desenho de `web-lanc-busca-vazia`.
- Diferenças intencionais:
  - Em 1280 px, os artboards de Orçamento e Lançamentos não desenham setas; elas vêm do Resumo (D-12).
  - Em 390 px, o artboard tem "‹ novembro de 2026 ›" centralizado, sem o nome da tela, e botão flutuante. Aqui ficam o título atual e o botão no topo (042). O mês centralizado é do lote 3 (G20), para as três telas juntas.
  - Em Lançamentos, de 720 a 959 px, a tabela rola dentro da própria área, como já fazia abaixo de 720 px (051). Sem isso, em 720 px a página passava da tela, também antes desta spec (CA10).
  - Setas de 36 px, como no Resumo; o alvo de 48 px é do lote 5 (G21).

## Substitui
- 045 (FR-010 e premissa "não há um segundo botão de limpar"): só quando o item filtrado não tem lançamento no mês (R4).

## Fora de escopo
Mês inválido no endereço (GAP-038), mudar o cabeçalho do Resumo, alvo de 48 px (lote 5), lista de cartões em Lançamentos (lote 6), escolher mês por calendário, seta de ano, Android.

## Perguntas abertas
Nenhuma. Respondidas pelo PM em 30/11/2026 (D-23).

## Verificação
Verified (PM, 01/12/2026): conferida pelo PM a partir das capturas.
Implementação (2026-12-01): CA1 a CA17 passam nos testes. Rodada completa de navegador: 153 passam, 4 falham, 4 não rodam; sozinhos, Ajustes e setas passam inteiros, e o Ano falhava só em dezembro, também na main ("Dez" vira "Dez mês atual"): o teste passou a ter data fixa, em `mes-controlado.spec.ts`. Resumo: 12 capturas idênticas antes e depois (CA16). Capturas em `auditoria-visual/spec-053/` (fora do git).
