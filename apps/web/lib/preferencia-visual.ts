"use client";

import { useSyncExternalStore } from "react";

/**
 * Uma preferência visual guardada no navegador (a fonte, a cor principal): um valor entre alguns conhecidos, gravado no
 * `localStorage` e escrito como atributo `data-*` no `<html>`, onde o CSS (`globals.css`) troca o que precisa.
 *
 * <p>É o mesmo desenho do tamanho da letra: a preferência mora no navegador, o servidor não a alcança, então o valor do
 * servidor é sempre o padrão e o script do `layout.tsx` põe o atributo ANTES da primeira pintura (sem ele, quem escolheu
 * outra letra veria o padrão por um quadro, a cada navegação). O padrão não se grava: quem nunca mexeu segue o padrão
 * mesmo que ele mude.</p>
 */
export function criarPreferencia<T extends string>({
  chave,
  padrao,
  validos,
  atributo,
}: {
  chave: string;
  padrao: T;
  validos: readonly T[];
  atributo: string;
}) {
  let cache: T | undefined;
  const ouvintes = new Set<() => void>();

  const valido = (v: unknown): v is T => typeof v === "string" && (validos as readonly string[]).includes(v);

  function ler(): T {
    try {
      const salvo = localStorage.getItem(chave);
      if (valido(salvo)) return salvo;
    } catch {
      // Sem armazenamento (aba anônima, cookies bloqueados): vale o padrão.
    }
    return padrao;
  }

  const assinar = (ouvinte: () => void) => {
    ouvintes.add(ouvinte);
    return () => {
      ouvintes.delete(ouvinte);
    };
  };
  const instantaneo = () => (cache ??= ler());
  // No servidor vale sempre o padrão: o mesmo valor da primeira pintura do cliente, para a hidratação bater.
  const noServidor = () => padrao;

  return {
    useValor: (): T => useSyncExternalStore(assinar, instantaneo, noServidor),
    definir(valor: T): void {
      if (!valido(valor)) return;
      cache = valor;
      try {
        if (valor === padrao) localStorage.removeItem(chave);
        else localStorage.setItem(chave, valor);
      } catch {
        // Sem armazenamento, a escolha vale só nesta aba. Melhor que recusar a mudança.
      }
      if (valor === padrao) delete document.documentElement.dataset[atributo];
      else document.documentElement.dataset[atributo] = valor;
      for (const o of ouvintes) o();
    },
  };
}
