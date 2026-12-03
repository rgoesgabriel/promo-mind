import createClient, { type Client, type Middleware } from "openapi-fetch";
import type { paths } from "./generated/schema";

// Client type-safe gerado a partir do OpenAPI do backend .NET.
// Os tipos vêm de src/generated/schema.d.ts (rode `pnpm openapi` na raiz para atualizar
// após mudar o contrato). Ver docs/arquitetura.md.

export type ApiClient = Client<paths>;

export interface ApiClientConfig {
  baseUrl: string;
  /** Retorna o access token atual (JWT), ou null se não autenticado. */
  getToken?: () => string | null | Promise<string | null>;
  /**
   * Chamado quando uma requisição autenticada volta 401. Deve renovar a sessão
   * (via refresh token) e devolver um NOVO access token, ou null para desistir
   * (ex.: refresh também inválido → o app deve deslogar). A requisição original
   * é reenviada uma única vez com o novo token.
   */
  onRefresh?: () => Promise<string | null>;
}

/**
 * Por que a chamada falhou quando o motivo NÃO é uma resposta do servidor.
 *
 * <p>`network`: não houve resposta (sem sinal, DNS, servidor fora do ar). O `status` é 0. O app
 * troca a `message` pelo texto traduzido; ela fica em português aqui só para quem não traduz.</p>
 */
export type ApiErrorCode = "network";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: ApiErrorCode,
    /**
     * O corpo de erro da API inteiro (ProblemDetails), para quem precisa de mais que a frase:
     * o 409 do checkout traz o `amount` novo do pedido.
     */
    public extra?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Sem rede o `fetch` do React Native rejeita com `TypeError: Network request failed`. */
function semConexao(): ApiError {
  return new ApiError(
    0,
    "Sem conexão. Verifique a internet e tente de novo.",
    "network",
  );
}

/**
 * `fetch` que devolve falha de REDE como `ApiError` (código `network`), e não como o
 * `TypeError` em inglês do runtime: quem chama (um `Alert`, um toast) lia "Network request
 * failed" cru. O cancelamento (`AbortError`, do React Query ao sair da tela) passa intacto.
 */
async function enviar(request: Request): Promise<Response> {
  try {
    return await fetch(request);
  } catch (e) {
    if (e instanceof TypeError) throw semConexao();
    throw e;
  }
}

export function createApiClient(config: ApiClientConfig): ApiClient {
  // fetch com renovação transparente: num 401, chama onRefresh e reenvia UMA vez
  // com o novo token. Clonamos a requisição antes do primeiro envio (o body vira
  // stream consumida ao enviar), então o retry precisa do clone intacto.
  const fetchWithRefresh = async (request: Request): Promise<Response> => {
    // Clona antes do 1º envio p/ poder reenviar após refresh. `clone()` pode
    // falhar em alguns runtimes (ex.: body multipart no RN) — nesse caso seguimos
    // sem retry em vez de quebrar a requisição.
    let retryClone: Request | null = null;
    if (config.onRefresh) {
      try {
        retryClone = request.clone();
      } catch {
        retryClone = null;
      }
    }
    const response = await enviar(request);
    if (response.status !== 401 || !config.onRefresh || !retryClone) {
      return response;
    }
    const newToken = await config.onRefresh();
    if (!newToken) return response;
    const headers = new Headers(retryClone.headers);
    headers.set("Authorization", `Bearer ${newToken}`);
    return enviar(new Request(retryClone, { headers }));
  };

  const client = createClient<paths>({ baseUrl: config.baseUrl, fetch: fetchWithRefresh });

  if (config.getToken) {
    const authMiddleware: Middleware = {
      async onRequest({ request }) {
        const token = await config.getToken!();
        if (token) {
          request.headers.set("Authorization", `Bearer ${token}`);
        }
        return request;
      },
    };
    client.use(authMiddleware);
  }

  return client;
}

export type { paths } from "./generated/schema";
export * from "./auth";
export * from "./users";
export { problemTitle } from "./problem";
