/**
 * Os filtros do Deal Finder, em dados puros (por isso têm teste): o que existe, qual é o padrão e quantos estão ligados.
 *
 * <p>Sem nenhum import, de propósito: o `node --test` roda este arquivo como está. Quando o catálogo de ofertas vier da API, é
 * este formato que vira a consulta (`busca`, `categoria`, `precoMaximo`...); a tela já fala com ele.</p>
 */

/** As ordenações, na ordem em que aparecem. O rótulo de cada uma está em `dealFinder.ordem.*`. */
export const ORDENACOES = ["recomendadas", "maisNovas", "maiorDesconto", "menorPreco", "maiorPreco"] as const;
export type Ordenacao = (typeof ORDENACOES)[number];

/** As categorias que existem desde já. As do catálogo (eletrodomésticos, automotivo...) chegam com a API. */
export const CATEGORIA_RECOMENDADAS = "recomendadas";
export const CATEGORIA_SO_CODIGOS = "codigos";

export const PRECO_MAXIMO = 999;
export const DESCONTO_MAXIMO = 90;

export interface FiltrosDeOfertas {
  busca: string;
  categoria: string;
  /** Teto de preço, de 0 a {@link PRECO_MAXIMO}; no máximo, o filtro está desligado. */
  precoMaximo: number;
  ordenacao: Ordenacao;
  /** Desconto mínimo em %, de 0 a {@link DESCONTO_MAXIMO}; 0 é o filtro desligado. */
  descontoMinimo: number;
}

export const FILTROS_PADRAO: FiltrosDeOfertas = {
  busca: "",
  categoria: CATEGORIA_RECOMENDADAS,
  precoMaximo: PRECO_MAXIMO,
  ordenacao: "recomendadas",
  descontoMinimo: 0,
};

/**
 * Quantos filtros estão ligados (para mostrar "Limpar filtros" só quando há o que limpar).
 *
 * <p>A ordenação não conta: ela reordena, não filtra, e "recomendadas" é só o ponto de partida.</p>
 */
export function contarFiltrosAtivos(f: FiltrosDeOfertas): number {
  let n = 0;
  if (f.busca.trim() !== "") n++;
  if (f.categoria !== CATEGORIA_RECOMENDADAS) n++;
  if (f.precoMaximo < PRECO_MAXIMO) n++;
  if (f.descontoMinimo > 0) n++;
  return n;
}
