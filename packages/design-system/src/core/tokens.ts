// Fonte única de verdade dos tokens. Valores vêm de design-system/TOKENS.md e TEMA-ESCURO.md.

export const lightColors = {
  action: '#0058BE',
  onAction: '#FFFFFF',
  text: '#191C20',
  textMuted: '#43474E',
  surface: '#F8F9FF',
  card: '#FFFFFF',
  line: '#E3E6EF',
  field: '#ECEEF6',
  selected: '#D7E3FF',
  onSelected: '#001B3F',
  success: '#2E7D32',
  warnText: '#6B4B00',
  warnBar: '#9A6B00',
  warnBg: '#FFF3C4',
  error: '#BA1A1A',
  onError: '#FFFFFF',
  errorText: '#410002',
  errorBg: '#FFDAD6',
  snackbar: '#2F3033',
  snackbarText: '#F1F0F4',
  snackbarAction: '#ADC6FF',
  /** Banner info: hoje com os valores de seleção (064, R8). */
  infoBg: '#D7E3FF',
  infoText: '#001B3F',
  /** Contorno do campo: o cinza mais leve acima de 3:1, com pequena margem (065, R4, D-14). */
  campoContorno: '#898C94',
} as const;

export const darkColors = {
  action: '#ADC6FF',
  onAction: '#002E6B',
  text: '#E2E2E9',
  textMuted: '#C4C6D0',
  surface: '#111318',
  card: '#1B1C20',
  line: '#44474E',
  field: '#282A2F',
  selected: '#00458F',
  onSelected: '#D8E2FF',
  success: '#81C784',
  warnText: '#FFD966',
  warnBar: '#FFD966',
  warnBg: '#3D3000',
  error: '#FFB4AB',
  onError: '#690005',
  errorText: '#FFDAD6',
  errorBg: '#93000A',
  snackbar: '#E2E2E9',
  snackbarText: '#2F3033',
  snackbarAction: '#0058BE',
  infoBg: '#00458F',
  infoText: '#D8E2FF',
  campoContorno: '#696B74',
} as const;

/** Cores da marca: não mudam entre temas (065, R1). */
export const brandYellow = '#FFE600';
export const brandInk = '#191C20';
export const brandBlue = '#0058BE';

export type ColorToken = keyof typeof lightColors;

/** Escala de espaço (base 4). */
export const spacing = { 1: 4, 2: 8, 3: 12, 4: 16, 6: 24, 8: 32, 12: 48 } as const;

/** Raios, em px. */
/** `cartao`: raio de todo cartão do web (D-14, 064 R2). */
export const radius = { sm: 8, md: 12, lg: 14, xl: 16, '2xl': 20, cartao: 16, sheet: 28, full: 999 } as const;

/** Escala tipográfica: tamanho e linha, em px. */
export const typography = {
  family: 'Manrope',
  displayLg: { size: 56, line: 60 },
  displayMd: { size: 40, line: 44 },
  titleLg: { size: 28, line: 32 },
  titleMd: { size: 20, line: 24 },
  body: { size: 16, line: 24 },
  label: { size: 14, line: 20 },
  caption: { size: 12, line: 16 },
  weights: { regular: 400, medium: 500, bold: 700, extrabold: 800 },
  /** Letter-spacing, em em (064, R9). */
  tracking: { titulo: -0.02, display: -0.04, sobretitulo: 0.04, entrada: -0.03 },
} as const;

/** Espessuras de borda, em px (064, R9). */
export const borda = { linha: 1, contorno: 1.5 } as const;

/** Larguras de componente, em px (064, R9). */
/** `paginaAviso`: bloco central da 404 e do erro geral (065, web-404). */
/** `tabelaData` e `tabelaValor`: colunas fixas da tabela de Lançamentos (066, web-lanc-lista); `filtroMenuAltura`: altura máxima do menu do FiltroLista (066). */
export const larguras = { dialogo: 440, filtro: 240, textoVazio: 420, paginaAviso: 460, tabelaData: 100, tabelaValor: 130, filtroMenuAltura: 320 } as const;

/**
 * Elevação. `css` vale para web; `native` vale para React Native
 * (iOS usa shadow*, Android usa elevation).
 */
