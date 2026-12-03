import { QueryClient } from "@tanstack/react-query";

/**
 * Estado de servidor da web (TanStack Query).
 *
 * Diferente do app em dois pontos, e os dois por causa do móvel: aqui a rede é estável
 * (é uma mesa, não uma areia com 4G), então vale uma tentativa a mais; e a pessoa fica
 * com a aba aberta o dia inteiro num dia de torneio, então revalidar ao voltar o foco é
 * o que faz a fila de comprovantes não mentir depois do almoço.
 */
export function criarQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: 2,
        staleTime: 30_000,
        refetchOnWindowFocus: true,
      },
    },
  });
}
