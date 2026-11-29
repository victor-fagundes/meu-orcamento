// Ao terminar o turno: tipos e testes, só quando houve mudança em código.
// Falhou, o Claude continua e corrige.
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
let input = '';
for await (const c of process.stdin) input += c;
try { if (JSON.parse(input).stop_hook_active) process.exit(0); } catch {}
const raiz = process.env.CLAUDE_PROJECT_DIR || process.cwd();
if (!existsSync(`${raiz}/package.json`)) process.exit(0);
// No Windows, npx e npm são .cmd e só rodam com shell.
const shell = process.platform === 'win32';

// Sem mudança em código, não roda nada (economiza tempo e contexto em conversas e em edição de documento).
const git = spawnSync('git', ['status', '--porcelain'], { cwd: raiz, encoding: 'utf8', shell });
if (git.status === 0) {
  const caminhos = (git.stdout || '').split('\n').filter(Boolean)
    .map((l) => l.slice(3).split(' -> ').pop().replace(/^"|"$/g, ''));
  const mudouCodigo = caminhos.some((p) => /^(src|packages|tests|e2e|drizzle)\//.test(p) && !p.endsWith('.md'));
  if (!mudouCodigo) process.exit(0);
}

const passos = [['npx', ['tsc', '--noEmit']], ['npm', ['test', '--silent']]];
for (const [cmd, args] of passos) {
  const r = spawnSync(cmd, args, { cwd: raiz, encoding: 'utf8', shell });
  if (r.error) {
    console.error(`Não consegui rodar ${cmd}: ${r.error.message}`);
    process.exit(0);
  }
  if (r.status !== 0) {
    console.error(`Falhou: ${cmd} ${args.join(' ')}\n${`${r.stdout ?? ''}${r.stderr ?? ''}`.slice(-2500)}\nCorrija antes de encerrar.`);
    process.exit(2);
  }
}
