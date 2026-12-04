import type { ReactNode } from 'react';
import type { IconName } from '../core/icons-paths.ts';
import type { EstadoConsumo } from '../core/types.ts';

/** Contratos únicos: web e React Native implementam exatamente estas props. */

export type VarianteBotao = 'primario' | 'secundario' | 'texto' | 'destrutivo';

export interface BotaoProps {
  readonly variante: VarianteBotao;
  readonly children: string;
  readonly onPress: () => void;
  readonly disabled?: boolean;
  readonly loading?: boolean;
  readonly largura?: 'total' | 'conteudo';
  /** Nome acessível. Obrigatório quando o botão não tem texto visível (ícone). */
  readonly acessibilidade?: string;
}

export interface CampoProps {
  readonly id: string;
  readonly rotulo: string;
  readonly valor: string;
  readonly onMudar: (valor: string) => void;
  readonly erro?: string;
  /** Estado de erro sem frase própria. A frase continua em `erro`, quando houver. */
  readonly invalido?: boolean;
  readonly desabilitado?: boolean;
  readonly placeholder?: string;
  readonly teclado?: 'texto' | 'decimal' | 'numerico';
  /** Ausente continua texto visível. */
  readonly tipo?: 'texto' | 'email' | 'senha';
  readonly completar?: 'nome' | 'email' | 'senha-atual' | 'senha-nova';
  /** Apoio fixo sob o campo; some quando há `erro` (069, R7). */
  readonly ajuda?: string;
}

export interface MedidorProps {
  readonly rotulo: string;
  /** Percentual inteiro. Acima de 100 a barra fica cheia, mas a frase mostra o valor real. */
  readonly valor: number;
  readonly estado: EstadoConsumo;
  /** Frase de estado: obrigatória. A cor nunca é o único sinal. */
  readonly frase: string;
  /** Quando o nome já está escrito ao lado. O leitor de tela continua a ouvir o rótulo. */
  readonly ocultarRotulo?: boolean;
}

export type TipoBanner = 'info' | 'atencao' | 'erro';

export interface BannerProps {
  readonly tipo: TipoBanner;
  readonly children: string;
}

export interface SnackbarProps {
  readonly mensagem: string;
  readonly onDesfazer?: () => void;
  readonly rotuloDesfazer?: string;
}

export interface CampoMoedaProps {
  readonly id: string;
  readonly rotulo: string;
  /** Valor atual em centavos. null quando o campo está vazio ou inválido. */
  readonly valor: number | null;
  readonly onMudar: (centavos: number | null) => void;
  readonly erro?: string;
  /** Frase de apoio. O erro, quando há, ocupa o lugar dela. */
  readonly ajuda?: string;
  readonly desabilitado?: boolean;
}

export interface OpcaoChip<T extends string> {
  readonly valor: T;
  readonly rotulo: string;
  /** Nome lido pelo leitor de tela quando difere do texto visível (068). */
  readonly rotuloAcessivel?: string;
}

export interface ChipsProps<T extends string> {
  /** Nome do grupo, lido por leitores de tela. */
  readonly rotuloGrupo: string;
  readonly opcoes: ReadonlyArray<OpcaoChip<T>>;
  readonly selecionado: T;
  readonly onSelecionar: (valor: T) => void;
}

/** Opção única em faixas (063, R1). Sem opção marcada até a pessoa escolher. */
export interface OpcaoUnicaProps<T extends string> {
  /** Nome do grupo de rádio (atributo name). */
  readonly nome: string;
  /** Nome do grupo, lido por leitores de tela. */
  readonly rotuloGrupo: string;
  readonly opcoes: ReadonlyArray<OpcaoChip<T>>;
  readonly selecionado: T | null;
  readonly onSelecionar: (valor: T) => void;
}

/** Cartão genérico (063, R2). Sem título, `rotulo` dá nome à região. */
export interface CartaoProps {
  readonly titulo?: string;
  readonly rotulo?: string;
  readonly children: ReactNode;
}

