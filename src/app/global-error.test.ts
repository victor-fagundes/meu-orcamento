import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("./fonte", () => ({ manrope: { variable: "fonte-manrope" } }));
vi.mock("@meu-orcamento/design-system/tokens.css", () => ({}));
vi.mock("@meu-orcamento/design-system/web.css", () => ({}));
vi.mock("./globals.css", () => ({}));

const { default: GlobalError } = await import("./global-error");

/** 065 · CA8: falha que derruba o site inteiro mostra página própria, em português, sem dados da conta. */
describe("global-error", () => {
  const html = renderToStaticMarkup(
    createElement(GlobalError, { error: Object.assign(new Error("falha"), { digest: "x" }), reset: () => undefined }),
  );

  it("traz html em português, com título e região principal", () => {
    expect(html).toContain('<html lang="pt-BR"');
    expect(html).toMatch(/<main[^>]*id="conteudo"/);
    expect(html).toMatch(/<h1[^>]*>Não foi possível carregar\.<\/h1>/);
  });

  it("oferece Tentar de novo e não mostra a mensagem técnica", () => {
    expect(html).toContain("Verifique sua conexão e tente de novo.");
    expect(html).toContain("Tentar de novo");
    expect(html).not.toContain("falha");
  });

  it("aplica o tema escolhido no site antes de desenhar", () => {
    expect(html).toContain("mo-tema");
  });
});
