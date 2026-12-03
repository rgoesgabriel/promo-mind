/**
 * O arquivo de um campo de arquivo (`arquivo.ts`):
 *
 *   node --test apps/backoffice/design-system/components/arquivo.test.ts
 */
import assert from "node:assert/strict";
import test from "node:test";

type Modulo = typeof import("./arquivo");
const m = (await import(new URL("./arquivo.ts", import.meta.url).href)) as Modulo;

const pdf = { type: "application/pdf", size: 1000, name: "regulamento.pdf" };

test("um PDF de tamanho normal serve", () => {
  assert.equal(m.problemaDoDocumento(pdf), null);
  assert.equal(m.problemaDoDocumento({ ...pdf, size: m.TAMANHO_MAXIMO_DE_DOCUMENTO }), null);
});

test("vazio, grande demais e outro tipo viram o problema certo, e o vazio vem antes", () => {
  assert.equal(m.problemaDoDocumento({ ...pdf, size: 0 }), "vazio");
  assert.equal(m.problemaDoDocumento({ ...pdf, size: m.TAMANHO_MAXIMO_DE_DOCUMENTO + 1 }), "grande");
  assert.equal(m.problemaDoDocumento({ type: "image/png", size: 10, name: "a.png" }), "tipo");
  assert.equal(m.problemaDoDocumento({ type: "text/html", size: 10, name: "a.html" }), "tipo");
  assert.equal(m.problemaDoDocumento({ type: "image/svg+xml", size: 10, name: "a.svg" }), "tipo");
  assert.equal(m.problemaDoDocumento({ type: "application/octet-stream", size: 10, name: "a.pdf" }), "tipo");
  assert.equal(m.problemaDoDocumento({ type: "", size: 0, name: "a.pdf" }), "vazio");
});

test("o sistema que não diz o tipo do PDF não faz o arquivo ser recusado: vale a extensão", () => {
  assert.equal(m.problemaDoDocumento({ type: "", size: 10, name: "Regulamento.PDF" }), null);
  assert.equal(m.problemaDoDocumento({ type: "", size: 10, name: "regulamento.docx" }), "tipo");
  assert.equal(m.problemaDoDocumento({ type: "", size: 10, name: "regulamento" }), "tipo");
});

test("os tipos, as extensões e o teto podem mudar para outro campo", () => {
  const planilha = { tipos: ["text/csv"], extensoes: [".csv"], tamanhoMaximo: 100 };
  assert.equal(m.problemaDoDocumento({ type: "text/csv", size: 50, name: "a.csv" }, planilha), null);
  assert.equal(m.problemaDoDocumento({ type: "text/csv", size: 101, name: "a.csv" }, planilha), "grande");
  assert.equal(m.problemaDoDocumento(pdf, planilha), "tipo");
});

test("o tamanho se escreve como se lê", () => {
  assert.equal(m.formatarTamanho(0), "0 B");
  assert.equal(m.formatarTamanho(512), "512 B");
  assert.equal(m.formatarTamanho(1024), "1 KB");
  assert.equal(m.formatarTamanho(842 * 1024), "842 KB");
  assert.equal(m.formatarTamanho(1.2 * 1024 * 1024), "1,2 MB");
  assert.equal(m.formatarTamanho(2 * 1024 * 1024), "2 MB");
  assert.equal(m.formatarTamanho(10 * 1024 * 1024), "10 MB");
  assert.equal(m.formatarTamanho(1.2 * 1024 * 1024, "."), "1.2 MB");
  assert.equal(m.formatarTamanho(-1), "");
  assert.equal(m.formatarTamanho(Number.NaN), "");
});
