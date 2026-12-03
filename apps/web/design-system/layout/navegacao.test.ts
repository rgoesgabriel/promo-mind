import assert from "node:assert/strict";
import { describe, it } from "node:test";

type Modulo = typeof import("./item-ativo");

// Importado por URL (e não por `import ... from "./item-ativo.ts"`) para o `tsc` não exigir `allowImportingTsExtensions`; o `node --test` roda o .ts como está.
const { itemAtivo } = (await import(new URL("./item-ativo.ts", import.meta.url).href)) as Modulo;

describe("itemAtivo", () => {
  it("acende no endereço do item e debaixo dele", () => {
    assert.equal(itemAtivo("/links", "/links"), true);
    assert.equal(itemAtivo("/links/novo", "/links"), true);
  });

  it("não acende para um endereço que só começa igual", () => {
    assert.equal(itemAtivo("/links-antigos", "/links"), false);
    assert.equal(itemAtivo("/deal-finder", "/links"), false);
  });
});
