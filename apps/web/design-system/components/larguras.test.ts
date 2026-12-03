/**
 * A trava dos DOIS padrões de largura e das abas da web (ver `larguras.ts` e `docs/arquitetura.md`):
 *
 *   node --test apps/web/design-system/components/larguras.test.ts
 *
 * Existe porque a largura era escolhida tela a tela (dez números diferentes) e as abas eram de três jeitos: a cada rota nova alguém tinha de pedir o padrão de novo.
 * Agora uma tela é de CONTEÚDO (a casca limita, a página não faz nada) ou de FORMULÁRIO (`ColunaDeFormulario`), e aba de página é `FaixaDeAbas`. Este teste lê o código-fonte
 * e falha quando alguém volta a pôr um número solto ou uma aba solta.
 */
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const raiz = fileURLToPath(new URL("../../", import.meta.url));

function arquivos(dir: string, saida: string[] = []): string[] {
  for (const nome of readdirSync(dir)) {
    if (nome === "node_modules" || nome === ".next") continue;
    const caminho = join(dir, nome);
    if (statSync(caminho).isDirectory()) arquivos(caminho, saida);
    else if (/\.(ts|tsx)$/.test(nome) && !/\.test\.ts$/.test(nome)) saida.push(caminho);
  }
  return saida;
}

const fontes = ["app", "features", "design-system", "lib"].flatMap((d) => arquivos(join(raiz, d))).map((caminho) => ({ caminho: relative(raiz, caminho), texto: readFileSync(caminho, "utf8") }));

test("não existe coluna com largura numérica: só os dois padrões", () => {
  const antiga = "Coluna" + "Central";
  const achados = fontes.filter((f) => f.texto.includes(antiga)).map((f) => f.caminho);
  assert.deepEqual(achados, [], "use ColunaDeFormulario (formulário) ou nada (conteúdo: a casca já limita)");
});

test("a casca não aceita largura por tela e usa a de conteúdo", () => {
  const casca = fontes.find((f) => f.caminho === "design-system/layout/casca-do-painel.tsx")!;
  assert.ok(!casca.texto.includes("larguraMaxima"), "a largura é uma só (LARGURA_DO_CONTEUDO)");
  assert.ok(casca.texto.includes("LARGURA_DO_CONTEUDO"));
});

test("aba de página é a FaixaDeAbas: nenhum Tabs do MUI solto", () => {
  const permitidos = new Set(["design-system/components/faixa-de-abas.tsx"]);
  const achados = fontes.filter((f) => f.texto.includes('@mui/material/Tabs') && !permitidos.has(f.caminho)).map((f) => f.caminho);
  assert.deepEqual(achados, []);
});

test("nenhuma largura máxima larga solta em tela (600 a 1400 px)", () => {
  // Larguras de ELEMENTO (um bloco de botões, a pilha da Início no tablet) são permitidas; cada exceção está aqui, com o motivo.
  const permitidos = new Set<string>([]);
  const largo = /maxWidth:\s*(?:\{[^}]*?\b(?:[6-9]\d\d|1[0-4]\d\d)\b[^}]*\}|(?:rem\()?\b(?:[6-9]\d\d|1[0-4]\d\d)\b)/;
  const achados = fontes.filter((f) => largo.test(f.texto) && !permitidos.has(f.caminho)).map((f) => f.caminho);
  assert.deepEqual(achados, [], "a largura da tela vem da casca (conteúdo) ou de ColunaDeFormulario (formulário)");
});
