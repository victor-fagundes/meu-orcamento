# 051 · Celular utilizável (lote 1 da correção visual)

Status: draft · Criada: 2026-11-29 · Depende de: 042, 044, 045, 047 · Origem: auditoria visual, lote 1 (`docs/auditoria-visual-2026-11/RELATORIO.md`, G2, G3, G6, G11 e Ajustes AJ1)

## Objetivo
No celular, hoje não dá para salvar nada: a barra inferior fica por cima dos botões. Esta spec faz o site funcionar abaixo de 720 px: formulários e diálogos acima da navegação, formulários como folha de baixo, o aviso de "Desfazer" visível, a barra inferior cabendo na tela e Ajustes abrindo pelo menu.

## Regras de negócio
- **R1. Camadas.** Uma escala de camadas em token, nesta ordem, de baixo para cima: conteúdo, navegação (barra inferior e lateral), fundo escurecido, painel e diálogo, aviso. Painel ou diálogo aberto fica acima de toda navegação, e o fundo escurecido cobre a navegação. Nenhum valor de camada escrito solto no CSS.
- **R2. Folha de baixo.** Abaixo de 720 px, todo formulário abre como folha que sobe de baixo: topo arredondado de 28 px, puxador, altura até 90% da tela, rolagem interna e botões de ação sempre visíveis no rodapé. Vale como padrão do `FormularioContainer`, sem a tela precisar pedir. A partir de 720 px continua o painel lateral de 460 px.
- **R3. Onde vale a R2:** plano do item e Novo item (Orçamento); Registrar, Editar e Corrigir parcelamento (Lançamentos); Nova categoria e Renomear (Ajustes › Categorias); Adicionar e Editar cartão (Ajustes › Cartões). O painel de plano deixa de ir para o fim da página no celular.
- **R4. Aviso.** O aviso na base da tela (ex.: "Lançamento excluído · Desfazer") fica fixo, visível sem rolar, acima da barra inferior no celular e no canto inferior no computador. Continua 10 segundos.
- **R5. Barra inferior.** As 5 abas cabem em 360 px e em 390 px, com o rótulo inteiro e sem rolagem lateral. O destaque da aba ativa é uma pílula só em volta do ícone.
- **R6. Ajustes pelo menu.** Abaixo de 960 px, tocar em Ajustes abre o menu. Escolher uma entrada abre a página, e Voltar devolve ao menu. A partir de 960 px, o menu e a página aparecem lado a lado (D-13). A aba Ajustes continua marcada nas subpáginas.
- **R7.** Teclado e leitura continuam como em 042 a 047: o foco entra na folha ou no diálogo ao abrir, fica nele até fechar e volta a quem abriu. Esc fecha. Com menos movimento, a folha aparece sem animação.

## Critérios de aceite
Cada critério vale em 390 px e 719 px, nos temas claro e escuro, salvo onde dito.
- **CA1.** Em todos os formulários da R3, Salvar e Cancelar são clicáveis e gravam. O roteiro da auditoria que falhava ao clicar em Salvar (capturas `FALHA_*`) passa (R1, R3).
- **CA2.** Os diálogos Sair da conta, Desativar cartão, Arquivar item e Excluir lançamento ficam acima da barra inferior. Em 1280 px, o fundo escurecido cobre a barra lateral (R1).
- **CA3.** Abaixo de 720 px, os formulários da R3 abrem como folha com topo de 28 px e puxador. Com conteúdo longo (parcelado em 12 vezes), o rodapé com Salvar continua visível e o conteúdo rola dentro da folha (R2).
- **CA4.** Em 720 px e 1280 px, os mesmos formulários abrem como painel lateral de 460 px (R2).
- **CA5.** Excluir um lançamento mostra "Lançamento excluído · Desfazer" sem rolar a página, em 390 px e em 1280 px. "Desfazer" funciona dentro de 10 segundos (R4).
- **CA6.** Em 360 px e 390 px, a largura da barra inferior é igual à da tela, as 5 palavras aparecem inteiras e a aba ativa mostra a pílula só em volta do ícone (R5).
- **CA7.** Em 390 px, tocar em Ajustes mostra o menu, e não Categorias. Conta e depois Voltar volta ao menu. Em 1280 px, o menu e Categorias aparecem juntos (R6).
- **CA8.** Pelo teclado, abrir a folha leva o foco ao primeiro campo, e Esc fecha e devolve o foco ao botão que abriu (R7).
- **CA9.** Nenhuma cor, medida ou camada fora dos tokens. O teste de sincronia dos tokens passa.

## Telas
- Folha de baixo e barra inferior: `docs/identidade-visual/telas-app/` (os artboards do app valem para o site em 390 px, D-13) e `docs/identidade-visual/design-system-canvas/`.
- Painel lateral, diálogos e aviso: artboards `web-` já citados em 044, 045 e 047.
- Diferenças intencionais: nenhuma.

## Fora de escopo
Os outros 7 lotes da auditoria, inclusive as três regras soltas do `base.css` que quebram o layout de computador (G1, lote 2), mesmo que estejam no mesmo arquivo.

## Perguntas abertas
Nenhuma.

## Verificação
A implementação entrega capturas lado a lado, artboard e site, de cada critério em 390 px e 1280 px, claro e escuro, salvas em `auditoria-visual/lote-1/` (fora do git), mais a lista dos caminhos. O PM confere as capturas e testa no próprio celular antes de marcar `verified`.
Preenchido pelo PM: data e resultado.