/** Símbolo da marca, igual nos dois temas (065, R1). O tamanho vem do CSS de quem usa. */
export interface MarcaProps {
  readonly className?: string;
}

/** Página inteira de aviso: 404 e erro geral (065, web-404). A ação vem pronta (link ou botão). */
export interface PaginaAvisoProps {
  /** Número grande acima do título, como "404". */
  readonly codigo?: string;
  readonly titulo: string;
  readonly texto: string;
  readonly acao: ReactNode;
}

/** Campo de arquivo: botão com contorno, foco visível e 48 px (065, CA3). */
export interface CampoArquivoProps {
  readonly rotulo: string;
  /** Tipos aceitos, como no atributo accept. */
  readonly aceita: string;
  readonly desabilitado?: boolean;
  readonly onArquivo: (arquivo: File) => void;
}

/** Dois campos na mesma linha, meio a meio (045, web-lanc-registrar). */
export interface LinhaCamposProps {
  readonly children: ReactNode;
}

export interface CheckboxProps {
  readonly id: string;
  readonly rotulo: string;
  readonly marcado: boolean;
  readonly onMudar: (marcado: boolean) => void;
  readonly desabilitado?: boolean;
}

export interface DialogoProps {
  readonly aberto: boolean;
  readonly titulo: string;
  readonly descricao: string;
  readonly textoCancelar?: string;
  readonly textoConfirmar: string;
  /** destrutivo usa o vermelho de erro e fica à direita, como na ficha de componentes. */
  readonly tipoConfirmar: 'primario' | 'destrutivo';
  readonly onCancelar: () => void;
  readonly onConfirmar: () => void;
  /** Radios de alcance. Ficam entre a descrição e os botões. */
  readonly children?: ReactNode;
  /** Confirmar fica inativo até haver uma escolha. */
  readonly confirmarDesabilitado?: boolean;
}

export interface FabProps {
  readonly rotulo: string;
  readonly onPress: () => void;
  /** Nome para o leitor de tela quando o texto visível é curto (ex.: "+ Registrar" / "Registrar lançamento", 067). */
  readonly nomeAcessivel?: string;
  readonly id?: string;
}

/** Botão de ação da navegação comum: topo da lateral ou flutuante (067). */
export interface AcaoNavegacao extends FabProps {
  readonly id: string;
  /** Com opções, o botão vira "+ Novo" e abre uma lista em vez de fazer a ação (070, R2, R3). */
  readonly opcoes?: ReadonlyArray<OpcaoFiltro>;
  /** Título da lista: nome do menu e título da folha ("Novo"). */
  readonly tituloOpcoes?: string;
  readonly onEscolher?: (valor: string) => void;
}

export interface OpcaoSelect {
  readonly valor: string;
  readonly rotulo: string;
}

export interface GrupoSelect {
  /** Ex.: "Despesas fixas". Vira <optgroup> no web e seção no celular. */
  readonly rotulo: string;
  readonly opcoes: ReadonlyArray<OpcaoSelect>;
}

export interface SelectProps {
  readonly id: string;
  readonly rotulo: string;
  readonly valor: string | null;
  readonly grupos: ReadonlyArray<GrupoSelect>;
  readonly onMudar: (valor: string) => void;
  readonly placeholder?: string;
  readonly erro?: string;
  readonly desabilitado?: boolean;
}

export interface PerguntaFormulario {
  readonly titulo: string;
  readonly descricao: string;
  readonly children: ReactNode;
  readonly textoConfirmar: string;
  readonly confirmarDesabilitado?: boolean;
  readonly erro?: string;
  readonly onCancelar: () => void;
  readonly onConfirmar: () => void;
}

