/** Lê as compras de uma linha visual da fatura. Sem I/O. Valores em centavos. */

export type DiaMes = { dia: number; mes: number };

export type CompraLida = {
  /** posição da data no texto da linha */
  inicio: number;
  /** null quando a data é impossível ou não tem ano */
  dt: string | null;
  /** só na data sem ano: o ano sai do vencimento ou do mês escolhido (056) */
  diaMes: DiaMes | null;
  desc: string;
  /** um valor é o esperado; nenhum ou mais de um é inválido */
  valores: number[];
  estorno: boolean;
  /** há texto antes da data na linha (R6) */
  textoAntes: boolean;
};

/** Tem 29 de fevereiro: serve para conferir dia e mês sem ano. */
const ANO_BISSEXTO = 2000;
const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const NOME_MES =
  "jan(?:eiro)?|fev(?:ereiro)?|mar(?:[cç]o)?|abr(?:il)?|mai(?:o)?|jun(?:ho)?|jul(?:ho)?|ago(?:sto)?|set(?:embro)?|out(?:ubro)?|nov(?:embro)?|dez(?:embro)?";
const DATA_COM_ANO = /^(\d{1,2})([/-])(\d{1,2})\2(\d{4}|\d{2})(?=\s|$)/;
const DATA_SEM_ANO = /^(\d{1,2})\/(\d{1,2})(?=\s|$)/;
const DATA_POR_NOME = new RegExp(
  `^(\\d{1,2})(?:\\s+|/)(?:de\\s+)?(${NOME_MES})(?![a-zà-ú])\\.?(?:(?:\\s+de)?[\\s/]+(20\\d{2})(?=\\s|$))?(?=\\s|$)`,
  "i",
);
/**
 * Hífen solto ("LOJA - R$ 20,00") é separador; sinal é o hífen colado ou o menos "−".
 * "+" é sinal só no começo de palavra e antes de "R$" (058, R1): "DISNEY + 43,90" é compra.
 */
const VALOR =
  /(?<![\w.,/−-])(?:-(?=\S)|−\s*|(?<!\S)\+\s*(?=R\$))?(?:R\$\s*)?(?:-(?=\S)|−\s*)?(\d{1,3}(?:\.\d{3})+|\d+),(\d{2})(?![\d.,])(?!\s*%)(?:[-−](?=\s|$))?/g;

type DataLida = { dt: string | null; diaMes: DiaMes | null; fim: number; curta: boolean };
type ValorLido = { inicio: number; fim: number; centavos: number; negativo: boolean };

