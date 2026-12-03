/**
 * Quando o cache de consultas (TanStack Query) deixa de valer: o cache é de UMA pessoa, e quem manda nele é a sessão.
 *
 * <p>O `QueryClient` mora na árvore da página e sobrevive a "sair" (a navegação para o login é do lado do cliente, sem recarregar). Sem isto, a pessoa
 * que entrava logo depois via o perfil, o nome e as listas de quem tinha saído (`["me"]` fica fresco por 5 minutos). Puro, sem import de execução,
 * para ter teste.</p>
 */

/** `limpar`: a sessão acabou, joga tudo fora. `refazer`: a pessoa mudou sem passar pelo "anônimo" (outra aba trocou de conta): zera e busca de novo o que está na tela. */
export type AcaoDoCache = "limpar" | "refazer";

/** O id da pessoa dentro do access token (o `sub` do JWT), ou null se o texto não for um token legível. Não valida a assinatura: serve só para saber SE a pessoa mudou. */
export function idDaPessoa(accessToken: string | null | undefined): string | null {
  if (!accessToken) return null;
  const partes = accessToken.split(".");
  if (partes.length !== 3) return null;
  try {
    const base64 = partes[1].replace(/-/g, "+").replace(/_/g, "/");
    const preenchido = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const corpo = JSON.parse(atob(preenchido)) as { sub?: unknown };
    return typeof corpo.sub === "string" && corpo.sub ? corpo.sub : null;
  } catch {
    return null;
  }
}

/**
 * O que fazer com o cache dado o que a sessão virou. `vista` é a pessoa que o cache atual conhece (null se nenhuma); devolve a ação (ou null) e a nova `vista`.
 *
 * <p>Só "anônimo" e "autenticado" mexem: "carregando" e "indisponível" não dizem nada sobre quem é a pessoa, e o servidor mudo não pode apagar o que ela está vendo.</p>
 */
export function acaoDoCache(vista: string | null, estado: string, accessToken: string | null): { acao: AcaoDoCache | null; vista: string | null } {
  if (estado === "anonimo") return { acao: vista !== null ? "limpar" : null, vista: null };
  if (estado !== "autenticado") return { acao: null, vista };

  const pessoa = idDaPessoa(accessToken);
  if (!pessoa) return { acao: null, vista };
  return { acao: vista !== null && vista !== pessoa ? "refazer" : null, vista: pessoa };
}
