"use client";

import { useEffect, useRef } from "react";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Stack from "@mui/material/Stack";

import { useT } from "@/lib/traducao";

/** Quantos px antes de o botão aparecer a próxima página já começa a vir: quando a pessoa chega ao fim, ela já está lá. */
const ANTECEDENCIA_PX = 600;

/**
 * O ancestral que rola. A web do jogador rola dentro de uma coluna da casca, e não na janela, e um observador amarrado à janela não enxerga o que essa coluna esconde
 * (nem estende a antecedência além dela). `null` é a própria janela.
 */
function ancestralQueRola(el: HTMLElement): HTMLElement | null {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const o = getComputedStyle(p).overflowY;
    if (o === "auto" || o === "scroll") return p;
  }
  return null;
}

/**
 * O fim de uma lista paginada: o botão "Ver mais" que TAMBÉM carrega sozinho. Quando ele chega perto da tela (`ANTECEDENCIA_PX` antes), a próxima página é pedida; o botão
 * serve de sentinela da rolagem, em vez de um elemento escondido, e por isso continua valendo para quem prefere clicar, para quem navega pelo teclado e para quando o navegador
 * não tem `IntersectionObserver`.
 *
 * <p>Cada página que chega faz o observador ser criado de novo (o estado `carregando` vira e desvira), e o observador novo avisa na hora se o botão AINDA está perto da tela:
 * numa tela alta, uma página só não basta, e ele pede a seguinte sem esperar a pessoa rolar. Depois de um erro (`comErro`) ele para de pedir sozinho (senão tentaria sem fim)
 * e o botão passa a dizer "Tentar de novo".</p>
 */
export function CarregarMais({
  rotulo,
  carregando,
  comErro = false,
  chave,
  aoCarregar,
}: {
  /** O texto do botão parado ("Ver mais"). */
  rotulo: string;
  /** A próxima página está a caminho. */
  carregando: boolean;
  /** A última tentativa de trazer a próxima página falhou. */
  comErro?: boolean;
  /**
   * Para quem não tem "carregando" (a lista já está na mão e só se REVELA mais): um valor que muda a cada lote revelado (por exemplo quantos cartões já aparecem). Faz o observador
   * olhar de novo, e é isso que revela o lote seguinte se o botão ainda está perto da tela. Com um pedido de rede o `carregando` que vira e desvira já faz esse papel.
   */
  chave?: number;
  aoCarregar: () => void;
}) {
  const t = useT();
  const botao = useRef<HTMLButtonElement>(null);
  // A função mais recente, sem refazer o observador a cada render.
  const carregar = useRef(aoCarregar);
  useEffect(() => {
    carregar.current = aoCarregar;
  });
  const sozinho = !carregando && !comErro;

  useEffect(() => {
    const el = botao.current;
    if (!el || !sozinho || typeof IntersectionObserver === "undefined") return;
    const observador = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((e) => e.isIntersecting)) carregar.current();
      },
      { root: ancestralQueRola(el), rootMargin: `0px 0px ${ANTECEDENCIA_PX}px 0px` },
    );
    observador.observe(el);
    return () => observador.disconnect();
  }, [sozinho, chave]);

  return (
    <Stack sx={{ alignItems: "center" }}>
      <Button
        ref={botao}
        color="inherit"
        disabled={carregando}
        onClick={aoCarregar}
        startIcon={carregando ? <CircularProgress size={16} color="inherit" /> : undefined}
      >
        {carregando ? t("acoes.aguarde") : comErro ? t("acoes.tentarDeNovo") : rotulo}
      </Button>
    </Stack>
  );
}
