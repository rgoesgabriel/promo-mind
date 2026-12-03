/**
 * Os títulos que o ASP.NET escreve SOZINHO num ProblemDetails: a frase do status, em inglês
 * ("Not Found", "Forbidden") ou o texto padrão do erro 500. Nenhum deles foi escrito para a
 * pessoa, e nenhum diz o que fazer.
 */
const TITULOS_PADRAO = new Set([
  "bad request",
  "unauthorized",
  "forbidden",
  "not found",
  "method not allowed",
  "not acceptable",
  "request timeout",
  "conflict",
  "gone",
  "payload too large",
  "unsupported media type",
  "unprocessable entity",
  "too many requests",
  "internal server error",
  "bad gateway",
  "service unavailable",
  "gateway timeout",
  "an error occurred while processing your request.",
  "one or more validation errors occurred.",
]);

/**
 * A frase que o SERVIDOR escreveu para a pessoa, quando ele escreveu uma; senão, vazio.
 *
 * <p>Vazio é o sinal de "caia no texto em português da própria chamada". Antes, o título cru
 * chegava ao `Alert`: um 404 virava "Not Found", um 500 virava "An error occurred while
 * processing your request." e o jogador lia inglês técnico no meio de uma inscrição. As frases
 * que a API escreve de propósito ("Você já está inscrito nesta categoria", "A categoria já foi
 * sorteada") passam intactas: são elas que dizem o que aconteceu e o que fazer.</p>
 *
 * <p>Erro de validação (`errors`) devolve a primeira mensagem do primeiro campo.</p>
 */
export function problemTitle(error: unknown): string {
  if (!error || typeof error !== "object") return "";
  const p = error as { title?: unknown; errors?: Record<string, string[]> };
  if (p.errors) {
    const primeiro = Object.values(p.errors).flat().find(Boolean);
    if (primeiro) return primeiro;
  }
  const titulo = typeof p.title === "string" ? p.title.trim() : "";
  if (!titulo || TITULOS_PADRAO.has(titulo.toLowerCase())) return "";
  return titulo;
}
