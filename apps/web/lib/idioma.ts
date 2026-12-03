"use client";

import { useSyncExternalStore } from "react";
import { supportedLngs, type Language } from "@promomind/i18n";

import { CHAVE_IDIOMA } from "./chaves";
import i18n from "./i18n";

/**
 * O idioma da web, escolhido por quem usa e lembrado neste navegador.
 *
 * <p>São os mesmos recursos do app (`@promomind/i18n`), então o dia em que os textos da web
 * saírem do código e forem para o pacote, a troca aqui passa a valer em todas as telas.
 * <b>Hoje ela ainda alcança pouco</b>: a maior parte do texto da web está escrita
 * diretamente nas telas, e é uma dívida conhecida (ver o plano, seção 7). O controle existe
 * agora porque a conta é da pessoa, e a escolha dela cabe no lugar onde ela mexe na conta.</p>
 */
export const IDIOMAS: { valor: Language; rotulo: string }[] = [
  { valor: "pt-BR", rotulo: "Português" },
  { valor: "en", rotulo: "English" },
];

let cache: Language | undefined;
const ouvintes = new Set<() => void>();

function ehIdioma(valor: string | null): valor is Language {
  return valor != null && (supportedLngs as readonly string[]).includes(valor);
}

function ler(): Language {
  try {
    const salvo = localStorage.getItem(CHAVE_IDIOMA);
    if (ehIdioma(salvo)) return salvo;
  } catch {
    // Sem armazenamento: vale o idioma corrente do i18next.
  }
  return ehIdioma(i18n.language) ? i18n.language : "pt-BR";
}

export function definirIdioma(idioma: Language): void {
  try {
    localStorage.setItem(CHAVE_IDIOMA, idioma);
  } catch {
    // A escolha vale só nesta sessão.
  }
  cache = idioma;
  void i18n.changeLanguage(idioma);
  for (const o of ouvintes) o();
}

/** Aplica o idioma salvo no boot. Chamado uma vez, do lado do cliente. */
export function aplicarIdiomaSalvo(): void {
  const salvo = ler();
  if (salvo !== i18n.language) void i18n.changeLanguage(salvo);
  cache = salvo;
}

function assinar(ouvinte: () => void): () => void {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

function instantaneo(): Language {
  if (cache === undefined) cache = ler();
  return cache;
}

/**
 * O idioma escolhido, para quem não é componente.
 *
 * <p>Os formatadores de data e dinheiro precisam dele e não podem chamar hook. Lê o MESMO
 * cache que o `useIdioma` entrega, e não `i18n.language`: o `definirIdioma` grava o cache
 * antes de avisar os ouvintes, então quando o React redesenha por causa da troca, o valor
 * que os formatadores veem já é o novo. O `changeLanguage` do i18next é assíncrono, e
 * depender dele aqui faria a data ficar um render atrás do resto da tela.</p>
 */
export function idiomaAtual(): Language {
  return instantaneo();
}

const instantaneoNoServidor = (): Language => "pt-BR";

export function useIdioma(): Language {
  return useSyncExternalStore(assinar, instantaneo, instantaneoNoServidor);
}
