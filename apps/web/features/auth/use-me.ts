"use client";

import { useQuery } from "@tanstack/react-query";

import { usersApi } from "@/lib/api";
import { useSessaoStore } from "./sessao-store";

/**
 * Quem está usando a web.
 *
 * <p>Só busca depois que há token: sem o `enabled`, a consulta sairia durante a renovação,
 * tomaria 401, dispararia uma segunda renovação e acenderia o caminho de erro numa tela que
 * está simplesmente abrindo.</p>
 */
export function useMe() {
  const autenticado = useSessaoStore((s) => s.estado === "autenticado");
  return useQuery({
    queryKey: ["me"],
    queryFn: () => usersApi.getMe(),
    enabled: autenticado,
    staleTime: 5 * 60_000,
  });
}
