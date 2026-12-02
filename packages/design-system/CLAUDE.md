# Regras de tela (web e mobile)

Valem em `src/app`, `src/components` e `packages/design-system`.

- **Aparência:** `docs/identidade-visual` vence. Abra só o artboard da tela da tarefa: `telas-web/` (1280 px, prefixo `web-`) ou `telas-app/` (390 px). Decisão visual em dúvida: `docs/identidade-visual/decisoes/DECISOES_identidade_visual.md`, só a seção necessária.
- **Estrutura:** componentes e tokens deste pacote. Não criar componente de interface fora dele. Valor novo entra em `src/core/tokens.ts` e depois `npm run gen:css`; `tokens.css` não se edita à mão.
- Proibido hex, px, rem ou dp soltos em estilo, e Material 3.
- **Textos:** `docs/identidade-visual/decisoes/MICROCOPY.md`. Saldos: "Disponível neste mês" e "Sobra no ano".
- **Web:** lateral de 240 px a partir de 720 px; barra inferior abaixo disso; "Registrar lançamento" no topo da lateral e em botão flutuante abaixo de 720 px (D-28, entra na spec de navegação do lote 6). Formulário em painel lateral sobreposto de 460 px a partir de 720 px e em folha de baixo abaixo disso (spec 051); diálogo centralizado só para confirmação. Filtro de lista: botão como no artboard, com menu a partir de 720 px e folha de opções (peça do DS) abaixo disso; campo de formulário usa o controle do navegador (D-12, 066). **Mobile:** formulário em folha de baixo.
- **Estados:** vazio (título, frase e ação); erro com `role="alert"`; carregando sem mostrar vazio ou zero falso; sucesso com aviso.
- Saldo principal sempre com botão de ocultar valores.
- **Antes de entregar:** passe o `CHECKLIST.md` deste pacote e compare a captura da tela com o artboard (1280 px e 390 px, claro e escuro). Usar componente do design system não garante ficar igual ao artboard: só a comparação visual garante. Registre na spec qualquer diferença intencional.
