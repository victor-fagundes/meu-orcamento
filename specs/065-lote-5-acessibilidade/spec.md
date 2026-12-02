# 065 · Lote 5 da correção visual: marca e acessibilidade

Status: verified (PM, 2 dez) · Implemented: 2 dez · Ready: PM, 2 dez; conferida, sem ajustes · Criada: 2026-12-02 · Depende de: 062, 063, 064 (verified)

## Objetivo
A marca fica igual nos dois temas, todo controle tem foco visível e alvo de 48 px, o campo se distingue do fundo, e quem usa leitor de tela encontra título e região principal em todas as telas. O endereço errado e a falha geral passam a ter páginas em português, com a identidade.

Origem: auditoria visual de nov/2026, seção 5, "Lote 5" (G4, G8, G21, G37, CO1, IF2, Entrada N1, N2, EN10), D-14 (borda 3:1, adiada pela 063) e os acréscimos do backlog de 30 nov (Ano, Ajustes, `conteudo`, Categorias).

### Já resolvido pelos lotes 2 a 4 (conferido no código em 2 dez)
- Opção única de 56 px no lugar dos rádios de 16 px (063, G24). Nenhum `type="radio"` resta.
- Campo, botão, chip e seletor com 48 px (063, D-14).
- Amarelo da marca em token (`brandYellow`, 064).

## Regras de negócio
- R1. A marca usa três cores fixas, iguais nos dois temas: amarelo #FFE600, tinta #191C20 e azul #0058BE, em tokens `--md-brand-yellow`, `--md-brand-ink` e `--md-brand-blue`. Um só componente `Marca` do DS desenha o símbolo, usado na entrada e na barra lateral.
- R2. Todo controle que se toca ou clica tem área de pelo menos 48 × 48 px, mesmo quando o desenho é menor (a área extra pode ser invisível).
- R3. Todo controle tem foco visível pelo teclado: o anel padrão do DS (ação, `--state-focus-width`).
- R4. O campo de texto tem contorno de 1 px no cinza mais leve que passa de 3:1, com pequena margem, contra o cartão e contra o fundo, nos dois temas (D-14): #898C94 no claro (3,20:1 contra `surface`, 3,36:1 contra `card`) e #696B74 no escuro (3,21:1 contra `card`, 3,50:1 contra `surface`), em token novo `--md-campo-contorno`. Erro e foco continuam como hoje. O PM decide nas capturas se ficou leve ou pesado.
- R5. Cada tela tem um único `h1`, uma única região principal (`main`) e um único `id="conteudo"`, que é o destino do "Pular para o conteúdo". Os títulos não pulam nível.
- R6. Todo campo editável tem nome acessível.
- R7. Com "reduzir movimento" ligado no aparelho, os componentes nativos do DS abrem e fecham sem animação.

