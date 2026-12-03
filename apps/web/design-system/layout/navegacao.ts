import type { Icon } from "@phosphor-icons/react";
import { GearSixIcon, HandshakeIcon, LinkIcon, TagIcon } from "@phosphor-icons/react";

/**
 * O menu do cabeçalho: UMA lista, na ordem em que aparece.
 *
 * <p>É dado puro (a chave do texto, o endereço e o ícone), e não JSX espalhado pela casca, para que
 * "onde isto leva" e "qual aba acende em qual endereço" tenham um lugar só e uma regra só
 * (`itemAtivo`, em `item-ativo.ts`, com teste). Tela nova entra aqui, e o texto, em `nav.*` nos dois idiomas.</p>
 */
export interface ItemDeNavegacao {
  /** A chave do rótulo no catálogo (`nav.*`). */
  chave: string;
  href: string;
  icone: Icon;
}

export const NAVEGACAO: ItemDeNavegacao[] = [
  { chave: "nav.links", href: "/links", icone: LinkIcon },
  { chave: "nav.dealFinder", href: "/deal-finder", icone: TagIcon },
  { chave: "nav.afiliados", href: "/afiliados", icone: HandshakeIcon },
  { chave: "nav.configuracoes", href: "/configuracoes", icone: GearSixIcon },
];

export { itemAtivo } from "./item-ativo";
