/**
 * Junta duas capturas lado a lado (esquerda e direita), com faixa vermelha onde as linhas mudam.
 * Uso: node tests/visual/lado-a-lado.mjs <arquivo-esquerda> <arquivo-direita> <saida.png>
 */
import sharp from "sharp";

const [esq, dir, saida] = process.argv.slice(2);
if (!esq || !dir || !saida) throw new Error("Uso: node tests/visual/lado-a-lado.mjs <esquerda> <direita> <saida.png>");

const a = await sharp(esq).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const b = await sharp(dir).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const altura = Math.max(a.info.height, b.info.height);
const margem = 24;
const faixa = 8;
const largura = faixa + a.info.width + margem + b.info.width;

// Linhas diferentes (mesma altura de linha nas duas imagens).
const marcas = [];
const comum = Math.min(a.info.height, b.info.height);
const minLargura = Math.min(a.info.width, b.info.width);
for (let y = 0; y < comum; y += 1) {
  for (let x = 0; x < minLargura; x += 1) {
    const ia = (y * a.info.width + x) * 4;
    const ib = (y * b.info.width + x) * 4;
    if (a.data[ia] !== b.data[ib] || a.data[ia + 1] !== b.data[ib + 1] || a.data[ia + 2] !== b.data[ib + 2]) {
      marcas.push(y);
      break;
    }
  }
}
const faixaSvg = `<svg width="${faixa}" height="${altura}">${marcas.map((y) => `<rect x="0" y="${y}" width="${faixa}" height="1" fill="red"/>`).join("")}</svg>`;

await sharp({ create: { width: largura, height: altura, channels: 4, background: "#888888" } })
  .composite([
    { input: Buffer.from(faixaSvg), left: 0, top: 0 },
    { input: esq, left: faixa, top: 0 },
    { input: dir, left: faixa + a.info.width + margem, top: 0 },
  ])
  .png()
  .toFile(saida);