## Critérios de aceite
- [x] **CA1.** No tema escuro, em Entrar, Criar conta, Esqueci a senha e Sessão expirada, a tinta e o azul do símbolo são #191C20 e #0058BE (R1). A captura do escuro mostra o símbolo igual ao do claro.
- [x] **CA2.** Um teste confere que `entrada-moldura.tsx` e `navegacao-principal.tsx` usam o componente `Marca` e que não há hex de marca escrito direto em `.tsx` (R1).
- [x] **CA3.** No Importar planilha e no Importar fatura, ao chegar pelo Tab ao campo de arquivo, aparece o anel de foco; o campo tem 48 px de altura e Enter ou Espaço abre a escolha do arquivo (R2, R3). O campo vira o componente `CampoArquivo` do DS, e `src/components/file-field.tsx` e as regras `.file-field` de `globals.css` saem.
- [x] **CA4.** Um teste de navegador mede, em 390 px, a área clicável de: setas de mês (Orçamento, Lançamentos), setas de ano (Ano), Voltar do cabeçalho, sino e olho (Resumo), cabeçalho do grupo (Orçamento), linha clicável da tabela de Lançamentos, campo de arquivo. Todas têm pelo menos 48 × 48 px (R2). O botão de 44 px do cabeçalho passa a 48.
- [x] **CA5.** O teste de contraste dos tokens inclui o contorno do campo contra `card` e contra `surface`, nos dois temas, e passa com 3,2:1 ou mais (R4).
- [x] **CA6.** O teste da 064 que varre `base.css` e `globals.css` deixa de ter as exceções do lote 5 (marca e alvos de toque) e continua passando.
- [x] **CA7.** Endereço que não existe, logado ou não, mostra a página do `web-404` em português, com o tema do aparelho (escuro no escuro), e o botão "Voltar ao Orçamento" leva a `/app/orcamento` (sem sessão, o login de sempre).
- [x] **CA8.** Falha que derruba o site inteiro mostra uma página própria (`global-error`), com a identidade, em português, com o texto do `web-resumo-erro` sem "o resumo": "Não foi possível carregar.", "Verifique sua conexão e tente de novo." e o botão "Tentar de novo" (o mesmo do `EstadoErro`), sem dados da conta.
- [x] **CA9.** Em Ajustes › Conta, "Esqueci a senha" usa o botão de texto do DS, na cor de ação, com 4,5:1 ou mais nos dois temas (CO1).
- [x] **CA10.** Na prévia da fatura, a caixa de importar, a data e a descrição de cada linha têm nome acessível com o número da linha, como o valor já tem ("Importar linha 3", "Data da linha 3", "Descrição da linha 3") (R6, IF2).
- [x] **CA11.** Um teste de navegador percorre Resumo, Orçamento, Lançamentos, Ano, Ajustes (menu e cada página) e Entrar e confere: um `h1`, um `main`, um `id="conteudo"` e nenhum salto de nível de título (R5). Isso cobre: o título do Ano vira `h1`; Ano e Ajustes ganham região principal; o `id="conteudo"` deixa de aparecer na casca e na tela ao mesmo tempo (também nas páginas de carregando e erro); a frase "O que ainda cabe neste mês." deixa de ser `h2` antes do `h1` na entrada.
- [x] **CA12.** Em Ajustes › Categorias, o leitor de tela lê o botão de cada tipo como "Despesas, recolhido" ou "expandido", sem ler a setinha (R6).
- [x] **CA13.** Teste de unidade: com `AccessibilityInfo.isReduceMotionEnabled` verdadeiro, `Dialogo`, `FormularioContainer` e `Select` nativos usam `animationType="none"`; com falso, mantêm "fade" e "slide" (R7). O Android antigo em `android/` não muda.
- [x] **CA14.** Capturas antes e depois (390 e 1280 px, claro e escuro) mostram só as mudanças deste lote: marca no escuro, contorno dos campos, alvos maiores, Conta, 404.

## Telas
- Artboards: `docs/identidade-visual/telas-web/web-404.dc.html` (404), `web-resumo-erro.dc.html` (base do erro geral), `web-ajustes-conta.dc.html`, `web-entrar.dc.html`.
- Estados: sem tela nova de vazio ou carregando.
- Diferenças intencionais em relação aos artboards:
  - campos com contorno (os artboards não têm), pela D-14;
  - setas, sino e olho podem manter o desenho atual dentro de uma área de toque de 48 px;
  - "Esqueci a senha" na Conta não está no artboard; segue o botão de texto do DS.
  - 404: o "404" de 72 px do artboard vai a 56 px (escala, D-14).
  - Erro geral: a frase do `web-resumo-erro` sem "o resumo", em página própria com a marca.
  - Setas, sino e olho ficaram com 48 px também no desenho (não só na área de toque).
  - Cabeçalho da categoria no Orçamento: altura visual do artboard, com área de toque de 48 px invisível (PM, 2 dez).

## Fora de escopo
- Lote 6: foco do botão flutuante (nasce na spec de navegação comum, D-28); "carregando" do seletor de ano (AN5, só o alvo entra aqui); campos feitos à mão do Novo item (Orç N1); troca de tema em Conta (GAP-051); contorno em painéis no escuro (GAP-052).
- Lote 7: textos (datas em ISO e "Cadastre um cartão acima" da importação).
- Lote 8: montagem das telas de importação além do campo de arquivo.
- App Expo e Android antigo.

## Perguntas abertas
Respondidas pelo PM em 2 dez:
- P1. Contorno do campo: o cinza mais leve acima de 3:1, com cerca de 3,2:1 nos dois temas, e não 4,5:1 (R4).
- P2. 48 px só nas linhas de tabela clicáveis (Lançamentos); as de leitura (Ano, importação) ficam como estão (CA4).
- P3. Erro geral com o texto do `web-resumo-erro` (CA8).
- P4. O campo de arquivo vai ao DS neste lote (componente, foco, 48 px); a montagem das telas de importação fica no lote 8. Substitui, na 063, "FileField: lote 8".
- P5. Reduzir movimento no DS nativo agora, com teste de unidade; a conferência no aparelho fica para o app (CA13).

## Verificação
2 dez: o PM conferiu as capturas das telas e aprovou. PR 27 juntado com os testes locais (GitHub Actions fora do ar).