export interface FormularioContainerProps {
  readonly aberto: boolean;
  readonly titulo: string;
  readonly children: ReactNode;
  readonly textoCancelar?: string;
  readonly textoSalvar: string;
  readonly salvarDesabilitado?: boolean;
  readonly onCancelar: () => void;
  readonly onSalvar: () => void;
  /** Pergunta no lugar dos campos, que continuam preenchidos. Cancelar, Esc, toque fora e voltar saem só dela. */
  readonly pergunta?: PerguntaFormulario;
  /** Texto de leitura em cinza logo abaixo do título (ex.: "Parcela 1 de 3 · restam 2 · Fatura 06/2026", 066). */
  readonly apoio?: string;
}

export interface AbaNavegacao {
  readonly id: string;
  readonly rotulo: string;
  readonly icone: IconName;
}

export interface NavegacaoPrincipalProps {
  readonly abas: ReadonlyArray<AbaNavegacao>;
  readonly ativa: string;
  readonly onNavegar: (id: string) => void;
  /** Entre a marca e as abas, só a partir de 720 px (067, R1). */
  readonly acao?: AcaoNavegacao;
}

export type ModoTema = 'light' | 'dark' | 'system';

export interface IconeProps {
  readonly nome: IconName;
  readonly tamanho?: 20 | 24;
  /** Nome acessível. Sem ele o ícone é decorativo (aria-hidden). */
  readonly rotulo?: string;
}

export interface SkeletonProps {
  readonly altura: number;
  readonly largura?: number | `${number}%`;
  readonly forma?: 'bloco' | 'linha' | 'cartao';
}

export interface EstadoErroProps {
  readonly mensagem: string;
  readonly onTentarNovamente: () => void;
  readonly textoAcao?: string;
}

export interface CabecalhoTelaProps {
  readonly titulo: string;
  /** Mostra ‹ e ›, para navegar por mês. */
  readonly navegacaoMes?: { readonly rotulo: string; readonly onAnterior: () => void; readonly onProximo: () => void };
  /** Mostra ‹ para voltar, em subtelas. */
  readonly onVoltar?: () => void;
}

export interface BlocoSaldoProps {
  readonly rotulo: string;
  /** Valor principal em centavos. Ausente quando o filtro não tem plano. */
  readonly valorCentavos: number | null;
  /** Percentual usado do planejado (inteiro). Ausente quando não há plano ou o pagamento não é Todas. */
  readonly percentualUsado: number | null;
  /** Estado em centavos. Ausente: sai do percentual. */
  readonly estado?: EstadoConsumo;
  readonly fraseApoio: string;
  readonly ocultado: boolean;
  readonly onAlternarOcultar: () => void;
  /** O artboard do Resumo coloca o olho no cabeçalho. */
  readonly exibirOcultar?: boolean;
}

export interface ItemTotal {
  readonly rotulo: string;
  readonly realizadoCentavos: number;
  readonly planejadoCentavos: number | null;
}

export interface GradeTotaisProps {
  readonly itens: ReadonlyArray<ItemTotal>;
  /** Presente: cada cartão é um botão e devolve o rótulo. */
  readonly onAbrir?: (rotulo: string) => void;
  /** Máscara dos dois valores. A frase de apoio some junto. */
  readonly ocultado?: boolean;
}

export interface GrupoComMedidorProps {
  readonly rotulo: string;
  readonly realizadoCentavos: number;
  readonly planejadoCentavos: number;
  readonly aberto: boolean;
  readonly onAlternar: () => void;
  readonly children?: ReactNode;
  /** Limite de atenção em percentual. Padrão 80. */
  readonly limiteAtencao?: number;
  /** Máscara das cifras. A frase e o medidor continuam. */
  readonly ocultado?: boolean;
}

export interface LinhaLancamentoProps {
  readonly descricao: string;
  readonly valorCentavos: number;
  /** Data ISO: 2026-11-15. */
  readonly dataIso: string;
  readonly item: string;
  readonly meio: string;
  /** Ex.: "Fatura 12/2026", quando a compra cai numa fatura de cartão. */
  readonly badgeFatura?: string;
  /** Ausente: a linha não é botão (detalhe da semana não abre edição). */
  readonly onAbrir?: () => void;
  /** Máscara do valor. Data, descrição e meio continuam visíveis. */
  readonly ocultado?: boolean;
}

