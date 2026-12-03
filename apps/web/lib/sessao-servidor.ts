import { cookies, headers } from "next/headers";
import { createApiClient, createAuthApi, type AuthApi } from "@promomind/api-client";

import { apiBaseUrlDoServidor } from "./api-base";

/**
 * A sessão da web, do lado do servidor.
 *
 * <p><b>Onde cada metade da sessão mora, e por quê.</b> O <i>refresh token</i> é a sessão
 * inteira: quem o tem, entra. Ele nunca chega ao JavaScript da página, vive num cookie
 * `httpOnly` que só estes Route Handlers leem. O <i>access token</i> é de minutos e fica na
 * memória da aba (ver `features/auth/sessao-store`), nunca no `localStorage`: num XSS, o que
 * vaza expira sozinho em vez de virar acesso permanente.</p>
 *
 * <p>Ver docs/16-web-gestao-da-arena.md, seção 2.3.</p>
 */
export const COOKIE_DE_SESSAO = "promomind_refresh";

/** Trinta dias: o mesmo horizonte do app, onde a sessão também não expira por inatividade. */
const DURACAO_EM_SEGUNDOS = 30 * 24 * 60 * 60;

/**
 * O cookie vale para o site INTEIRO, e não só para `/api/session`.
 *
 * <p>Tem que valer: é o `proxy.ts` quem manda para `/login` quem não tem sessão, e ele roda
 * antes da página, numa navegação comum. Um cookie restrito ao caminho da API não seria
 * enviado nessa navegação, e o portão não teria o que ler.</p>
 *
 * <p>O preço disso é que ele acompanha qualquer requisição ao nosso domínio, inclusive uma
 * disparada de fora por um formulário. Por isso todo handler de sessão confere a ORIGEM
 * antes de agir (ver `mesmaOrigem`): sem essa checagem, um site qualquer poderia forçar a
 * rotação da sua sessão.</p>
 */
export async function gravarSessao(refreshToken: string): Promise<void> {
  const jar = await cookies();
  jar.set(COOKIE_DE_SESSAO, refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DURACAO_EM_SEGUNDOS,
  });
}

export async function lerRefreshToken(): Promise<string | null> {
  const jar = await cookies();
  return jar.get(COOKIE_DE_SESSAO)?.value ?? null;
}

export async function apagarSessao(): Promise<void> {
  const jar = await cookies();
  jar.delete(COOKIE_DE_SESSAO);
}

/**
 * A requisição veio da nossa própria página?
 *
 * <p>É a defesa contra CSRF destes handlers. `Sec-Fetch-Site` resolve nos navegadores
 * atuais; o `Origin` fica como segunda leitura para quem não manda o primeiro. Uma
 * requisição sem nenhum dos dois é recusada: o `fetch` da nossa página sempre manda pelo
 * menos um.</p>
 */
export async function mesmaOrigem(): Promise<boolean> {
  const h = await headers();
  const site = h.get("sec-fetch-site");
  if (site) return site === "same-origin";

  const origem = h.get("origin");
  const host = h.get("host");
  if (!origem || !host) return false;
  try {
    return new URL(origem).host === host;
  } catch {
    return false;
  }
}

/** Client da API para uso NO SERVIDOR: sem token, porque os endpoints de auth são anônimos. */
export function authApiDoServidor(): AuthApi {
  return createAuthApi(createApiClient({ baseUrl: apiBaseUrlDoServidor }));
}
