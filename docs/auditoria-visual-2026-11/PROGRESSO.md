# Progresso da auditoria visual

Início: 2026-11-28. Regra: somente leitura em `src/` e `packages/`. Tudo desta auditoria fica em `auditoria-visual/`.

| Etapa | Arquivo | Status | Observação |
|---|---|---|---|
| 0. Preparação | `scripts/`, `capturas/` | concluída | artboards em `capturas/referencia/` (68 PNG); site em localhost:3000 com banco local; conta em `conta-teste.md` |
| 1. Inventário | `01-inventario.md` | concluída | 37 de 38 telas web com rota; 29 peças sem artboard |
| 2. Fundamentos | `02-fundamentos.md` | concluída | 3 altas (marca no escuro, tokens.css fora do gerador, foco no campo de arquivo) |
| 3. Componentes | `03-componentes.md` | concluída | 44 diferenças (5 altas); 270 capturas em `capturas/site/componentes/` |
| 4. Telas | `04-telas.md` | concluída | 191 achados (29 altas, 98 médias, 64 baixas); áreas em `telas/` |
| 5. Textos | `05-textos.md` | concluída | 95 diferenças (4 altas, 42 médias, 49 baixas) |
| 6. Relatório | `RELATORIO.md` | concluída | 379 diferenças (41 altas = 28 problemas únicos, 178 médias, 160 baixas) |

## Como retomar
- Leia esta tabela e continue da primeira etapa que não estiver "concluída".
- Capturas: `capturas/referencia/` (artboards) e `capturas/site/` (site e galeria).

## Registro
- 2026-11-28: pasta criada; fontes da verdade lidas (LEIA-ME, decisões, microcopy, tema escuro, README-USO, CHECKLIST, tokens.ts).
- 2026-11-28: capturas de carregamento descartadas — a troca de área não mostra o loading.tsx sem atrasar o servidor (exigiria mexer no código). Skeleton avaliado só na galeria (etapa 3).
- 2026-11-29: revisões por área retomadas e concluídas; 04-telas.md montado; site parado; banco local restaurado do backup (dados de teste guardados em _banco-com-dados-teste/).
