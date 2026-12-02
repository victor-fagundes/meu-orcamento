# Plano · 063 · Lote 3 do design system

## Resumo para o PM
1. Primeiro PR: refaz os controles (opção única, interruptor, seletor, chips, campos, botão, ícone).
2. Segundo PR: cria o cartão e ajusta tabelas, Ano, saldo, cabeçalho, navegação, Ajustes e Alertas.
3. Nada muda no banco; no Ano, o "—" passa a depender de haver lançamento no mês.

## Arquivos que mudam
DS = `packages/design-system/src`.
- `DS/base/contratos.ts`: props de `OpcaoUnica`, `SeletorSegmentado`, `ChipFiltro`, `Cartao`; `TabelaMeses` recebe células com "sem registro"; `Painel` ganha âncora (popover).
- `DS/web/`: novos `opcao-unica.tsx`, `seletor-segmentado.tsx`, `chip-filtro.tsx`, `cartao.tsx`; mudam `switch`, `botao`, `campo-busca`, `checkbox`, `avatar`, `icone`, `painel`, `tabela`, `navegacao-principal`, `chips` (vira base dos dois); `base.css`; `web.ts` exporta os novos.
- `DS/base/estado.ts`: `textoDoCampoMoeda` com ponto de milhar (web e app).
- `DS/core/formatters.ts`: `formatarBRLGrupo` (inteiro sem centavos zero, com centavos se houver).
- `DS/modulos/tabela-meses.ts`: `textoCelulaAno` distingue "sem registro" de zero.
- `DS/web/modulos/`: `bloco-saldo`, `grade-totais`, `grupo-com-medidor`, `linha-item`, `linha-lancamento`, `grafico-semanas` (valor sem quebra), `cabecalho-tela`, `tabela-meses`, `linha-ajuste`.
- `src/domain/ano-grade.ts`: `LinhaGrade` ganha `comLancamento: boolean[]`, propagado de item a categoria, tipo, sobra e total (só no Realizado).
- Telas: `lancamentos-tela.tsx` (rádios → OpcaoUnica, cartão na lista e nos vazios), `orcamento-tela.tsx` (SeletorSegmentado, um Cartao por tipo; grupos sem cartão próprio, com divisória), `resumo-tela.tsx` (ChipFiltro, popover), `ano-tela.tsx`, `categorias-tela.tsx` (segmentado só nas abas que já existem), `ajustes-moldura.tsx` e subpáginas de `src/app/app/ajustes/*` (Cartao).

## Banco
Sem migração.

## Testes escritos antes
DS: vitest + Testing Library (`packages/design-system/tests/web/`); domínio: `tests/`; telas: Playwright (`e2e/`).
- CA1: OpcaoUnica sem marcação, confirmar bloqueado, setas; "1 de 2" no Corrigir e "1 de 3" no Excluir. e2e: gravação igual.
- CA2: e2e com o cartão nas subpáginas, Lançamentos (lista, vazio, busca vazia) e Orçamento; categorias sem cartão próprio.
- CA3: SeletorSegmentado como rádio, colunas iguais; e2e 390/1280. ChipFiltro: mesmo resultado de hoje.
- CA4: e2e altura 48 e espaço 16; rodapé logo abaixo com 3 campos; preso à base com 12 parcelas.
- CA5: Switch com posição da bolinha por `aria-checked`.
- CA6: Botao carregando com texto, `aria-busy`, clique ignorado; indicador sem animação com menos movimento; 40 caracteres em 390.
- CA7: `textoDoCampoMoeda(180000)` = "1.800,00"; e2e grava 180000 e 180050; busca sem × vazia.
- CA8: e2e saldo 12345678 em 390 e 960 numa linha.
- CA9: `formatarBRLGrupo` 210000 e 210050; oculto.
- CA10: olho e linhas de Ajustes com 20 px.
- CA11: e2e hover e pressionado mudam o fundo; toque não deixa marca.
- CA12: Tabela no cartão, legenda só para leitor.
- CA13: domínio: Realizado sem lançamento = "—", compra 5000 + estorno 5000 = "0", soma sem filho com lançamento = "—"; Planejado zero = "—". DS: ponto e "mês atual" acessível.
- CA14 a CA18: e2e de cada regra, claro e escuro.
- CA19: e2e de largura em 360 e 390 em todas as áreas.

## Tarefas
**PR 1 · Controles**
- [x] T1 Testes de CA1, CA3, CA5 a CA7, CA10 (falhando).
- [x] T2 OpcaoUnica e troca dos rádios em Lançamentos (R1).
- [x] T3 SeletorSegmentado e ChipFiltro; Orçamento, Ano, abas de Categorias, filtros do Resumo (R3).
- [x] T4 Campos 48 px, espaço 16 e rodapé logo abaixo (R4).
- [x] T5 Switch com trilho (R5); Botao carregando e texto longo (R6).
- [x] T6 CampoMoeda, CampoBusca, Checkbox, Avatar (R7); Icone (R10).
- [x] T7 Tipos, testes, capturas para o PM.

**PR 2 · Cartão, tabelas e telas**
- [x] T8 Testes de CA2, CA8, CA9, CA11 a CA19 e o de domínio do Ano (falhando).
- [x] T9 Cartao e uso em Ajustes, Lançamentos e Orçamento (R2).
- [x] T10 Valor sem quebra (R8) e centavos nos grupos (R9).
- [x] T11 Hover e pressionado (R11); Tabela (R12).
- [x] T12 `ano-grade` com `comLancamento` e TabelaMeses (R13).
- [x] T13 BlocoSaldo (R14) e CabecalhoTela (R15).
- [x] T14 Navegação lateral (R16) e LinhaAjuste (R17).
- [x] T15 Painel como popover (R18).
- [x] T16 Tipos, testes, rodada e2e, capturas para o PM.

## Riscos
- e2e antigos que procuram rádios nativos, "mês atual" visível, ícones da lateral ou centavos nos grupos (042, 044, 046) precisam ser atualizados junto.
- `textoDoCampoMoeda` é compartilhado com o app: o ponto de milhar aparece também no Android novo.
- Popover pode ficar fora da tela perto da borda: limitar à janela.
- Cartão por tipo no Orçamento muda a altura da lista com o plano aberto (GAP-037, 062).
- Valor sem quebra pode estourar a largura em 360 px: CA19 cobre.

## O que depende do PM
Aprovar este plano e as capturas de cada PR (snapshots só após aprovação).
