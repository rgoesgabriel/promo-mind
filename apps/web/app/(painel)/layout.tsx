import type { ReactNode } from "react";

import { CascaDoPainel } from "@/design-system";
import { PortaoDaSessao } from "@/features/auth/provedor-de-sessao";

/**
 * Tudo o que fica atrás do login: o portão da sessão e a casca (cabeçalho com o menu, e o conteúdo).
 *
 * <p>O grupo `(painel)` não aparece no endereço: ele só existe para estas telas dividirem UM layout, e a entrada (a rota base, `/`)
 * ficar fora dele.</p>
 */
export default function LayoutDoPainel({ children }: { children: ReactNode }) {
  return (
    <PortaoDaSessao>
      <CascaDoPainel>{children}</CascaDoPainel>
    </PortaoDaSessao>
  );
}
