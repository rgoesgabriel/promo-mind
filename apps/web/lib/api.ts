"use client";

import { createApiClient, createUsersApi, type ApiClient } from "@promomind/api-client";

import { useSessaoStore } from "@/features/auth/sessao-store";
import { apiBaseUrl } from "./api-base";

/**
 * O client da API no navegador.
 *
 * <p>É o `@promomind/api-client`, com as duas pontas que ele já prevê: de onde vem o token (a
 * memória da aba) e o que fazer quando uma requisição volta 401 (pedir um token novo ao Route
 * Handler e reenviar uma vez). Nenhuma tela mexe em cabeçalho de autorização.</p>
 *
 * <p>Em produção a base é vazia e as chamadas saem relativas, porque a web mora na mesma
 * origem da API. Em dev ela aponta para a 5090. Ver `lib/api-base`.</p>
 *
 * <p>Cada recurso novo da API ganha o seu `createXxxApi(apiClient)` aqui, e as telas importam
 * daqui: ninguém monta um client por conta própria.</p>
 */
export const apiClient: ApiClient = createApiClient({
  baseUrl: apiBaseUrl,
  getToken: () => useSessaoStore.getState().accessToken,
  onRefresh: () => useSessaoStore.getState().renovar(),
});

export const usersApi = createUsersApi(apiClient);
