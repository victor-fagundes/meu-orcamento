import { execFileSync } from "node:child_process";
import { expect, it } from "vitest";

it("052 CA14: o repositório não tem arquivo PDF", () => {
  const arquivos = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], {
    encoding: "utf8",
  });
  expect(arquivos.split("\n").filter((nome) => /\.pdf"?$/i.test(nome))).toEqual([]);
});