export interface CartaoVazioProps {
  readonly titulo: string;
  readonly frase: string;
  readonly acao?: {
    readonly rotulo: string;
    readonly onPress: () => void;
    /** Secundario quando a ação só desfaz um filtro. Padrão primario. */
    readonly variante?: 'primario' | 'secundario';
  };
}

export interface LinhaItemProps {
  readonly nome: string;
  readonly realizadoCentavos: number;
  readonly planejadoCentavos: number;
  readonly onAbrir: () => void;
  /** Limite de atenção em percentual. Padrão 80. */
  readonly limiteAtencao?: number;
  /** Máscara das cifras. A frase continua. */
  readonly ocultado?: boolean;
}

export interface LinhaAjusteProps {
  readonly icone: IconName;
  readonly rotulo: string;
  readonly apoio?: string;
  readonly onAbrir: () => void;
  readonly destrutivo?: boolean;
  readonly atual?: boolean;
}

export interface RodapeAcoesProps {
  readonly textoPrincipal: string;
  readonly onPrincipal: () => void;
  readonly textoCancelar?: string;
  readonly onCancelar: () => void;
  readonly principalDestrutivo?: boolean;
  readonly principalDesabilitado?: boolean;
}

export interface CabecalhoSheetProps {
  readonly titulo: string;
  readonly subtitulo?: string;
}

export type NivelLinhaAno = 'tipo' | 'categoria' | 'item' | 'sobra';

export interface LinhaTabelaMeses {
  readonly id: string;
  readonly rotulo: string;
  readonly nivel: NivelLinhaAno;
  /** 12 valores, Jan a Dez, em centavos. Zero é sem movimento. */
  readonly valoresPorMes: ReadonlyArray<number>;
  /** Mês com registro (lançamento). Sem ele, zero é traço (063, R13). */
  readonly comRegistro?: ReadonlyArray<boolean>;
}

export interface TabelaMesesProps {
  readonly legenda: string;
  readonly linhas: ReadonlyArray<LinhaTabelaMeses>;
  /** Índice do mês de hoje, 0 = janeiro. Null quando o ano aberto não é o corrente. */
  readonly mesAtivo: number | null;
  /** Máscara "•••••" nos números. O traço permanece. */
  readonly ocultado?: boolean;
}

export interface ShellAppProps {
  readonly abas: ReadonlyArray<AbaNavegacao>;
  readonly ativa: string;
  readonly onNavegar: (id: string) => void;
  readonly cabecalho: ReactNode;
  /** As ações descem para a linha de baixo quando não cabem ao lado do título (053, R5). Só no web. */
  readonly quebraCabecalho?: boolean;
  /** Ação no topo da lateral (067, R1). */
  readonly acaoPrincipal?: AcaoNavegacao;
  /** Botão flutuante, só abaixo de 720 px (067, R2). Com ele, o aviso e o fim do conteúdo sobem (R7). */
  readonly flutuante?: AcaoNavegacao;
  readonly children: ReactNode;
}

export interface ColunaTabela {
  readonly id: string;
  readonly rotulo: string;
  readonly tipo: 'texto' | 'numero';
  /** Trilha da grade a partir de 720 px: token (`var(--tabela-data-largura)`) ou fração (`1.4fr`). Sem ela, `1fr`. */
  readonly largura?: string;
  /** Coluna em negrito; no celular, vai à 1ª linha do cartão (066). */
  readonly destaque?: boolean;
}

/** Marca curta ao lado do destaque (ex.: parcela "1/3"), com o texto do leitor de tela. */
export interface MarcaTabela {
  readonly texto: string;
  readonly leitor: string;
}

export interface LinhaTabela {
  readonly id: string;
  readonly celulas: Readonly<Record<string, string>>;
  /** Nome acessível do botão de ação da linha (ex.: "Editar Geladeira"). */
  readonly nomeAcao?: string;
  readonly marca?: MarcaTabela;
}

