/** Monta as linhas visuais de uma página a partir dos textos posicionados. Sem I/O. */

export type TextoPdf = {
  texto: string;
  x: number;
  /** cresce de cima para baixo */
  y: number;
  largura: number;
  altura: number;
};

export type LinhaPdf = {
  texto: string;
  y: number;
  altura: number;
  /** posição horizontal de cada caractere de `texto` */
  xs: number[];
};

const FRACAO_MESMA_ALTURA = 0.5;
const FRACAO_ESPACO = 0.15;
const TOLERANCIA_ALINHAMENTO = 3;

/** Textos na mesma altura formam uma linha, da esquerda para a direita (R1). */
export function linhasDaPagina(textos: readonly TextoPdf[]): LinhaPdf[] {
  const grupos: { y: number; altura: number; textos: TextoPdf[] }[] = [];
  const ordenados = textos.filter((t) => t.texto.trim() !== "").sort((a, b) => a.y - b.y);
  for (const texto of ordenados) {
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && texto.y - ultimo.y < FRACAO_MESMA_ALTURA * Math.min(texto.altura, ultimo.altura)) {
      ultimo.textos.push(texto);
    } else {
      grupos.push({ y: texto.y, altura: texto.altura, textos: [texto] });
    }
  }
  return grupos.map((grupo) => juntar(grupo.textos, grupo.y, grupo.altura));
}

function juntar(textos: readonly TextoPdf[], y: number, altura: number): LinhaPdf {
  let texto = "";
  const xs: number[] = [];
  let fim = Number.NEGATIVE_INFINITY;
  for (const parte of [...textos].sort((a, b) => a.x - b.x)) {
    if (texto !== "" && !texto.endsWith(" ") && parte.x - fim > FRACAO_ESPACO * altura) {
      texto += " ";
      xs.push(fim);
    }
    const caracteres = parte.texto.replace(/\s/g, " ");
    for (let i = 0; i < caracteres.length; i += 1) {
      if (caracteres[i] === " " && texto.endsWith(" ")) continue;
      texto += caracteres[i];
      xs.push(parte.x + (parte.largura * i) / caracteres.length);
    }
    fim = parte.x + parte.largura;
  }
  return { texto, y, altura, xs };
}

/** Onde começa cada coluna além da primeira: alinhamentos que se repetem em 2 ou mais linhas. */
export function iniciosDeColuna(candidatos: readonly number[]): number[] {
  const grupos: number[][] = [];
  for (const x of [...candidatos].sort((a, b) => a - b)) {
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && x - ultimo[0]! <= TOLERANCIA_ALINHAMENTO) ultimo.push(x);
    else grupos.push([x]);
  }
  return grupos.filter((g) => g.length >= 2).map((g) => g[0]!);
}

/**
 * Separa as linhas por coluna, na ordem de leitura. Só o que está no alinhamento da coluna vai para ela;
 * um "Vencimento 10/06" no alto da página, fora do alinhamento, continua inteiro.
 */
export function separarColunas(linhas: readonly LinhaPdf[], inicios: readonly number[]): LinhaPdf[][] {
  const colunas: LinhaPdf[][] = Array.from({ length: inicios.length + 1 }, () => []);
  for (const linha of linhas) {
    let resto = linha;
    for (let c = inicios.length - 1; c >= 0; c -= 1) {
      const corte = posicaoDoAlinhamento(resto, inicios[c]!);
      if (corte < 0) continue;
      colunas[c + 1]!.push(recortar(resto, corte, resto.texto.length));
      resto = recortar(resto, 0, corte);
    }
    if (resto.texto.trim() !== "") colunas[0]!.push(resto);
  }
  return colunas;
}

function posicaoDoAlinhamento(linha: LinhaPdf, x: number): number {
  for (let i = 0; i < linha.texto.length; i += 1) {
    const inicioDePalavra = linha.texto[i] !== " " && (i === 0 || linha.texto[i - 1] === " ");
    if (inicioDePalavra && Math.abs(linha.xs[i]! - x) <= TOLERANCIA_ALINHAMENTO) return i;
  }
  return -1;
}

function recortar(linha: LinhaPdf, inicio: number, fim: number): LinhaPdf {
  return { ...linha, texto: linha.texto.slice(inicio, fim), xs: linha.xs.slice(inicio, fim) };
}
