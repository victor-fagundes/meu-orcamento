/** Garantia 2: confirma, pelos registros dos últimos PRs, que o merge na main publica a produção. Só lê. */
import { execSync } from "node:child_process";
import { avaliarPublicacoes } from "./plano-059.mjs";

const REPO = "victor-fagundes/meu-orcamento";
const rodar = (comando) => execSync(comando, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });

function alvoDaPublicacao(id) {
  try {
    return JSON.parse(rodar(`vercel inspect dpl_${id} --format=json`)).target ?? null;
  } catch {
    return null;
  }
}

try {
  const prs = JSON.parse(rodar(`gh pr list --repo ${REPO} --state merged --base main --limit 3 --json number,mergeCommit`));
  const registros = prs.map(({ number, mergeCommit }) => {
    const { statuses } = JSON.parse(rodar(`gh api repos/${REPO}/commits/${mergeCommit.oid}/status`));
    const ok = statuses.find((s) => s.context === "Vercel" && s.state === "success");
    const publicacao = ok?.target_url.split("/").at(-1) ?? null;
    return {
      pr: number,
      merge: mergeCommit.oid.slice(0, 7),
      publicacao,
      alvo: publicacao ? alvoDaPublicacao(publicacao) : null,
    };
  });
  for (const r of registros) console.info(`PR ${r.pr} · merge ${r.merge} · ${r.alvo ?? "sem publicação"}`);
  const problemas = avaliarPublicacoes(registros);
  for (const p of problemas) console.info(`- ${p}`);
  console.info(problemas.length === 0 ? "RESULTADO: o merge na main publica a produção." : "RESULTADO: não confirmado. PARE.");
  if (problemas.length > 0) process.exitCode = 1;
} catch {
  console.error("PARE. Não consegui ler os registros do GitHub ou da Vercel.");
  process.exitCode = 1;
}
