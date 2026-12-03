"use client";

import { create } from "zustand";

/**
 * A sessão do lado do navegador: um access token na MEMÓRIA, e mais nada.
 *
 * <p>Nada de `localStorage`. O refresh token, que é a sessão de verdade, está num cookie
 * `httpOnly` que este código não alcança (ver `lib/sessao-servidor`). O que mora aqui vale
 * minutos e morre quando a aba fecha: é o pior prêmio possível para um XSS.</p>
 *
 * <p>Por isso o primeiro trabalho da web ao abrir é `renovar()`: recarregar a página apaga o
 * token da memória, e é o cookie quem devolve um novo.</p>
 */
/**
 * `indisponivel` não é um estado a mais por capricho: sem ele, um backend fora do ar vira
 * "anônimo", a pessoa é mandada para o login, e lá o login também não funciona. Ficar
 * preso numa porta que não abre é pior do que ler "o servidor não respondeu".
 */
export type EstadoDaSessao = "carregando" | "autenticado" | "anonimo" | "indisponivel";

interface Sessao {
  estado: EstadoDaSessao;
  accessToken: string | null;
  entrar: (accessToken: string) => void;
  sair: () => Promise<void>;
  /** Pede um access token novo ao Route Handler. Devolve null quando não há mais sessão. */
  renovar: () => Promise<string | null>;
}

/**
 * Uma renovação por vez.
 *
 * <p>Ao abrir a tela de um torneio, seis consultas saem juntas. Se o token tiver acabado de
 * expirar, as seis voltam 401 ao mesmo tempo e as seis chamariam a renovação. Como o backend
 * ROTACIONA o refresh (e trata reuso do token antigo como roubo, derrubando a sessão
 * inteira), seis renovações em paralelo não seriam desperdício: seriam um logout. Todas
 * esperam a mesma promessa.</p>
 */
let renovacaoEmCurso: Promise<string | null> | null = null;

export const useSessaoStore = create<Sessao>((set) => ({
  estado: "carregando",
  accessToken: null,

  entrar(accessToken) {
    set({ accessToken, estado: "autenticado" });
  },

  async sair() {
    try {
      await fetch("/api/session/logout", { method: "POST" });
    } catch {
      // Sem rede, a sessão local morre do mesmo jeito.
    }
    set({ accessToken: null, estado: "anonimo" });
  },

  renovar() {
    if (renovacaoEmCurso) return renovacaoEmCurso;

    renovacaoEmCurso = (async () => {
      try {
        const resposta = await fetch("/api/session/refresh", { method: "POST" });
        if (!resposta.ok) {
          // 401 é o servidor dizendo que a sessão acabou. Qualquer outra coisa é o servidor
          // não tendo dito nada, e as duas pedem telas diferentes.
          set({
            accessToken: null,
            estado: resposta.status === 401 ? "anonimo" : "indisponivel",
          });
          return null;
        }
        const { accessToken } = (await resposta.json()) as { accessToken: string };
        set({ accessToken, estado: "autenticado" });
        return accessToken;
      } catch {
        set({ accessToken: null, estado: "indisponivel" });
        return null;
      } finally {
        renovacaoEmCurso = null;
      }
    })();

    return renovacaoEmCurso;
  },
}));
