/**
 * O portão da web em funções PURAS (por isso têm teste): para onde a pessoa volta depois de entrar e o que o `proxy.ts`
 * decide a cada navegação.
 *
 * <p>Sem nenhum import, de propósito: o `node --test` roda este arquivo como está, e o que mais pesa na entrada (um
 * redirecionamento aberto, um laço de login) não pode ficar sem prova.</p>
 *
 * <p><b>A porta é a rota base.</b> O login mora em `/`: quem chega sem sessão vê o login, e quem chega COM sessão é mandado para
 * onde ia (o `de`) ou, sem isso, para {@link PAGINA_INICIAL}.</p>
 */

/** Uma origem de mentira, só para o parser de URL dizer se o destino sairia do nosso site. */
const ORIGEM_DE_MENTIRA = "http://destino.invalido";

/** Um destino maior que isto não é uma tela nossa. */
const LIMITE_DO_DESTINO = 600;

/** A tela de entrada: a rota base. */
export const CAMINHO_DE_LOGIN = "/";

/** Para onde vai quem entrou sem ter dito para onde ia. */
export const PAGINA_INICIAL = "/deal-finder";

/** O endereço é o da entrada? */
export function ehCaminhoDeLogin(caminho: string): boolean {
  return caminho === CAMINHO_DE_LOGIN;
}

/**
 * Para onde voltar depois de entrar (o `de` do endereço do login): SEMPRE um endereço desta web, com a consulta, e
 * {@link PAGINA_INICIAL} para tudo o mais.
 *
 * <p>O destino vem do endereço, e o endereço é de quem o escreveu: um link de e-mail ou de WhatsApp pode trazer qualquer
 * coisa em `de`. Um destino que sai do nosso site seria um redirecionamento aberto (a pessoa entra aqui, de verdade, e cai
 * num site que se parece com o nosso). As recusas, uma a uma:</p>
 *
 * <ul>
 *   <li>não começa com UMA barra: `https://...`, `javascript:...` e `//outro.site` (o navegador lê como outro host);</li>
 *   <li>`/\outro.site`, e qualquer barra invertida: o navegador a lê como `/`;</li>
 *   <li>caractere de controle: tabulação e quebra de linha são descartados pelo navegador, e `/<tab>/outro.site` vira `//outro.site`;</li>
 *   <li>o próprio login: quem já entrou é mandado ao `de`, e um `de` que aponta para o login seria um laço sem fim;</li>
 *   <li>`/api/`: as rotas da sessão não são telas;</li>
 *   <li>mais de {@link LIMITE_DO_DESTINO} letras.</li>
 * </ul>
 */
export function destinoSeguro(bruto: string | null | undefined, padrao: string = PAGINA_INICIAL): string {
  if (!bruto || bruto.length > LIMITE_DO_DESTINO) return padrao;
  if (bruto[0] !== "/" || bruto[1] === "/" || bruto[1] === "\\") return padrao;
  if (/[\\\u0000-\u001f\u007f]/.test(bruto)) return padrao;

  let url: URL;
  try {
    url = new URL(bruto, ORIGEM_DE_MENTIRA);
  } catch {
    return padrao;
  }
  if (url.origin !== ORIGEM_DE_MENTIRA) return padrao;
  if (ehCaminhoDeLogin(url.pathname) || url.pathname === "/api" || url.pathname.startsWith("/api/")) return padrao;
  return bruto;
}

/** O endereço partido em caminho e consulta (a consulta com o `?` na frente, ou vazia). O `#` fica de fora: o servidor nunca o vê. */
export function partirDestino(destino: string): { caminho: string; consulta: string } {
  const url = new URL(destino, ORIGEM_DE_MENTIRA);
  return { caminho: url.pathname, consulta: url.search };
}

export type DecisaoDoPortao =
  | { acao: "seguir" }
  | { acao: "ir"; caminho: string; consulta: string };

/**
 * O que o `proxy.ts` faz com uma navegação.
 *
 * <p>1) Sem sessão, fora do login: vai ao login guardando de onde a pessoa veio, COM a consulta.
 * 2) Com sessão, no login: vai ao `de` (se for um destino seguro) e, sem ele, à página inicial.
 * 3) Nos demais casos, segue.</p>
 *
 * @param consulta a consulta do endereço, com o `?` na frente (ou vazia), como o `nextUrl.search` a entrega.
 */
export function decidirPortao(entrada: { temSessao: boolean; caminho: string; consulta: string }): DecisaoDoPortao {
  const { temSessao, caminho, consulta } = entrada;
  const ehLogin = ehCaminhoDeLogin(caminho);

  if (!temSessao && !ehLogin) {
    return { acao: "ir", caminho: CAMINHO_DE_LOGIN, consulta: `?de=${encodeURIComponent(caminho + consulta)}` };
  }

  if (temSessao && ehLogin) {
    const alvo = partirDestino(destinoSeguro(new URLSearchParams(consulta).get("de")));
    return { acao: "ir", caminho: alvo.caminho, consulta: alvo.consulta };
  }

  return { acao: "seguir" };
}
