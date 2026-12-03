/**
 *   node --test apps/backoffice/features/auth/cache-por-pessoa.test.ts
 */
import assert from "node:assert/strict";
import test from "node:test";

type Modulo = typeof import("./cache-por-pessoa");
const m = (await import(new URL("./cache-por-pessoa.ts", import.meta.url).href)) as Modulo;

/** Um access token de mentira: só o corpo importa (o módulo não valida a assinatura). */
function token(corpo: object): string {
  const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
  return `${b64({ alg: "HS256", typ: "JWT" })}.${b64(corpo)}.assinatura`;
}

test("o id da pessoa sai do sub do token", () => {
  assert.equal(m.idDaPessoa(token({ sub: "a9c6282b-aa38-40a1-808f-7e2dd042b57a", exp: 1 })), "a9c6282b-aa38-40a1-808f-7e2dd042b57a");
});

test("sem sub, sem token ou com token ilegível, não há pessoa", () => {
  assert.equal(m.idDaPessoa(token({ exp: 1 })), null);
  assert.equal(m.idDaPessoa(token({ sub: 7 })), null);
  assert.equal(m.idDaPessoa(token({ sub: "" })), null);
  assert.equal(m.idDaPessoa(null), null);
  assert.equal(m.idDaPessoa(undefined), null);
  assert.equal(m.idDaPessoa(""), null);
  assert.equal(m.idDaPessoa("isto-nao-e-jwt"), null);
  assert.equal(m.idDaPessoa("a.%%%.c"), null);
});

test("sair com o cache de alguém limpa tudo, e a próxima entrada começa do zero", () => {
  const dentro = m.acaoDoCache(null, "autenticado", token({ sub: "oficial" }));
  assert.deepEqual(dentro, { acao: null, vista: "oficial" });

  const saiu = m.acaoDoCache(dentro.vista, "anonimo", null);
  assert.deepEqual(saiu, { acao: "limpar", vista: null });

  // Entrou outra pessoa: o cache já foi limpo, não há o que refazer.
  const entrou = m.acaoDoCache(saiu.vista, "autenticado", token({ sub: "novo" }));
  assert.deepEqual(entrou, { acao: null, vista: "novo" });
});

test("anônimo sem ninguém conhecido (abriu direto no login) não limpa nada", () => {
  assert.deepEqual(m.acaoDoCache(null, "anonimo", null), { acao: null, vista: null });
});

test("renovar o token da MESMA pessoa não mexe no cache", () => {
  const r = m.acaoDoCache("oficial", "autenticado", token({ sub: "oficial", exp: 999 }));
  assert.deepEqual(r, { acao: null, vista: "oficial" });
});

test("outra aba trocou de conta: o token renovado é de outra pessoa e o cache é refeito", () => {
  const r = m.acaoDoCache("oficial", "autenticado", token({ sub: "novo" }));
  assert.deepEqual(r, { acao: "refazer", vista: "novo" });
});

test("carregando e servidor indisponível não dizem quem é a pessoa e não apagam o que ela vê", () => {
  assert.deepEqual(m.acaoDoCache("oficial", "carregando", null), { acao: null, vista: "oficial" });
  assert.deepEqual(m.acaoDoCache("oficial", "indisponivel", null), { acao: null, vista: "oficial" });
  assert.deepEqual(m.acaoDoCache(null, "carregando", null), { acao: null, vista: null });
});

test("autenticado com token sem sub não decide nada (guarda o que já sabia)", () => {
  assert.deepEqual(m.acaoDoCache("oficial", "autenticado", "lixo"), { acao: null, vista: "oficial" });
});
