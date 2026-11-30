import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from "vitest";
import { cartoes, itens, lancamentos } from "@/db/schema";
import type { PdfPreviewRow } from "@/domain/import-pdf";
import { contaDeTeste } from "@/test/banco";
import { postgresDeTeste, type Conexao } from "@/test/postgres";
import { FATURA_F } from "../../e2e/apoio/fatura-f";
import { pdfComPaginas } from "../../e2e/apoio/pdf";
import { commitImportPdf, lerFaturaPdf } from "./import-pdf";

const CHAVE = 54;

let servidor: Awaited<ReturnType<typeof postgresDeTeste>>;
let a: Conexao;
let b: Conexao;
let vigia: Conexao;
let rows: PdfPreviewRow[];

beforeAll(async () => {
  servidor = await postgresDeTeste();
  a = servidor.conectar();
  b = servidor.conectar();
  vigia = servidor.conectar();
  const leitura = await lerFaturaPdf(new Uint8Array(pdfComPaginas(FATURA_F)).buffer);
  if (!leitura.ok) throw new Error(leitura.error);
  rows = leitura.preview;
  await contaDeTeste(vigia.db, "a");
  await vigia.db.insert(cartoes).values([
    { id: "x", orcamentoId: "a", apelido: "X", diaFechamento: 20 },
    { id: "y", orcamentoId: "a", apelido: "Y", diaFechamento: 20 },
  ]);
  await vigia.db.insert(itens).values({ id: "despesa", orcamentoId: "a", tipo: "V", grupo: "Outros", nome: "Outros" });
  // A gravação da fatura para no meio enquanto o vigia segura a chave.
  await vigia.sql.unsafe(`
    CREATE FUNCTION pausa() RETURNS trigger AS $$
    BEGIN
      IF NEW.descricao = 'MERCADO ALFA' THEN PERFORM pg_advisory_xact_lock_shared(${CHAVE}); END IF;
      RETURN NEW;
    END $$ LANGUAGE plpgsql;
    CREATE TRIGGER pausa BEFORE INSERT ON lancamentos FOR EACH ROW EXECUTE FUNCTION pausa();
  `);
});

afterAll(async () => {
  for (const conexao of [a, b, vigia]) await conexao?.fechar();
  await servidor?.parar();
});

beforeEach(async () => {
  await vigia.db.delete(lancamentos);
  await vigia.sql`SELECT pg_advisory_lock(${CHAVE})`;
});

afterEach(async () => {
  await vigia.sql`SELECT pg_advisory_unlock_all()`;
});

const confirmar = (conexao: Conexao, cartaoId = "x", linhas = rows) =>
  commitImportPdf(conexao.db, "a", { cartaoId, rows: linhas, estornoMode: "ignore" });

/** `evento` "advisory": parada na gravação, já com a trava do cartão. */
async function esperarBloqueadas(total: number, evento = "%"): Promise<void> {
  const limite = Date.now() + 10_000;
  for (;;) {
    const [linha] = await vigia.sql<{ n: number }[]>`
      SELECT count(*)::int AS n FROM pg_stat_activity
      WHERE datname = current_database() AND wait_event_type = 'Lock' AND wait_event LIKE ${evento}`;
    if ((linha?.n ?? 0) >= total) return;
    if (Date.now() > limite) throw new Error(`Só ${linha?.n ?? 0} de ${total} esperando.`);
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
}

const soltar = () => vigia.sql`SELECT pg_advisory_unlock(${CHAVE})`;

it("o servidor é PostgreSQL 18", async () => {
  const [linha] = await vigia.sql<{ server_version: string }[]>`SHOW server_version`;
  expect(linha?.server_version).toMatch(/^18\./);
});

it("CA16: duas confirmações ao mesmo tempo gravam F uma vez", async () => {
  const primeira = confirmar(a);
  await esperarBloqueadas(1);
  const segunda = confirmar(b);
  await esperarBloqueadas(2);
  await soltar();

  expect(await primeira).toEqual({ imported: 7, skipped: 1, rejected: 0, duplicates: 0 });
  expect(await segunda).toEqual({ imported: 0, skipped: 1, rejected: 0, duplicates: 7 });
  const gravados = await vigia.db.select().from(lancamentos);
  expect(gravados).toHaveLength(7);
  expect(gravados.reduce((total, l) => total + l.valorCentavos, 0)).toBe(152471);
});

it("lançamento manual no mesmo cartão não espera a importação", async () => {
  const importacao = confirmar(a);
  await esperarBloqueadas(1);
  await b.sql`SET lock_timeout = '2s'`;
  await b.db.insert(lancamentos).values({
    id: "manual",
    orcamentoId: "a",
    itemId: "despesa",
    cartaoId: "x",
    descricao: "MANUAL",
    valorCentavos: 100,
    dataTransacao: "2026-05-10",
    competencia: "2026-05",
    meio: "cartao",
  });
  await b.sql`RESET lock_timeout`;
  await soltar();
  expect((await importacao).imported).toBe(7);
});

it("outro cartão não espera a trava deste: as duas gravam 7", async () => {
  const emX = confirmar(a, "x");
  await esperarBloqueadas(1);
  const emY = confirmar(b, "y");
  await esperarBloqueadas(2, "advisory");
  await soltar();
  expect((await emX).imported).toBe(7);
  expect((await emY).imported).toBe(7);
});

it("055: a mesma parcela com datas diferentes, ao mesmo tempo, entra uma vez", async () => {
  const fatura = async (dataDaParcela: string) => {
    const pagina = ["Fatura do cartão de crédito do banco de teste", "10/06/2026 MERCADO ALFA 150,90"];
    const pdf = pdfComPaginas([[...pagina, `${dataDaParcela} LOJA ZETA 02/03 33,33`]]);
    const leitura = await lerFaturaPdf(new Uint8Array(pdf).buffer);
    if (!leitura.ok) throw new Error(leitura.error);
    return leitura.preview;
  };
  const primeira = confirmar(a, "x", await fatura("10/05/2026"));
  await esperarBloqueadas(1);
  const segunda = confirmar(b, "x", await fatura("10/06/2026"));
  await esperarBloqueadas(2);
  await soltar();

  expect(await primeira).toMatchObject({ imported: 2, duplicates: 0 });
  expect(await segunda).toMatchObject({ imported: 0, duplicates: 2 });
  const parcelas = (await vigia.db.select().from(lancamentos)).filter((l) => l.parcelaN === 2);
  expect(parcelas).toMatchObject([{ valorCentavos: 3333, competencia: "2026-06" }]);
});
