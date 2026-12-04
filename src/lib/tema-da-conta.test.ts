import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ cabecalhos: new Headers(), lerSessao: vi.fn() }));
vi.mock("next/headers", () => ({ headers: async () => mocks.cabecalhos }));
vi.mock("@/lib/session", () => ({ lerSessao: mocks.lerSessao }));

import { lerTemaDaConta } from "./tema-da-conta";

beforeEach(() => {
  mocks.cabecalhos = new Headers();
  mocks.lerSessao.mockReset();
});

describe("lerTemaDaConta (068)", () => {
  it("fora da área logada não consulta a sessão", async () => {
    expect(await lerTemaDaConta()).toBeNull();
    expect(mocks.lerSessao).not.toHaveBeenCalled();
  });

  it("na área logada devolve o tema da conta (R4)", async () => {
    mocks.cabecalhos = new Headers({ "x-mo-area-logada": "1" });
    mocks.lerSessao.mockResolvedValue({ user: { tema: "dark" } });
    expect(await lerTemaDaConta()).toBe("dark");
  });

  it("sem sessão ou valor estranho, null", async () => {
    mocks.cabecalhos = new Headers({ "x-mo-area-logada": "1" });
    mocks.lerSessao.mockResolvedValue(null);
    expect(await lerTemaDaConta()).toBeNull();
    mocks.lerSessao.mockResolvedValue({ user: { tema: "roxo" } });
    expect(await lerTemaDaConta()).toBeNull();
  });
});
