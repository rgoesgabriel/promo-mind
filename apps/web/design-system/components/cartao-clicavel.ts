/**
 * O cartão clicável INTEIRO: o realce ao passar o mouse cobre o cartão todo, e o clique vem de um link esticado por cima dele (`SX_DO_LINK_ESTICADO`, no título).
 *
 * <p>O jeito antigo era um `CardActionArea` em volta de PARTE do cartão: só essa parte se realçava, e o resto (o botão ao lado, os rostos) ficava de fora, como se fossem dois cartões.
 * Aqui o realce é uma camada (`::before`) sobre o cartão, e o link se estende pelo cartão (`::after`). O que não deve abrir o link (um botão de ação) fica acima dele
 * (`SX_DA_ACAO_SOBRE_O_LINK`). Vale para qualquer lista de cartões da web: torneios do grupo, amigos.</p>
 */
export const SX_DO_CARTAO_CLICAVEL = {
  position: "relative",
  "&::before": { content: '""', position: "absolute", inset: 0, bgcolor: "text.primary", opacity: 0, transition: "opacity 150ms", pointerEvents: "none", zIndex: 2 },
  "&:hover::before": { opacity: 0.06 },
} as const;

/** O link (em geral o título) que se estende por cima do cartão inteiro, com o contorno do foco do teclado desenhado sobre o cartão. */
export const SX_DO_LINK_ESTICADO = {
  color: "inherit",
  textDecoration: "none",
  "&::after": { content: '""', position: "absolute", inset: 0 },
  "&:focus-visible": { outline: "none" },
  "&:focus-visible::after": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: -2 },
} as const;

/**
 * O que fica ACIMA do link esticado e do realce: a faixa com o botão de ação do cartão, que não abre o link.
 *
 * <p>Só o que é de CLICAR (botão, link, campo) recebe o clique. O resto da faixa (o vão ao lado do botão, um selo, o lápis que só informa) deixa o clique passar para o link por baixo:
 * antes a faixa inteira o engolia, e clicar no lápis ou ao lado do botão não abria o cartão.</p>
 */
export const SX_DA_ACAO_SOBRE_O_LINK = {
  position: "relative",
  zIndex: 3,
  pointerEvents: "none",
  "& button, & a, & input, & [role='button'], & [data-recebe-clique]": { pointerEvents: "auto" },
} as const;
