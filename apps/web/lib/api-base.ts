/**
 * Base da API.
 *
 * Em PRODUÇÃO a web mora na mesma origem da API (o Caddy manda `/v1/*` e `/uploads/*`
 * para o container da API), então a base é vazia e as chamadas saem relativas. Isso é o
 * que dispensa CORS e faz a mídia relativa (`/uploads/...`) resolver sozinha. Ver
 * docs/16-web-gestao-da-arena.md, seção 2.2.
 *
 * Em DESENVOLVIMENTO o Next roda na 3000 e a API na 5080, que são origens diferentes.
 * Aí a base é explícita, e a política de CORS de dev da API (só existe em Development)
 * cobre o resto.
 */
const EXPLICITA = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

export const apiBaseUrl =
  EXPLICITA ?? (process.env.NODE_ENV === "development" ? "http://localhost:5090" : "");

/**
 * Base da API para quem roda NO SERVIDOR — os Route Handlers da sessão.
 *
 * <p>Ela não pode ser a mesma do navegador, e a diferença não é detalhe de configuração.
 * No navegador a base é VAZIA de propósito: a chamada sai relativa e o Caddy a entrega ao
 * container da API. No Node não existe "relativa" — `fetch("/v1/auth/refresh")` não tem
 * origem de onde partir e morre com "Failed to parse URL". Sem isto, a renovação de sessão
 * (o primeiro pedido de toda página) quebraria em produção, e só em produção.</p>
 *
 * <p>Dentro do compose o endereço é o NOME DO SERVIÇO (`http://api:8080`): a conversa é na
 * rede interna do Docker, sem sair para a internet, sem passar pelo Caddy e sem depender de
 * o DNS público estar resolvendo. `API_INTERNAL_URL` não leva `NEXT_PUBLIC_` justamente
 * porque não pode vazar para o pacote que o navegador baixa.</p>
 *
 * <p>Em desenvolvimento não há compose, e a 5080 da máquina serve aos dois lados.</p>
 */
export const apiBaseUrlDoServidor =
  process.env.API_INTERNAL_URL?.replace(/\/+$/, "") || apiBaseUrl;
