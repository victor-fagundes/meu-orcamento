/**
 * Cópia de segurança, restauração e conferência do plano por ano (spec 059).
 * Só leitura no banco de origem. Nada aqui mostra nome, descrição ou endereço de banco.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import postgres from "postgres";

const ANO_DA_CONVERSAO = 2026;
const ZEROS = Array(12).fill(0);

/** Erro escrito aqui: o texto dele pode ser mostrado. */
export class ErroConhecido extends Error {}

/**
 * O que mostrar de um erro. De erro do sistema ou do banco, só o código: o texto traz host, usuário ou
 * endereço. Quando o host tem vários endereços, o erro vem sem texto, com um código por tentativa.
 */
export function motivo(erro) {
  if (erro instanceof ErroConhecido) return erro.message;
  if (!(erro instanceof Error)) return "Código: desconhecido.";
  const partes = erro instanceof AggregateError && erro.errors.length > 0 ? erro.errors : [erro];
  const codigos = partes.map((e) => e?.code ?? e?.name ?? "desconhecido");
  return `Código: ${[...new Set(codigos)].join(", ")}.`;
}

/** @param {string} endereco */
export function conectar(endereco) {
  const url = new URL(endereco);
  const local = url.hostname === "127.0.0.1" || url.hostname === "localhost";
  return postgres({
    host: url.hostname,
    port: Number(url.port || 5432),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: decodeURIComponent(url.pathname.slice(1)),
    ssl: local ? false : "verify-full",
    max: 1,
    connect_timeout: 15,
    prepare: false,
    onnotice: () => undefined,
    connection: { TimeZone: "UTC", application_name: "plano-059" },
  });
}

/** O endereço vem só do terminal de quem roda; não é lido de arquivo nem mostrado. */
export function enderecoDoTerminal() {
  const endereco = process.env.DATABASE_URL_UNPOOLED?.trim();
  if (!endereco) throw new ErroConhecido("Falta DATABASE_URL_UNPOOLED neste terminal.");
  return endereco;
}

const nomeSql = (schema, tabela) => `"${schema}"."${tabela}"`;

/** Lê todas as tabelas do projeto num só instante, sem poder gravar. */
export async function lerTudo(sql) {
  return sql.begin("isolation level repeatable read read only", async (tx) => {
    const nomes = await tx`
      SELECT table_schema AS schema, table_name AS nome
      FROM information_schema.tables
      WHERE table_schema IN ('public', 'drizzle') AND table_type = 'BASE TABLE'
      ORDER BY table_schema, table_name`;
    const tabelas = [];
    for (const { schema, nome } of nomes) {
      const linhas = await tx.unsafe(`SELECT row_to_json(t)::text AS linha FROM ${nomeSql(schema, nome)} AS t`);
      const [{ n }] = await tx.unsafe(`SELECT count(*)::int AS n FROM ${nomeSql(schema, nome)}`);
      if (n !== linhas.length) throw new ErroConhecido(`Cópia incompleta em ${nome}.`);
      tabelas.push({ schema, nome, linhas: linhas.map((l) => l.linha).sort() });
    }
    return tabelas;
  });
}

const resumo = (conteudo) => createHash("sha256").update(conteudo).digest("hex");

/** Grava a cópia e confere o arquivo gravado. Devolve a pasta. */
export async function copiar(sql, raiz, agora = new Date()) {
  const tabelas = await lerTudo(sql);
  if (!tabelas.some((t) => t.nome === "itens")) throw new ErroConhecido("Este banco não tem a tabela de itens.");
  const pasta = path.join(raiz, agora.toISOString().slice(0, 19).replace(/:/g, "-"));
  mkdirSync(pasta, { recursive: true });
  const conteudo = JSON.stringify({ criadaEm: agora.toISOString(), tabelas });
  writeFileSync(path.join(pasta, "copia.json"), conteudo, { encoding: "utf8", flag: "wx" });
  writeFileSync(path.join(pasta, "copia.sha256"), resumo(conteudo), { encoding: "utf8", flag: "wx" });
  return { pasta, tabelas: abrir(pasta).tabelas };
}

export function abrir(pasta) {
  const conteudo = readFileSync(path.join(pasta, "copia.json"), "utf8");
  if (resumo(conteudo) !== readFileSync(path.join(pasta, "copia.sha256"), "utf8").trim()) {
    throw new ErroConhecido("A cópia foi alterada ou está incompleta.");
  }
  return JSON.parse(conteudo);
}

/** Restaura em um banco vazio, já com as tabelas, e confere linha por linha. */
export async function restaurar(sql, copia) {
  await sql.begin(async (tx) => {
    await tx.unsafe("SET LOCAL session_replication_role = replica");
    for (const { schema, nome, linhas } of copia.tabelas) {
      if (linhas.length === 0) continue;
      const alvo = nomeSql(schema, nome);
      await tx.unsafe(`INSERT INTO ${alvo} SELECT * FROM json_populate_recordset(NULL::${alvo}, $1::text::json)`, [
        `[${linhas.join(",")}]`,
      ]);
      if (schema === "drizzle") {
        await tx.unsafe(`SELECT setval(pg_get_serial_sequence('${alvo}', 'id'), (SELECT max(id) FROM ${alvo}))`);
      }
    }
  });
  const voltou = new Map((await lerTudo(sql)).map((t) => [`${t.schema}.${t.nome}`, t.linhas]));
  for (const { schema, nome, linhas } of copia.tabelas) {
    const depois = (voltou.get(`${schema}.${nome}`) ?? []).map(canonica);
    const antes = linhas.map(canonica);
    if (JSON.stringify(antes.sort()) !== JSON.stringify(depois.sort())) {
      throw new ErroConhecido(`A tabela ${nome} não voltou igual à cópia.`);
    }
  }
}

