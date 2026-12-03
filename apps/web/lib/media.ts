import { apiBaseUrl } from "./api-base";

/**
 * Normaliza a URL de uma mídia servida pela API.
 *
 * O backend guarda caminho RELATIVO (`/uploads/groups/xxx.jpg`) de propósito, para o
 * arquivo não quebrar quando o host muda. Em produção a web está na mesma origem e o
 * caminho já resolve; em dev, prefixamos a base da API. Data URLs e URLs absolutas de
 * fora passam intactas.
 */
export function mediaUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  if (url.startsWith("data:") || url.startsWith("blob:")) return url;
  const i = url.indexOf("/uploads/");
  if (i >= 0 && apiBaseUrl) return apiBaseUrl + url.slice(i);
  return url;
}
