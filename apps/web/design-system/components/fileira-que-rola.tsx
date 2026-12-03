"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import type { SxProps, Theme } from "@mui/material/styles";
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";

import { SEM_BARRA_DE_ROLAGEM } from "@/lib/sem-barra-de-rolagem";
import { useT } from "@/lib/traducao";

/** Quanto da largura visível a seta anda a cada toque: um pouco menos que ela inteira, para o último cartão que se via continuar à vista. */
const FRACAO_DO_PASSO = 0.85;
/** Tolerância (px) para considerar a fileira no começo ou no fim: a rolagem suave termina em fração de pixel. */
const FOLGA = 4;

/**
 * Uma fileira que rola na horizontal SEM a barra do sistema e COM duas setas CENTRADAS embaixo (esquerda e direita), para quem usa mouse: sem a barra e sem toque na tela,
 * "passar" os cartões era arrastar com o dedo ou usar a roda com Shift. Cada seta anda uma página (85% da largura visível) com rolagem suave, e fica apagada no
 * começo e no fim. Quando tudo cabe na tela (nada para rolar) as setas nem aparecem. O gesto, a roda e o teclado continuam funcionando.
 *
 * <p>Quem usa passa os cartões como filhos; o alinhamento de cada um (por exemplo `scrollSnapAlign`) é deles, e o vão entre eles é o `espacamento` (um `gap`, e não
 * margens, para quem troca a fileira por uma grade com `sx` continuar com o mesmo vão). As setas ficam CENTRADAS embaixo da fileira.</p>
 */
export function FileiraQueRola({
  children,
  espacamento = 2,
  titulo,
  cabecalho,
  sx,
  ...aria
}: {
  children: ReactNode;
  espacamento?: number;
  /**
   * O título da fileira. Quando vem, as setas saem de baixo e vão para a MESMA LINHA dele, alinhadas à direita (e menores, de 40 px, para a linha não engordar);
   * sem título, ficam centradas embaixo.
   */
  titulo?: ReactNode;
  /**
   * O cabeçalho da fileira, desenhado por quem usa: recebe as setas (ou `null`, quando não há o que rolar) e as põe onde quiser, em geral AO LADO do título num
   * `CabecalhoDeFileira` (`setas`), com a ação do outro lado. Como em `titulo`, as setas são as menores, de 40 px. Vale no lugar de `titulo`.
   */
  cabecalho?: (setas: ReactNode) => ReactNode;
  sx?: SxProps<Theme>;
  role?: string;
  "aria-label"?: string;
}) {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const [podeVoltar, setPodeVoltar] = useState(false);
  const [podeAvancar, setPodeAvancar] = useState(false);

  const medir = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setPodeVoltar(el.scrollLeft > FOLGA);
    setPodeAvancar(el.scrollLeft + el.clientWidth < el.scrollWidth - FOLGA);
  }, []);

  // Mede quando a fileira (ou o que há nela) muda de tamanho e quando ela rola. O ResizeObserver avisa também na primeira vez, por isso não há `medir()` solto aqui.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    for (const filho of Array.from(el.children)) observador.observe(filho);
    el.addEventListener("scroll", medir, { passive: true });
    return () => {
      observador.disconnect();
      el.removeEventListener("scroll", medir);
    };
  }, [medir, children]);

  function rolar(sentido: 1 | -1) {
    const el = ref.current;
    if (!el) return;
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: sentido * el.clientWidth * FRACAO_DO_PASSO, behavior: reduzido ? "auto" : "smooth" });
  }

  const naLinhaDoTitulo = Boolean(titulo || cabecalho);
  const tamanho = naLinhaDoTitulo ? TAMANHO_NO_TITULO : TAMANHO_EMBAIXO;
  const setas = (
    <Stack direction="row" spacing={1.5} sx={{ justifyContent: "center", flexShrink: 0 }}>
      <IconButton aria-label={t("rolagem.paraEsquerda")} disabled={!podeVoltar} onClick={() => rolar(-1)} sx={botao(tamanho)}>
        <CaretLeftIcon size={tamanho === TAMANHO_NO_TITULO ? 20 : 22} weight="bold" />
      </IconButton>
      <IconButton aria-label={t("rolagem.paraDireita")} disabled={!podeAvancar} onClick={() => rolar(1)} sx={botao(tamanho)}>
        <CaretRightIcon size={tamanho === TAMANHO_NO_TITULO ? 20 : 22} weight="bold" />
      </IconButton>
    </Stack>
  );
  const temSetas = podeVoltar || podeAvancar;

  return (
    <Stack spacing={naLinhaDoTitulo ? 1.5 : 1}>
      {cabecalho ? cabecalho(temSetas ? setas : null) : null}
      {titulo && !cabecalho ? (
        // A linha tem sempre a altura das setas, para o título não pular quando elas somem (nada para rolar).
        <Stack direction="row" spacing={2} sx={{ alignItems: "center", justifyContent: "space-between", minHeight: TAMANHO_NO_TITULO }}>
          {titulo}
          {temSetas ? setas : null}
        </Stack>
      ) : null}
      <Box ref={ref} {...aria} sx={[{ display: "flex", gap: espacamento, overflowX: "auto", pb: 1, scrollSnapType: "x proximity", ...SEM_BARRA_DE_ROLAGEM }, ...(Array.isArray(sx) ? sx : sx ? [sx] : [])]}>
        {children}
      </Box>
      {!naLinhaDoTitulo && temSetas ? setas : null}
    </Stack>
  );
}

/** Redondos de 44 px embaixo da fileira (o `medium` do MUI tem 40): grandes o bastante para o mouse acertar sem esforço; de 40 px na linha do título. */
const TAMANHO_EMBAIXO = 44;
const TAMANHO_NO_TITULO = 40;
const botao = (tamanho: number) => ({ width: tamanho, height: tamanho, border: 1, borderColor: "divider", "&.Mui-disabled": { opacity: 0.4 } }) as const;