export const elevation = {
  0: { css: 'none', native: { shadowOpacity: 0, shadowRadius: 0, shadowOffset: { width: 0, height: 0 }, elevation: 0 } },
  1: { css: '0 1px 2px rgba(25, 28, 32, 0.06)', native: { shadowOpacity: 0.06, shadowRadius: 2, shadowOffset: { width: 0, height: 1 }, elevation: 1 } },
  2: { css: '0 8px 24px rgba(25, 28, 32, 0.16)', native: { shadowOpacity: 0.16, shadowRadius: 24, shadowOffset: { width: 0, height: 8 }, elevation: 6 } },
  fab: { css: '0 4px 12px rgba(0, 88, 190, 0.3)', native: { shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 6 } },
} as const;

/** Movimento, em ms. Com reduzir movimento, a duração é zero: no web pelo CSS (css.ts), no nativo pelos modais (native/reduzir-movimento.ts, 065). */
export const motion = {
  fast: 150,
  base: 200,
  slow: 300,
  easing: 'cubic-bezier(0.2, 0, 0, 1)',
} as const;

/** Estados de interação. */
export const stateTokens = {
  hoverFilter: 'brightness(0.94)',
  pressedScale: 0.98,
  focusWidth: 2,
  focusOffset: 2,
  disabledOpacity: 0.38,
} as const;

/** Camadas, de baixo para cima (051, R1). */
export const camadas = {
  conteudo: 0,
  navegacao: 10,
  menu: 20,
  aviso: 30,
  fundo: 40,
  painel: 50,
  dialogo: 60,
  pular: 70,
} as const;

/** Formulário: painel lateral no computador, folha de baixo no celular (051, R2). */
export const formulario = {
  painelLargura: 460,
  /** Parte da área visível que a folha pode ocupar. */
  folhaAltura: 0.9,
  puxadorLargura: 32,
  puxadorAltura: 4,
  /** Popover de Alertas e Semana no computador (063, R18). */
  popoverLargura: 360,
} as const;

/** Controles: alturas e medidas fixas (063, D-14). */
export const controle = {
  /** Campo, botão, chip e seletor: 48 px (D-14). */
  altura: 48,
  /** Faixa da opção única (063, R1). */
  opcaoAltura: 56,
  marcador: 20,
  switchLargura: 52,
  switchAltura: 32,
  switchBolinha: 20,
  checkbox: 20,
  avatar: 40,
  indicador: 18,
  /** Botão flutuante: 48 px, como no artboard do app (067, R2). */
  fabAltura: 48,
  /** Linha de ajuste em cartão, abaixo de 720 px. */
  linhaAjusteAltura: 56,
  medidorAltura: 8,
  seloPadding: 2,
  /** Área mínima de toque e clique (065, R2). */
  alvo: 48,
  /** Letra das setas ‹ › do cabeçalho. */
  setaFonte: 22,
  /** Campo dentro da tabela de importação (lote 8 decide a montagem). */
  campoTabela: 40,
  /** Nome "Meu Orçamento" ao lado da marca na barra lateral. */
  marcaNomeFonte: 18,
} as const;

/**
 * Gráfico de semanas do Resumo (062, web-resumo-dados). O artboard desenha o gráfico como imagem
 * de 520 de largura que cresce com a página: em 1280 px ela sai com 912 px (×1,75).
 * Barra de 80 × 130 na imagem = 140 × 228 na tela.
 */
export const grafico = {
  altura: 228,
  barraLargura: 140,
} as const;

/** Fundo escurecido atrás de painel, folha e diálogo, por tema (064, R3, D-27). */
export const scrim = { claro: 'rgba(25, 28, 32, 0.32)', escuro: 'rgba(0, 0, 0, 0.6)' } as const;

/**
 * Telas de antes de entrar (069, web-entrar e telas-app/entrar). `painel`: coluna da marca a partir de 960 px;
 * `marcaPainel`/`marcaCelular`: símbolo; `nomeCelular`: "Meu Orçamento" abaixo de 960 px (auditoria EN7);
 * `fraseFonte`/`fraseLinha`: "O que ainda cabe neste mês." no painel; `barraFonte`: título ao lado do ‹; `linkFonte`: "Esqueci a senha".
 */
export const entrada = { painel: 560, marcaPainel: 40, marcaCelular: 72, nomeCelular: 26, fraseFonte: 44, fraseLinha: 48, barraFonte: 18, linkFonte: 13 } as const;

/** Grid: celular até 719 px, desktop a partir de 720 px. */
export const grid = {
  breakpointDesktop: 720,
  sidebarWidth: 240,
  bottomBarHeight: 76,
  contentMaxWidth: 960,
  entradaLargura: 400,
  buscaLargura: 360,
  mobile: { columns: 4, margin: 16, gutter: 16 },
  desktop: { columns: 12, margin: 40, gutter: 24 },
} as const;