/** A ordem das colunas não importa. */
function canonica(linha) {
  return JSON.stringify(Object.entries(JSON.parse(linha)).sort(([a], [b]) => (a < b ? -1 : 1)));
}

function plano12(json) {
  if (json === undefined) return ZEROS;
  const valores = JSON.parse(json);
  if (!Array.isArray(valores) || valores.length !== 12 || !valores.every(Number.isInteger)) {
    throw new ErroConhecido("Plano fora do formato de 12 valores inteiros.");
  }
  return valores;
}

const linhasDe = (tabelas, nome) => (tabelas.find((t) => t.nome === nome)?.linhas ?? []).map((l) => JSON.parse(l));

/**
 * Compara a cópia com o banco convertido: cópia = plano sem ano = plano de 2026, valor por valor; os anos
 * anteriores da R3 iguais; nenhum outro ano. Lançamentos e itens sem mudança.
 */
export function conferir(copia, atual) {
  const diferencas = [];
  if (!atual.some((t) => t.nome === "planos")) return { diferencas: ["a tabela planos não existe"] };
  const antes = linhasDe(copia.tabelas, "itens");
  const depois = new Map(linhasDe(atual, "itens").map((i) => [i.id, i]));
  const lancAntes = linhasDe(copia.tabelas, "lancamentos");
  const lancDepois = linhasDe(atual, "lancamentos");
  const primeiroAno = new Map();
  for (const l of lancAntes) {
    const ano = /^(20\d{2})-\d{2}$/.exec(l.competencia)?.[1];
    if (ano) primeiroAno.set(l.orcamento_id, Math.min(primeiroAno.get(l.orcamento_id) ?? 9999, Number(ano)));
  }
  const planos = new Map();
  for (const p of linhasDe(atual, "planos")) planos.set(`${p.item_id}|${p.ano}`, p.valores_json);

  const somas = { copia: 0, semAno: 0, ano2026: 0 };
  const anosConferidos = new Set();
  let valores = 0;
  for (const item of antes) {
    const daCopia = plano12(item.plano_centavos_json);
    const semAno = plano12(depois.get(item.id)?.plano_centavos_json);
    const inicio = Math.min(primeiroAno.get(item.orcamento_id) ?? ANO_DA_CONVERSAO, ANO_DA_CONVERSAO);
    if (!depois.has(item.id)) diferencas.push(`item ${item.id}: sumiu`);
    daCopia.forEach((valor, mes) => {
      valores += 1;
      somas.copia += valor;
      somas.semAno += semAno[mes];
      if (semAno[mes] !== valor) diferencas.push(`item ${item.id}, mês ${mes + 1}: plano sem ano diferente`);
    });
    for (let ano = inicio; ano <= ANO_DA_CONVERSAO; ano += 1) {
      anosConferidos.add(ano);
      const doAno = plano12(planos.get(`${item.id}|${ano}`));
      planos.delete(`${item.id}|${ano}`);
      daCopia.forEach((valor, mes) => {
        if (ano === ANO_DA_CONVERSAO) somas.ano2026 += doAno[mes];
        if (doAno[mes] !== valor) diferencas.push(`item ${item.id}, ${ano}, mês ${mes + 1}: diferente`);
      });
    }
  }
  for (const chave of planos.keys()) diferencas.push(`plano a mais: ${chave.replace("|", ", ano ")}`);
  if (depois.size !== antes.length) diferencas.push(`itens: ${antes.length} na cópia, ${depois.size} no banco`);

  const soma = (linhas) => linhas.reduce((s, l) => s + l.valor_centavos, 0);
  if (lancAntes.length !== lancDepois.length || soma(lancAntes) !== soma(lancDepois)) {
    diferencas.push("lançamentos mudaram depois da cópia");
  }
  return {
    diferencas,
    itens: antes.length,
    valores,
    somas,
    anos: [...anosConferidos].sort(),
    lancamentos: lancAntes.length,
  };
}

export function mostrar(r) {
  if (r.itens !== undefined) {
    console.info(`Itens: ${r.itens} · valores comparados: ${r.valores} · lançamentos: ${r.lancamentos}`);
    console.info(`Anos com plano conferidos: ${r.anos.join(", ")}`);
    console.info(`Soma em centavos: cópia ${r.somas.copia} · plano antigo ${r.somas.semAno} · 2026 ${r.somas.ano2026}`);
  }
  for (const d of r.diferencas.slice(0, 20)) console.info(`- ${d}`);
  console.info(r.diferencas.length === 0 ? "RESULTADO: 0 diferença. Pode seguir." : `RESULTADO: ${r.diferencas.length} diferença(s). PARE.`);
}

/**
 * Garantia 2: cada merge na main virou uma publicação de produção, sozinho.
 * @param {{ pr: number, merge: string, publicacao: string | null, alvo: string | null }[]} registros
 */
export function avaliarPublicacoes(registros) {
  const problemas = registros
    .filter((r) => !r.publicacao || r.alvo !== "production")
    .map((r) => `PR ${r.pr}: o merge ${r.merge} não virou publicação de produção`);
  if (registros.length === 0) problemas.push("nenhum PR juntado foi encontrado");
  return problemas;
}
