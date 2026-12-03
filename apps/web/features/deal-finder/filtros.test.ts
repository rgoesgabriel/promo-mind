import assert from "node:assert/strict";
import { describe, it } from "node:test";

type Modulo = typeof import("./filtros");

// Importado por URL (e não por `import ... from "./filtros.ts"`) para o `tsc` não exigir `allowImportingTsExtensions`; o `node --test` roda o .ts como está.
const { CATEGORIA_SO_CODIGOS, contarFiltrosAtivos, FILTROS_PADRAO, PRECO_MAXIMO } = (await import(new URL("./filtros.ts", import.meta.url).href)) as Modulo;

describe("contarFiltrosAtivos", () => {
  it("o padrão não tem filtro ligado", () => {
    assert.equal(contarFiltrosAtivos(FILTROS_PADRAO), 0);
  });

  it("a ordenação não conta: ela reordena, não filtra", () => {
    assert.equal(contarFiltrosAtivos({ ...FILTROS_PADRAO, ordenacao: "menorPreco" }), 0);
  });

  it("uma busca só de espaços não conta", () => {
    assert.equal(contarFiltrosAtivos({ ...FILTROS_PADRAO, busca: "   " }), 0);
  });

  it("conta cada filtro ligado uma vez", () => {
    assert.equal(contarFiltrosAtivos({ ...FILTROS_PADRAO, busca: "café" }), 1);
    assert.equal(contarFiltrosAtivos({ ...FILTROS_PADRAO, categoria: CATEGORIA_SO_CODIGOS }), 1);
    assert.equal(contarFiltrosAtivos({ ...FILTROS_PADRAO, precoMaximo: PRECO_MAXIMO - 1 }), 1);
    assert.equal(contarFiltrosAtivos({ ...FILTROS_PADRAO, descontoMinimo: 10 }), 1);
    assert.equal(
      contarFiltrosAtivos({ busca: "café", categoria: CATEGORIA_SO_CODIGOS, precoMaximo: 50, ordenacao: "maiorDesconto", descontoMinimo: 30 }),
      4,
    );
  });
});
