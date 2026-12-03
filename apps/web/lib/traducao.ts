"use client";

import { useMemo } from "react";
import type { TFunction } from "i18next";

import i18n from "./i18n";
import { useIdioma } from "./idioma";

/**
 * O tradutor das telas de gestão.
 *
 * <p>Por que não o `useTranslation` do react-i18next direto: ele devolve um `t` amarrado ao
 * idioma CORRENTE da instância, e o idioma corrente do navegador não é o mesmo que o do
 * servidor. O servidor não tem pessoa nenhuma, então ele sempre desenha em pt-BR; o
 * navegador já sabe, antes do primeiro render, que a escolha salva é inglês. Renderizar com
 * o idioma corrente faria a primeira marcação do cliente sair diferente da que veio pronta,
 * e a hidratação do React acusa isso como erro — numa tela que parecia certa.</p>
 *
 * <p>Aqui o idioma vem do `useIdioma`, que é um `useSyncExternalStore`: o React usa o valor
 * do servidor (pt-BR) para hidratar e, logo em seguida, redesenha com o valor de verdade.
 * É o único caminho que ele garante. O `getFixedT` completa a dupla — um tradutor preso ao
 * idioma que ESTE render escolheu, e não ao que a instância tem no momento.</p>
 *
 * <p>Por padrão fala o namespace `gestao`. Para alcançar o catálogo compartilhado com o
 * aplicativo, o prefixo funciona como sempre: `t("common:cancel")`.</p>
 */
export function useT(ns: "gestao" | "common" = "gestao"): TFunction {
  const idioma = useIdioma();
  return useMemo(() => i18n.getFixedT(idioma, ns), [idioma, ns]);
}

/** Um pedaço de frase: ou texto corrido, ou o lugar de um elemento. */
export type Pedaco = { texto: string } | { marcador: string };

/**
 * Parte uma frase traduzida nos lugares onde entram elementos (um link, um negrito).
 *
 * <p>"Ao entrar, você concorda com os <b>Termos</b> e com as <b>Políticas</b>" é uma frase
 * só, e a ordem das partes muda de idioma para idioma. Guardá-la no catálogo em pedaços
 * ("Ao entrar, você concorda com os", "e com as", ".") obrigaria quem traduz a montar a
 * frase de trás para frente, e há idiomas em que ela simplesmente não cabe nesse molde.</p>
 *
 * <p>Então o catálogo guarda a frase INTEIRA, com cada lugar marcado como `{{nome}}`, e quem
 * desenha a reparte aqui. O `Trans` do react-i18next faria isto sozinho, mas ele lê o idioma
 * corrente da instância, e não o que o `useT` escolheu para este render — o que traz de volta
 * exatamente o descasamento de hidratação que o `useT` existe para evitar.</p>
 */
export function partirNaFrase(frase: string, marcadores: string[]): Pedaco[] {
  const padrao = new RegExp(`\\{\\{(${marcadores.join("|")})\\}\\}`, "g");
  const pedacos: Pedaco[] = [];
  let fim = 0;
  for (const achado of frase.matchAll(padrao)) {
    const inicio = achado.index;
    if (inicio > fim) pedacos.push({ texto: frase.slice(fim, inicio) });
    pedacos.push({ marcador: achado[1] });
    fim = inicio + achado[0].length;
  }
  if (fim < frase.length) pedacos.push({ texto: frase.slice(fim) });
  return pedacos;
}

/**
 * O tradutor de FORA do render: retorno de callback, corpo de efeito, tratamento de erro.
 *
 * <p>Ali não há hidratação a respeitar (nada disso roda no servidor) e não há hook a chamar,
 * então o idioma corrente da instância é a resposta certa — e é também a única disponível
 * dentro de um `catch` ou de um callback que o Google chama de volta. Em render, use o
 * `useT`: é ele que faz o texto acompanhar a troca de idioma.</p>
 */
export function traduzirAgora(chave: string, valores?: Record<string, unknown>): string {
  return i18n.t(chave, { ns: "gestao", ...valores }) as string;
}

/**
 * A mensagem de uma resposta das nossas rotas, no idioma de quem está olhando.
 *
 * <p>As rotas de `/api/session` devolvem `{ erro, codigo }`: a frase em português e o
 * código do que aconteceu (ver `erro-da-rota`). O código é o que dá para traduzir — o
 * servidor não tem idioma, e a instância de i18next lá é compartilhada entre requisições
 * simultâneas, então quem traduz é esta ponta.</p>
 *
 * <p>Sem código conhecido, vale a frase que veio: é ou a mensagem do BACKEND (que chega
 * pronta, escrita por ele) ou uma chave nova que o catálogo ainda não tem. Nos dois casos,
 * mostrar o que veio é melhor que mostrar a chave crua.</p>
 */
export function mensagemDaRota(
  corpo: { erro?: string; codigo?: string } | null,
  t: TFunction,
  chaveDeReserva: string,
): string {
  if (corpo?.codigo) {
    const traduzida = t(`erroDaRota.${corpo.codigo}`, { defaultValue: "" }) as string;
    if (traduzida) return traduzida;
  }
  return corpo?.erro ?? (t(chaveDeReserva) as string);
}

/** A mesma coisa de FORA do render, onde não há hook. Ver `traduzirAgora`. */
export function mensagemDaRotaAgora(
  corpo: { erro?: string; codigo?: string } | null,
  chaveDeReserva: string,
): string {
  if (corpo?.codigo) {
    const traduzida = i18n.t(`erroDaRota.${corpo.codigo}`, {
      ns: "gestao",
      defaultValue: "",
    }) as string;
    if (traduzida) return traduzida;
  }
  return corpo?.erro ?? traduzirAgora(chaveDeReserva);
}
