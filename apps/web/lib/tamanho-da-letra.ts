"use client";

import { useSyncExternalStore } from "react";

/**
 * O tamanho da letra da gestão, escolhido por quem usa.
 *
 * <p>Não é acessibilidade genérica, é uma necessidade concreta desta tela: quem organiza
 * passa o sábado inteiro conferindo listas de trinta duplas, às vezes num notebook pequeno
 * na beira da quadra, às vezes num monitor grande no escritório. O tamanho que serve num
 * não serve no outro.</p>
 *
 * <p><b>Como ele funciona:</b> a tipografia do tema é escrita em `rem`, e `rem` se mede pelo
 * tamanho de letra do elemento raiz. Mudar uma linha no `<html>` reescala o texto inteiro na
 * hora, sem repintar componente nenhum e sem estado espalhado pelas telas. O espaçamento
 * continua em pixels de propósito: o que a pessoa pediu foi letra maior, não uma tela
 * inteira ampliada.</p>
 */
export const TAMANHO_PADRAO = 16;
export const TAMANHO_MINIMO = 12;
export const TAMANHO_MAXIMO = 20;

const CHAVE = "promomind.tamanho-da-letra";

let cache: number | undefined;
const ouvintes = new Set<() => void>();

function valido(n: number): number {
  if (!Number.isFinite(n)) return TAMANHO_PADRAO;
  return Math.min(TAMANHO_MAXIMO, Math.max(TAMANHO_MINIMO, Math.round(n)));
}

function ler(): number {
  try {
    const salvo = localStorage.getItem(CHAVE);
    if (salvo) return valido(Number(salvo));
  } catch {
    // Sem armazenamento (aba anônima, cookies bloqueados): vale o padrão.
  }
  return TAMANHO_PADRAO;
}

function assinar(ouvinte: () => void): () => void {
  ouvintes.add(ouvinte);
  return () => ouvintes.delete(ouvinte);
}

function instantaneo(): number {
  if (cache === undefined) cache = ler();
  return cache;
}

/**
 * No SERVIDOR vale sempre o padrão.
 *
 * <p>Tem que valer: a preferência mora no navegador, e o servidor não a alcança. Devolver
 * outra coisa aqui faria a primeira pintura discordar da marcação que veio pronta, que é
 * exatamente o erro de hidratação que este tipo de preferência costuma criar.</p>
 */
const instantaneoNoServidor = () => TAMANHO_PADRAO;

export function useTamanhoDaLetra(): number {
  return useSyncExternalStore(assinar, instantaneo, instantaneoNoServidor);
}

export function definirTamanhoDaLetra(tamanho: number): void {
  const n = valido(tamanho);
  cache = n;
  try {
    // O padrão não se guarda: assim, quem nunca mexeu segue o padrão mesmo que ele mude.
    if (n === TAMANHO_PADRAO) localStorage.removeItem(CHAVE);
    else localStorage.setItem(CHAVE, String(n));
  } catch {
    // Sem armazenamento, a escolha vale só nesta aba. Melhor que recusar a mudança.
  }
  aplicar(n);
  for (const o of ouvintes) o();
}

/** Escreve o tamanho no elemento raiz. É a única linha que faz o texto mudar de tamanho. */
export function aplicar(tamanho: number): void {
  document.documentElement.style.fontSize = `${valido(tamanho)}px`;
}
