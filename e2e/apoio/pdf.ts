/** PDFs fictícios com texto selecionável, gerados só pelos testes. Nunca usar dado de fatura real. */

export type TextoNoPdf = { x: number; y: number; texto: string };

const X_PADRAO = 40;
const Y_TOPO = 790;
const ENTRELINHA = 18;

function escapar(texto: string): string {
  return texto.replace(/[\\()]/g, (c) => `\\${c}`);
}

/** Cada texto é guardado na ordem recebida, na posição dada. */
export function pdfComTextos(paginas: readonly (readonly TextoNoPdf[])[]): Buffer {
  const objetos: string[] = ["<< /Type /Catalog /Pages 2 0 R >>"];
  objetos.push(
    `<< /Type /Pages /Kids [${paginas.map((_, i) => `${4 + i * 2} 0 R`).join(" ")}] /Count ${paginas.length} >>`,
  );
  objetos.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  paginas.forEach((textos, i) => {
    const conteudo = textos
      .map((t) => `BT /F1 10 Tf 1 0 0 1 ${t.x} ${t.y} Tm (${escapar(t.texto)}) Tj ET`)
      .join("\n");
    objetos.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + i * 2} 0 R >>`,
    );
    objetos.push(`<< /Length ${conteudo.length} >>\nstream\n${conteudo}\nendstream`);
  });

  let pdf = "%PDF-1.4\n";
  const posicoes = objetos.map((objeto, i) => {
    const posicao = pdf.length;
    pdf += `${i + 1} 0 obj\n${objeto}\nendobj\n`;
    return posicao;
  });
  const inicio = pdf.length;
  pdf += `xref\n0 ${objetos.length + 1}\n0000000000 65535 f \n`;
  pdf += posicoes.map((p) => `${String(p).padStart(10, "0")} 00000 n \n`).join("");
  pdf += `trailer\n<< /Size ${objetos.length + 1} /Root 1 0 R >>\nstartxref\n${inicio}\n%%EOF\n`;
  return Buffer.from(pdf, "latin1");
}

export function colunaDeTextos(linhas: readonly string[], x = X_PADRAO, linhaInicial = 0): TextoNoPdf[] {
  return linhas.map((texto, i) => ({ x, y: Y_TOPO - (linhaInicial + i) * ENTRELINHA, texto }));
}

/** Uma lista de linhas por página. */
export function pdfComPaginas(paginas: readonly (readonly string[])[]): Buffer {
  return pdfComTextos(paginas.map((linhas) => colunaDeTextos(linhas)));
}

/** Uma linha por página. */
export function pdfComLinhas(linhas: readonly string[]): Buffer {
  return pdfComPaginas(linhas.map((linha) => [linha]));
}
