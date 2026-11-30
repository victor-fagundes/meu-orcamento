import type { TextoPdf } from "@/domain/pdf-linhas";

/** Uma página com uma linha de texto por altura. Só para testes de domínio. */
export function paginaDeTexto(texto: string): TextoPdf[] {
  return texto
    .split("\n")
    .map((linha, i) => ({ texto: linha, x: 0, y: i * 20, largura: linha.length * 6, altura: 10 }))
    .filter((t) => t.texto.trim() !== "");
}
