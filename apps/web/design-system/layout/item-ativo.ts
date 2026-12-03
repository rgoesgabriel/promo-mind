/**
 * O item do menu está ativo no endereço atual?
 *
 * <p>Vale o endereço do item E o que mora debaixo dele (`/links/novo` acende "Links"), mas não o
 * que só começa igual (`/links-antigos` não acende "Links"): por isso a comparação é com a barra.</p>
 *
 * <p>Sem nenhum import, de propósito: o `node --test` roda este arquivo como está.</p>
 */
export function itemAtivo(caminho: string, href: string): boolean {
  return caminho === href || caminho.startsWith(`${href}/`);
}
