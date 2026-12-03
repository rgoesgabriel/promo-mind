import { NextResponse } from "next/server";
import { loginSchema } from "@promomind/schemas";

import { erroDaApi } from "@/lib/erro-da-api";
import { corpoDeErro } from "@/lib/erro-da-rota";
import { authApiDoServidor, gravarSessao, mesmaOrigem } from "@/lib/sessao-servidor";

/**
 * Entra com usuário e senha. POST /api/session/login
 *
 * <p>O refresh token NÃO volta no corpo: ele vai direto para o cookie `httpOnly`. Para a
 * página, a resposta é só o access token e quanto ele dura. É o que impede um XSS de sair
 * com a sessão inteira no bolso.</p>
 *
 * <p>A frase de recusa (usuário ou senha errados, conta bloqueada por tentativas) é do
 * BACKEND e chega pronta. Esta rota só acrescenta o que é dela: origem, corpo malformado e
 * servidor mudo.</p>
 */
export async function POST(request: Request) {
  if (!(await mesmaOrigem())) {
    return NextResponse.json(corpoDeErro("origem"), { status: 403 });
  }

  const corpo = await request.json().catch(() => null);
  const validado = loginSchema().safeParse(corpo);
  if (!validado.success) {
    return NextResponse.json(corpoDeErro("dadosInvalidos"), { status: 400 });
  }

  try {
    const sessao = await authApiDoServidor().login(validado.data);
    await gravarSessao(sessao.refreshToken);
    return NextResponse.json({
      accessToken: sessao.accessToken,
      expiresInSeconds: sessao.expiresInSeconds,
    });
  } catch (e) {
    const { erro, codigo, status } = erroDaApi(e, "sessao/login", "Usuário ou senha inválidos.");
    return NextResponse.json({ erro, codigo }, { status });
  }
}