export function montarData(dia: number, mes: number, ano: number): string | null {
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  const existe = data.getUTCFullYear() === ano && data.getUTCMonth() === mes - 1 && data.getUTCDate() === dia;
  if (!existe || ano < 2000 || ano > 2099) return null;
  return `${ano}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

export function diaMesExiste({ dia, mes }: DiaMes): boolean {
  return montarData(dia, mes, ANO_BISSEXTO) !== null;
}

function lerDataEm(texto: string, posicao: number): DataLida | null {
  const resto = texto.slice(posicao);
  const completa = DATA_COM_ANO.exec(resto);
  if (completa) {
    const ano = Number(completa[4]);
    return {
      dt: montarData(Number(completa[1]), Number(completa[3]), ano < 100 ? 2000 + ano : ano),
      diaMes: null,
      fim: posicao + completa[0].length,
      curta: false,
    };
  }
  const porNome = DATA_POR_NOME.exec(resto);
  if (porNome) {
    const dia = Number(porNome[1]);
    const mes = MESES.indexOf(porNome[2]!.slice(0, 3).toLowerCase()) + 1;
    return {
      dt: porNome[3] ? montarData(dia, mes, Number(porNome[3])) : null,
      diaMes: porNome[3] ? null : { dia, mes },
      fim: posicao + porNome[0].length,
      curta: false,
    };
  }
  const curta = DATA_SEM_ANO.exec(resto);
  if (curta) {
    return {
      dt: null,
      diaMes: { dia: Number(curta[1]), mes: Number(curta[2]) },
      fim: posicao + curta[0].length,
      curta: true,
    };
  }
  return null;
}

/** Primeira data com ano em `texto`, a partir de `posicao`. Data impossível não conta. */
export function primeiraDataComAno(texto: string, posicao: number): string | null {
  for (let i = posicao; i < texto.length; i += 1) {
    if (/[\w/-]/.test(texto[i - 1] ?? "")) continue;
    const dt = lerDataEm(texto, i)?.dt;
    if (dt) return dt;
  }
  return null;
}

function comecaPalavra(texto: string, i: number): boolean {
  return texto[i] !== " " && (i === 0 || texto[i - 1] === " ");
}

function valoresDaLinha(texto: string): ValorLido[] {
  return [...texto.matchAll(VALOR)].map((m) => ({
    inicio: m.index,
    fim: m.index + m[0].length,
    centavos: Number(m[1]!.replace(/\./g, "")) * 100 + Number(m[2]),
    negativo: /[-−+]/.test(m[0]),
  }));
}

/**
 * Compra começa em uma data e termina no valor; depois dele, nova data começa outra.
 * DD/MM sem ano só é data no começo do texto ou depois de um valor: no resto é parcela.
 */
export function comprasDaLinha(texto: string): CompraLida[] {
  const valores = valoresDaLinha(texto);
  const compras: CompraLida[] = [];
  const primeira = texto.search(/\S/);
  if (primeira < 0) return [];

  let inicio = -1;
  let data: DataLida | null = null;
  for (let i = primeira; i < texto.length && !data; i += 1) {
    if (!comecaPalavra(texto, i)) continue;
    const lida = lerDataEm(texto, i);
    if (lida && (i === primeira || !lida.curta)) {
      data = lida;
      inicio = i;
    }
  }

  let textoAntes = inicio > primeira;
  while (data) {
    const fimDaData: number = data.fim;
    const primeiro = valores.find((v) => v.inicio >= fimDaData);

    let proximaData: DataLida | null = null;
    let proximoInicio = texto.length;
    if (primeiro) {
      for (let i = primeiro.fim; i < texto.length; i += 1) {
        if (!comecaPalavra(texto, i)) continue;
        const lida = lerDataEm(texto, i);
        if (lida && (!lida.curta || (lida.diaMes !== null && diaMesExiste(lida.diaMes)))) {
          proximaData = lida;
          proximoInicio = i;
          break;
        }
      }
    }

    const doTrecho: ValorLido[] = valores.filter((v) => v.inicio >= fimDaData && v.fim <= proximoInicio);
    const compra: CompraLida = {
      inicio,
      dt: data.dt,
      diaMes: data.diaMes,
      desc: limparDescricao(texto.slice(fimDaData, primeiro ? primeiro.inicio : texto.length)),
      valores: doTrecho.map((v) => v.centavos),
      estorno: doTrecho.some((v) => v.negativo),
      textoAntes,
    };
    if (!textoAntes || compra.valores.length > 0) compras.push(compra);

    data = proximaData;
    inicio = proximoInicio;
    textoAntes = false;
  }
  return compras;
}

function limparDescricao(texto: string): string {
  return texto
    .replace(/R\$/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^[\s·•|-]+|[\s·•|+−-]+$/g, "")
    .trim();
}

export function semAcento(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

/** R6: a descrição começa pela palavra inteira. */
export function descricaoNaoECompra(desc: string): boolean {
  return /^(total|subtotal|saldo|pagamento|juros|iof|encargos)(?![a-z0-9])/.test(semAcento(desc));
}

/** R6: título a partir do qual as linhas são de faturas seguintes. */
export function tituloDeFaturasSeguintes(texto: string): boolean {
  return /proximas\s+faturas|lancamentos\s+futuros/.test(semAcento(texto));
}
