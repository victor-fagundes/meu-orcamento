/**
 * Compara as capturas de duas pastas de tests/visual/out/telas, pixel a pixel.
 * Uso: node tests/visual/comparar.mjs antes depois
 */
import { readdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const raiz = path.resolve("tests/visual/out/telas");
const [a, b] = process.argv.slice(2);
if (!a || !b) throw new Error("Uso: node tests/visual/comparar.mjs <pasta-antes> <pasta-depois>");

async function pixels(arquivo) {
  const { data, info } = await sharp(arquivo).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, largura: info.width, altura: info.height };
}

const iguais = [];
const diferentes = [];
for (const nome of readdirSync(path.join(raiz, a)).filter((n) => n.endsWith(".png")).sort()) {
  const antes = await pixels(path.join(raiz, a, nome));
  let depois;
  try {
    depois = await pixels(path.join(raiz, b, nome));
  } catch {
    diferentes.push(`${nome}: falta em ${b}`);
    continue;
  }
  if (antes.largura !== depois.largura || antes.altura !== depois.altura) {
    diferentes.push(`${nome}: tamanho ${antes.largura}x${antes.altura} → ${depois.largura}x${depois.altura}`);
    continue;
  }
  let mudados = 0;
  for (let i = 0; i < antes.data.length; i += 4) {
    if (antes.data[i] !== depois.data[i] || antes.data[i + 1] !== depois.data[i + 1] || antes.data[i + 2] !== depois.data[i + 2]) mudados += 1;
  }
  if (mudados === 0) iguais.push(nome);
  else diferentes.push(`${nome}: ${mudados} pixels`);
}
process.stdout.write(`Idênticas: ${iguais.length}\nDiferentes: ${diferentes.length}\n${diferentes.join("\n")}\n`);
