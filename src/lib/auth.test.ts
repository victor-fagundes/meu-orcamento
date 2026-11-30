import type { PGlite } from "@electric-sql/pglite";
import { hashPassword } from "better-auth/crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Db } from "@/db";
import * as schema from "@/db/schema";
import { bancoDeTeste, contaDeTeste } from "@/test/banco";
import { criarAuth } from "./auth";

const HORA = 60 * 60 * 1000;
const DIA = 24 * HORA;
const INICIO = new Date("2026-11-01T12:00:00.000Z").getTime();

let db: Db;
let client: PGlite;
let auth: ReturnType<typeof criarAuth>;

beforeEach(async () => {
  ({ db, client } = await bancoDeTeste());
  await contaDeTeste(db, "a");
  await db.insert(schema.account).values({
    id: "acc",
    accountId: "user-a",
    providerId: "credential",
    userId: "user-a",
    password: await hashPassword("senha-de-teste"),
  });
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(INICIO);
  auth = criarAuth(db);
});

afterEach(async () => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  await client.close();
});

async function entrar(): Promise<string> {
  const resposta = await auth.handler(
    new Request("http://localhost:3000/api/auth/sign-in/email", {
      method: "POST",
      headers: { "content-type": "application/json", origin: "http://localhost:3000" },
      body: JSON.stringify({ email: "a@test.local", password: "senha-de-teste" }),
    }),
  );
  expect(resposta.status).toBe(200);
  return resposta.headers
    .getSetCookie()
    .map((c: string) => c.split(";")[0])
    .join("; ");
}

/** A mesma chamada que o site faz ao abrir e ao trocar de endereço. */
async function renovar(cookie: string) {
  const resposta = await auth.handler(
    new Request("http://localhost:3000/api/auth/get-session", { headers: { cookie } }),
  );
  const corpo: unknown = await resposta.json();
  return { valida: corpo !== null, cookies: resposta.headers.getSetCookie() };
}

async function prazo(): Promise<number | undefined> {
  const [linha] = await db.select().from(schema.session);
  return linha?.expiresAt.getTime();
}

describe("sessão de 30 dias (050 CA9)", () => {
  it("sem uso, vale no dia 30 e expira no dia 31", async () => {
    const cookie = await entrar();
    expect(await prazo()).toBe(INICIO + 30 * DIA);
    const ler = () =>
      auth.api.getSession({ headers: new Headers({ cookie }), query: { disableRefresh: true } });
    vi.setSystemTime(INICIO + 29 * DIA);
    expect(await ler()).not.toBeNull();
    expect(await prazo()).toBe(INICIO + 30 * DIA);
    vi.setSystemTime(INICIO + 30 * DIA + 1000);
    expect(await ler()).toBeNull();
  });

  it("uso no dia 10 leva o prazo ao dia 40, no banco e no cookie", async () => {
    const cookie = await entrar();
    vi.setSystemTime(INICIO + 10 * DIA);
    const uso = await renovar(cookie);
    expect(uso.valida).toBe(true);
    expect(await prazo()).toBe(INICIO + 40 * DIA);
    expect(uso.cookies.join()).toContain(`Max-Age=${30 * 24 * 60 * 60}`);
  });

  it("23h59 não renova; 24h renova", async () => {
    const cookie = await entrar();
    vi.setSystemTime(INICIO + 24 * HORA - 60_000);
    expect((await renovar(cookie)).cookies).toEqual([]);
    expect(await prazo()).toBe(INICIO + 30 * DIA);
    vi.setSystemTime(INICIO + 24 * HORA);
    expect((await renovar(cookie)).cookies).not.toEqual([]);
    expect(await prazo()).toBe(INICIO + 31 * DIA);
    vi.setSystemTime(INICIO + 48 * HORA - 60_000);
    expect((await renovar(cookie)).cookies).toEqual([]);
    expect(await prazo()).toBe(INICIO + 31 * DIA);
  });

  it("T5a: duas chamadas seguidas fazem no máximo uma gravação", async () => {
    const cookie = await entrar();
    const gravar = vi.spyOn(db, "update");
    await renovar(cookie);
    await renovar(cookie);
    expect(gravar).not.toHaveBeenCalled();
    vi.setSystemTime(INICIO + 24 * HORA);
    const primeira = await renovar(cookie);
    const segunda = await renovar(cookie);
    expect(gravar).toHaveBeenCalledTimes(1);
    expect(primeira.cookies).not.toEqual([]);
    expect(segunda.cookies).toEqual([]);
  });
});
