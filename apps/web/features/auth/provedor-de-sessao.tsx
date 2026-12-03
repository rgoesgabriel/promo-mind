"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import { useQueryClient } from "@tanstack/react-query";

import { EstadoDeErro } from "@/design-system";
import { acaoDoCache } from "./cache-por-pessoa";
import { useSessaoStore } from "./sessao-store";
import { useT } from "@/lib/traducao";

/**
 * Devolve o access token ao abrir a página.
 *
 * <p>O token vive na memória da aba, então recarregar apaga. Quem o traz de volta é o cookie
 * `httpOnly`, via `POST /api/session/refresh`, e é isto que acontece aqui, uma vez, no
 * primeiro render da árvore. Sem este passo, a web só funcionaria até o primeiro F5.</p>
 *
 * <p>Também é quem mantém o cache de consultas fiel à PESSOA da sessão (`acaoDoCache`): sair, ou a sessão cair, joga o cache fora, e uma troca de conta
 * vinda de outra aba (o cookie é um só) o refaz. Sem isto, quem entrava depois de alguém via os dados dele.</p>
 */
export function ProvedorDeSessao({ children }: { children: ReactNode }) {
  const estado = useSessaoStore((s) => s.estado);
  const renovar = useSessaoStore((s) => s.renovar);
  const queryClient = useQueryClient();

  useEffect(() => {
    let vista: string | null = null;
    const aplicar = (s: { estado: string; accessToken: string | null }) => {
      const r = acaoDoCache(vista, s.estado, s.accessToken);
      vista = r.vista;
      if (r.acao === "limpar") queryClient.clear();
      else if (r.acao === "refazer") void queryClient.resetQueries();
    };
    aplicar(useSessaoStore.getState());
    return useSessaoStore.subscribe(aplicar);
  }, [queryClient]);

  useEffect(() => {
    if (estado === "carregando") void renovar();
  }, [estado, renovar]);

  return <>{children}</>;
}

/**
 * O portão das telas que exigem sessão.
 *
 * <p>O `proxy.ts` já barra quem não tem cookie antes de a página existir, e ele é o portão
 * que importa para a navegação. Este aqui cobre o caso que o outro não vê: o cookie existe,
 * mas o refresh foi recusado (sessão revogada, token rotacionado em outro lugar). Sem ele, a
 * pessoa ficaria numa tela montada, tomando 401 em cada consulta, sem entender por quê.</p>
 *
 * <p>Enquanto a renovação corre, é uma tela de espera curta e não um esqueleto: não é a
 * lista que está carregando, é a sessão, e desenhar o contorno de um conteúdo que talvez nem
 * seja seu prometeria a coisa errada.</p>
 */
export function PortaoDaSessao({ children }: { children: ReactNode }) {
  const t = useT();
  const estado = useSessaoStore((s) => s.estado);
  const renovar = useSessaoStore((s) => s.renovar);
  const router = useRouter();

  useEffect(() => {
    if (estado === "anonimo") {
      // O endereço INTEIRO, com a consulta, e não só o caminho: a inscrição retomada vem em `?inscrever=`. Lido do navegador
      // aqui (e não por `useSearchParams`, que exigiria uma fronteira de Suspense em toda página da área).
      const destino = encodeURIComponent(window.location.pathname + window.location.search);
      router.replace(`/login?de=${destino}`);
    }
  }, [estado, router]);

  // Servidor mudo não é sessão encerrada: a pessoa continua logada e o caminho de volta é
  // tentar de novo, não passar pelo login (que dependeria do mesmo servidor).
  if (estado === "indisponivel") {
    return (
      <EstadoDeErro
        titulo={t("sessao.servidorMudoTitulo")}
        descricao={t("sessao.servidorMudoDescricao")}
        onTentarDeNovo={() => void renovar()}
      />
    );
  }

  if (estado !== "autenticado") {
    return (
      <Box sx={{ minHeight: "60dvh", display: "grid", placeItems: "center" }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  return <>{children}</>;
}