export interface TabelaProps {
  /** String obrigatória. Vira `<caption>`. */
  readonly caption: string;
  readonly colunas: ReadonlyArray<ColunaTabela>;
  readonly linhas: ReadonlyArray<LinhaTabela>;
  /** A linha correspondente leva `aria-selected="true"`. */
  readonly selecionadaId?: string;
  /**
   * Com este callback, cada linha ganha o botão de ação visível (`rotuloAcao`) depois da última coluna,
   * única parada de Tab da linha; clicar no resto da linha faz o mesmo (066, R3).
   */
  readonly onSelecionar?: (id: string) => void;
  /** Texto visível do botão de ação. Padrão: "Editar". */
  readonly rotuloAcao?: string;
  /** Prefixo do `id` do botão de ação, para devolver o foco. Padrão: "linha-". */
  readonly idPrefixo?: string;
}

export interface OpcaoFiltro {
  readonly valor: string;
  readonly rotulo: string;
}

/** Folha de baixo com uma opção por linha (066, D-12). Escolher fecha a folha. */
export interface FolhaOpcoesProps {
  readonly aberto: boolean;
  readonly titulo: string;
  readonly opcoes: ReadonlyArray<OpcaoFiltro>;
  readonly selecionado: string;
  readonly onEscolher: (valor: string) => void;
  readonly onFechar: () => void;
}

/**
 * Filtro de lista em botão, como o artboard ("Todos os itens ›") (066, D-12).
 * A partir de 720 px abre um menu de escolha única; abaixo, a FolhaOpcoes.
 * A primeira opção costuma ser "todos", com valor "".
 */
export interface FiltroListaProps {
  readonly id: string;
  /** Nome do filtro: título da folha e início do nome acessível ("Item: Mercado"). */
  readonly rotulo: string;
  readonly opcoes: ReadonlyArray<OpcaoFiltro>;
  readonly valor: string;
  readonly onMudar: (valor: string) => void;
}

export interface CampoBuscaProps {
  readonly id: string;
  readonly rotulo: string;
  readonly valor: string;
  readonly onMudar: (valor: string) => void;
  /** Id do resultado apontado por `aria-controls`. */
  readonly controlesId: string;
  /** Nome acessível do botão limpar. Padrão "Limpar". */
  readonly rotuloLimpar?: string;
}

export interface CampoDataProps {
  readonly id: string;
  readonly rotulo: string;
  /** `AAAA-MM-DD` ou vazio. */
  readonly valor: string;
  readonly onMudar: (valor: string) => void;
  readonly erro?: string;
  readonly desabilitado?: boolean;
}

export interface SwitchProps {
  readonly id: string;
  readonly rotulo: string;
  readonly marcado: boolean;
  readonly onMudar: (marcado: boolean) => void;
  readonly desabilitado?: boolean;
}

interface AcaoMenuBase {
  readonly id: string;
  readonly rotulo: string;
  readonly onEscolher: () => void;
}

export interface AcaoMenuSimples extends AcaoMenuBase {
  readonly destrutivo?: false;
}

/** Ação destrutiva pergunta antes e diz a consequência (062). */
export interface AcaoMenuDestrutiva extends AcaoMenuBase {
  readonly destrutivo: true;
  readonly pergunta: string;
  readonly consequencia: string;
  readonly textoConfirmar: string;
}

export type AcaoMenu = AcaoMenuSimples | AcaoMenuDestrutiva;

export interface MenuAcoesProps {
  readonly rotulo: string;
  readonly acoes: ReadonlyArray<AcaoMenu>;
}

export interface BotaoIconeProps {
  readonly nome: IconName;
  readonly rotulo: string;
  readonly onPress: () => void;
  readonly desabilitado?: boolean;
}

export interface AvatarProps {
  /** Até duas letras. */
  readonly iniciais: string;
  readonly nome?: string;
  /** Com o nome ao lado, o círculo é `aria-hidden` e o nome é texto. */
  readonly comNome?: boolean;
}
