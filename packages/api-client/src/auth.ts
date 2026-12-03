import { ApiError, type ApiClient } from "./index";
import { problemTitle } from "./problem";

// Contrato de autenticação: usuário + senha. Sem código por e-mail ou SMS, sem login social.
// Os tipos vêm do OpenAPI do backend (`generated/schema.d.ts`); esta camada os mapeia para
// tipos de domínio limpos.

export interface LoginBody {
  username: string;
  password: string;
}

export interface Session {
  accessToken: string;
  refreshToken: string;
  /** Segundos de validade do access token. */
  expiresInSeconds: number;
}

export interface RefreshBody {
  refreshToken: string;
}

export interface AuthApi {
  /** Troca usuário e senha pela sessão. Recusa com `ApiError` (401 credencial, 429 bloqueio por tentativas). */
  login(body: LoginBody): Promise<Session>;
  /** Renova o access token a partir de um refresh token válido. */
  refresh(body: RefreshBody): Promise<Session>;
  /** Revoga o refresh token (logout). */
  logout(body: RefreshBody): Promise<void>;
}

/**
 * Os tipos gerados são "frouxos" (campos opcionais, pois o Swashbuckle nem sempre marca como
 * obrigatório). Aqui a resposta é conferida e, se vier malformada, vira `ApiError` com a frase
 * que o SERVIDOR escreveu (ver `problemTitle`).
 */
export function createAuthApi(client: ApiClient): AuthApi {
  return {
    async login(body) {
      const { data, error, response } = await client.POST("/v1/auth/login", { body });
      return toSession(data, error, response.status, "Não foi possível entrar.");
    },
    async refresh(body) {
      const { data, error, response } = await client.POST("/v1/auth/refresh", { body });
      return toSession(data, error, response.status, "Sessão inválida.");
    },
    async logout(body) {
      await client.POST("/v1/auth/logout", { body });
    },
  };
}

function toSession(
  data: { accessToken?: string | null; refreshToken?: string | null; expiresInSeconds?: number } | undefined,
  error: unknown,
  status: number,
  fallback: string,
): Session {
  if (!data?.accessToken || !data.refreshToken || data.expiresInSeconds == null) {
    throw new ApiError(status, problemTitle(error) || fallback);
  }
  return {
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
    expiresInSeconds: data.expiresInSeconds,
  };
}
