/**
 * As chaves do armazenamento do navegador, num lugar só.
 *
 * <p>Existe para que duas partes do código nunca escrevam a mesma preferência com nomes
 * ligeiramente diferentes. O idioma, por exemplo, é GRAVADO pelo painel da conta e LIDO na
 * inicialização do i18next, que são módulos que não podem se importar (um depende do
 * outro).</p>
 */
export const CHAVE_IDIOMA = "promomind.idioma";
