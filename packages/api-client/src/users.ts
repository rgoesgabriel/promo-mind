import { ApiError, type ApiClient } from "./index";
import { problemTitle } from "./problem";

/** Quem está logado. */
export interface Me {
  id: string;
  username: string;
  name: string;
}

export interface UsersApi {
  getMe(): Promise<Me>;
}

export function createUsersApi(client: ApiClient): UsersApi {
  return {
    async getMe() {
      const { data, error, response } = await client.GET("/v1/me");
      if (!data?.id || !data.username || !data.name) {
        throw new ApiError(response.status, problemTitle(error) || "Não foi possível carregar a sua conta.");
      }
      return { id: data.id, username: data.username, name: data.name };
    },
  };
}
