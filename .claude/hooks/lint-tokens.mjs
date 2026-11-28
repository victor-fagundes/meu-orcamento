// Bloqueia hex e px soltos em código de UI. Exit 2 devolve o erro ao Claude.
import { readFileSync } from 'node:fs';
let input = '';
for await (const c of process.stdin) input += c;
let file = '';
try { file = JSON.parse(input).tool_input?.file_path ?? ''; } catch { process.exit(0); }
const p = file.replaceAll('\\', '/');
const ehUI = /\.(tsx|css)$/.test(p) && /(^|\/)(src|app|components)\//.test(p);
const ehToken = /(core\/tokens|tokens\.css|\.test\.|\.stories\.)/.test(p);
if (!ehUI || ehToken) process.exit(0);
let src = '';
try { src = readFileSync(file, 'utf8'); } catch { process.exit(0); }
const achados = [];
src.split('\n').forEach((l, i) => {
  if (/^\s*(\/\/|\*|\/\*)/.test(l)) return;
  if (/#[0-9a-fA-F]{3,8}\b/.test(l) && !/href|id=|url\(#|&#/.test(l)) achados.push(`linha ${i + 1}: cor hexadecimal fora dos tokens`);
  if (/:\s*\d+px\b/.test(l) && !/var\(--/.test(l)) achados.push(`linha ${i + 1}: medida em px fora dos tokens`);
  if (/\bany\b/.test(l) && /:\s*any\b|as any|<any>/.test(l)) achados.push(`linha ${i + 1}: uso de any`);
  if (/console\.log/.test(l)) achados.push(`linha ${i + 1}: console.log`);
});
if (achados.length) {
  console.error(`Design system: ${file}\n${achados.slice(0, 10).join('\n')}\nUse tokens do packages/design-system.`);
  process.exit(2);
}
