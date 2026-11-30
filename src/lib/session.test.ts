import { beforeEach, describe, expect, it, vi } from "vitest";

const falso = vi.hoisted(() => ({
  headers: vi.fn(),
  getSession: vi.fn(),
  redirect: vi.fn(() => {
    throw new Error("redirect");
  }),
}));

vi.mock("next/headers", () => ({ headers: falso.headers }));
vi.mock("next/navigation", () => ({ redirect: falso.redirect }));
vi.mock("@/lib/auth", () => ({ getAuth: async () => ({ api: { getSession: falso.getSession } }) }));

import { lerSessao } from "./session";

beforeEach(() => {
  falso.getSession.mockReset().mockResolvedValue(null);
});

describe("quem renova a sessão (050 R4)", () => {
  it("página só lê: não renova o banco sem poder gravar o cookie", async () => {
    falso.headers.mockResolvedValue(new Headers());
    await lerSessao();
    expect(falso.getSession).toHaveBeenCalledWith(
      expect.objectContaining({ query: { disableRefresh: true } }),
    );
  });

  it("ação do site pode renovar, porque grava o cookie", async () => {
    falso.headers.mockResolvedValue(new Headers({ "next-action": "abc" }));
    await lerSessao();
    expect(falso.getSession).toHaveBeenCalledWith(
      expect.objectContaining({ query: { disableRefresh: false } }),
    );
  });
});
