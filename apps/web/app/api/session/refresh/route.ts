import { NextResponse } from "next/server";
import { ApiError } from "@promomind/api-client";

import { corpoDeErro } from "@/lib/erro-da-rota";
import { apagarSessao, authApiDoServidor, gravarSessao, lerRefreshToken, mesmaOrigem } from "@/lib/sessao-servidor";

/**
 * Renova o access token. POST /api/session/refresh
 *
 * <p>É o primeiro pedido que a página faz ao abrir: o access token mora na memória da aba e
 * morre a cada recarga, então é daqui que ele volta. Também é o que o client da API chama
 * sozinho quando uma requisição volta 401.</p>
 *
 * <p>O refresh do backend ROTACIONA (o antigo é revogado e o reuso derruba a sessão
 * inteira), então o cookie é regravado com o token novo a cada renovação. Se o refresh for
 * recusado, o cookie é apagado aqui mesmo: manter um cookie que não vale mais só faz o
 * portão deixar entrar quem vai bater numa tela vazia.</p>
 */
export async function POST() {
  if (!(await mesmaOrigem())) {
    return NextResponse.json(corpoDeErro("origem"), { status: 403 });
  }

  const refreshToken = await lerRefreshToken();
  if (!refreshToken) {
    return NextResponse.json(corpoDeErro("semSessao"), { status: 401 });
  }

  try {
    const sessao = await authApiDoServidor().refresh({ refreshToken });
    await gravarSessao(sessao.refreshToken);
    return NextResponse.json({
      accessToken: sessao.accessToken,
      expiresInSeconds: sessao.expiresInSeconds,
    });
  } catch (e) {
    console.error("[sessao/refresh]", e);
    // A API FORA DO AR não é sessão expirada. Apagar o cookie aqui deslogaria todo mundo
    // num reinício do backend, e a sessão ainda é válida: o refresh token continua de pé do
    // outro lado. Só o "não" do servidor derruba o cookie.
    if (!(e instanceof ApiError)) {
      return NextResponse.json(corpoDeErro("servidorMudo"), { status: 503 });
    }
    await apagarSessao();
    return NextResponse.json(corpoDeErro("sessaoExpirada"), { status: 401 });
  }
}
