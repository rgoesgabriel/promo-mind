import { NextResponse, type NextRequest } from "next/server";

import { decidirPortao } from "./lib/portao";
import { COOKIE_DE_SESSAO } from "./lib/sessao-servidor";

/**
 * O portão da web: sem sessão, tudo cai no login (a rota base, `/`).
 *
 * <p>Era `middleware.ts`; no Next 16 a convenção passou a se chamar `proxy.ts` (o nome
 * antigo está depreciado). Ver node_modules/next/dist/docs, file-conventions/proxy.md.</p>
 *
 * <p>Ele olha só a PRESENÇA do cookie, e isso basta para o papel dele: evitar que a tela
 * seja montada para quem não entrou. Validar o refresh token aqui custaria uma ida ao
 * backend em cada navegação, e não substituiria nada: quem decide se o token vale é a API,
 * a cada requisição. Cookie presente mas inválido é tratado um passo adiante, pelo
 * `PortaoDaSessao`, quando a renovação volta 401.</p>
 *
 * <p>A decisão em si (para onde mandar, e com que `de`) mora em `lib/portao.ts`, pura e com
 * teste: o `de` leva a consulta junto e só um destino desta web volta a valer.</p>
 *
 * <p>As rotas de `/api/session` ficam de fora: são elas que criam e renovam a sessão, e
 * mandá-las para o login seria fechar a porta por dentro.</p>
 */
export function proxy(req: NextRequest) {
  const decisao = decidirPortao({
    temSessao: req.cookies.has(COOKIE_DE_SESSAO),
    caminho: req.nextUrl.pathname,
    consulta: req.nextUrl.search,
  });

  if (decisao.acao === "seguir") return NextResponse.next();

  const url = req.nextUrl.clone();
  url.pathname = decisao.caminho;
  url.search = decisao.consulta;
  return NextResponse.redirect(url);
}

export const config = {
  // Vale para tudo, menos estáticos, arquivos com extensão e as rotas da própria sessão.
  matcher: ["/((?!api/session|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
