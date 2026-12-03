import { NextResponse } from "next/server";

import { corpoDeErro } from "@/lib/erro-da-rota";
import { apagarSessao, authApiDoServidor, lerRefreshToken, mesmaOrigem } from "@/lib/sessao-servidor";

/**
 * Sai. POST /api/session/logout
 *
 * <p>Revoga o refresh token no backend ANTES de apagar o cookie. Apagar só o cookie deixaria
 * um token vivo no servidor até expirar, e "sair" precisa significar sair. Se a revogação
 * falhar, o cookie é apagado do mesmo jeito: a pessoa pediu para sair.</p>
 */
export async function POST() {
  if (!(await mesmaOrigem())) {
    return NextResponse.json(corpoDeErro("origem"), { status: 403 });
  }

  const refreshToken = await lerRefreshToken();
  if (refreshToken) {
    try {
      await authApiDoServidor().logout({ refreshToken });
    } catch {
      // A sessão local morre de qualquer jeito.
    }
  }
  await apagarSessao();
  return new NextResponse(null, { status: 204 });
}
