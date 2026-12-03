import assert from "node:assert/strict";
import { describe, it } from "node:test";

type Modulo = typeof import("./portao");

// Importado por URL (e não por `import ... from "./portao.ts"`) para o `tsc` não exigir `allowImportingTsExtensions`; o `node --test` roda o .ts como está.
const { decidirPortao, destinoSeguro, ehCaminhoDeLogin, PAGINA_INICIAL, partirDestino } = (await import(new URL("./portao.ts", import.meta.url).href)) as Modulo;

describe("destinoSeguro", () => {
  it("aceita uma tela nossa, com a consulta", () => {
    assert.equal(destinoSeguro("/links"), "/links");
    assert.equal(destinoSeguro("/deal-finder?q=cafe&max=50"), "/deal-finder?q=cafe&max=50");
  });

  it("cai na página inicial sem destino", () => {
    assert.equal(destinoSeguro(undefined), PAGINA_INICIAL);
    assert.equal(destinoSeguro(null), PAGINA_INICIAL);
    assert.equal(destinoSeguro(""), PAGINA_INICIAL);
  });

  it("recusa tudo o que sairia do nosso site", () => {
    for (const mau of [
      "https://outro.site",
      "//outro.site",
      "/\\outro.site",
      "javascript:alert(1)",
      "/\t/outro.site",
      "/\r\n/outro.site",
      "outro",
    ]) {
      assert.equal(destinoSeguro(mau), PAGINA_INICIAL, mau);
    }
  });

  it("recusa o login (laço sem fim) e as rotas da API", () => {
    assert.equal(destinoSeguro("/"), PAGINA_INICIAL);
    assert.equal(destinoSeguro("/?de=/links"), PAGINA_INICIAL);
    assert.equal(destinoSeguro("/api/session/logout"), PAGINA_INICIAL);
    assert.equal(destinoSeguro("/api"), PAGINA_INICIAL);
  });

  it("recusa um destino longo demais", () => {
    assert.equal(destinoSeguro("/" + "a".repeat(700)), PAGINA_INICIAL);
  });
});

describe("decidirPortao", () => {
  it("a rota base é o login", () => {
    assert.equal(ehCaminhoDeLogin("/"), true);
    assert.equal(ehCaminhoDeLogin("/links"), false);
  });

  it("sem sessão, fora do login: vai ao login guardando de onde veio", () => {
    assert.deepEqual(decidirPortao({ temSessao: false, caminho: "/links", consulta: "?a=1" }), {
      acao: "ir",
      caminho: "/",
      consulta: "?de=%2Flinks%3Fa%3D1",
    });
  });

  it("sem sessão, no login: segue", () => {
    assert.deepEqual(decidirPortao({ temSessao: false, caminho: "/", consulta: "" }), { acao: "seguir" });
  });

  it("com sessão, no login: vai à página inicial", () => {
    assert.deepEqual(decidirPortao({ temSessao: true, caminho: "/", consulta: "" }), {
      acao: "ir",
      caminho: PAGINA_INICIAL,
      consulta: "",
    });
  });

  it("com sessão, no login com `de` seguro: volta para onde ia", () => {
    assert.deepEqual(decidirPortao({ temSessao: true, caminho: "/", consulta: "?de=%2Flinks%3Fpagina%3D2" }), {
      acao: "ir",
      caminho: "/links",
      consulta: "?pagina=2",
    });
  });

  it("com sessão, no login com `de` malicioso: página inicial", () => {
    assert.deepEqual(decidirPortao({ temSessao: true, caminho: "/", consulta: "?de=https%3A%2F%2Foutro.site" }), {
      acao: "ir",
      caminho: PAGINA_INICIAL,
      consulta: "",
    });
  });

  it("com sessão, numa tela: segue", () => {
    assert.deepEqual(decidirPortao({ temSessao: true, caminho: "/links", consulta: "" }), { acao: "seguir" });
  });
});

describe("partirDestino", () => {
  it("separa o caminho da consulta", () => {
    assert.deepEqual(partirDestino("/links?a=1"), { caminho: "/links", consulta: "?a=1" });
    assert.deepEqual(partirDestino("/links"), { caminho: "/links", consulta: "" });
  });
});
