"use client";

import type { ElementType, ReactNode } from "react";
import NextLink from "next/link";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import type { Theme } from "@mui/material/styles";
import Typography from "@mui/material/Typography";

import { mediaUrl } from "@/lib/media";
import { rem } from "@/lib/rem";

/** A cor do indicador: as da rampa do tema (a primária é o lilás da casa). */
export type TomDoIndicador = "primary" | "secondary" | "info" | "success" | "warning" | "error";

/** A cor cheia do tom, para o fundo do ícone (a 16%), e a TINTA dele: a letra e o ícone legíveis em cada tema (a mesma conta do selo). */
function coresDoTom(theme: Theme, tom: TomDoIndicador): { fundo: string; tinta: string } {
  const v = theme.vars ?? theme;
  const fundo = `color-mix(in srgb, ${v.palette[tom].main} 22%, transparent)`;
  if (tom === "success") return { fundo, tinta: v.palette.tinta.success };
  if (tom === "warning") return { fundo, tinta: v.palette.tinta.warning };
  if (tom === "error") return { fundo, tinta: v.palette.tinta.danger };
  if (tom === "info") return { fundo, tinta: v.palette.tinta.info };
  // Primária e secundária: o passo escuro da rampa no tema claro e o claro no escuro, que o tema entrega pronto por esquema em `tinta` (a escolha por `theme.palette.mode` ficava sempre no claro).
  return { fundo, tinta: tom === "primary" ? v.palette.tinta.primary : v.palette.tinta.secondary };
}

/** O ícone na cor do assunto: o fundo da cor a 22% e o traço na tinta legível do tema. Decorativo (o rótulo ao lado diz o que é). */
export function BolhaDeIcone({ icone, tom, tamanho = 48 }: { icone: ReactNode; tom: TomDoIndicador; tamanho?: number }) {
  return (
    <Box
      aria-hidden
      sx={(theme) => {
        const c = coresDoTom(theme, tom);
        return { flexShrink: 0, width: tamanho, height: tamanho, borderRadius: 2, display: "grid", placeItems: "center", bgcolor: c.fundo, color: c.tinta };
      }}
    >
      {icone}
    </Box>
  );
}

/** A arte do indicador: quadrada e SEM fundo (só o objeto, em PNG/WebP com alfa), no tamanho da bolha que ela substitui (um pouco maior, porque o objeto já vem com respiro dentro da imagem). Sem fundo próprio, ela pousa direto sobre o vidro do cartão nos dois temas, e por isso não leva canto arredondado nem recorte: `contain`, para o objeto nunca ser cortado. Decorativa. */
export function ArteDoIndicador({ src, tamanho = 56 }: { src: string; tamanho?: number }) {
  return <Box component="img" src={src} alt="" aria-hidden sx={{ flexShrink: 0, width: { xs: tamanho - 8, sm: tamanho }, height: { xs: tamanho - 8, sm: tamanho }, objectFit: "contain", display: "block" }} />;
}

/** A tinta do tom, para pintar um número ou uma palavra (a mesma que o ícone usa). */
export function tintaDoTom(theme: Theme, tom: TomDoIndicador): string {
  return coresDoTom(theme, tom).tinta;
}

/**
 * O indicador do Resumo de um grupo (e de qualquer painel de números): um ícone na cor do assunto, o rótulo em caixa alta, o valor grande e uma linha de apoio.
 * O valor pode vir com o rosto de quem ele fala ("@ana" com o avatar) e, com `aoClicar` ou `href`, o cartão inteiro vira o botão (o realce ao passar o mouse cobre o cartão todo).
 *
 * <p>A cor mora no ÍCONE (fundo da cor a 16%, traço na tinta legível do tema) e, quando o número é um alerta, no próprio valor (`tomDoValor`): um painel só em cinza era
 * justamente o que o Resumo tinha de "morto". Com `carregando`, o cartão mantém a altura e mostra o esqueleto no lugar do valor, e a tela não pula quando o número chega.</p>
 */
export function CartaoDeIndicador({
  icone,
  imagem,
  tom,
  rotulo,
  valor,
  avatar,
  info,
  tomDoValor,
  carregando,
  href,
  aoClicar,
  rotuloDoBotao,
}: {
  icone: ReactNode;
  /**
   * Arte 3D no lugar do ícone de linha: o endereço de uma imagem QUADRADA e SEM fundo, só o objeto com alfa (ver `docs/icones-sem-fundo-image-prompts.md`). O `icone` fica
   * de reserva para os indicadores que ainda não têm arte; com `imagem`, a bolha colorida some e o tom segue pintando só o valor.
   */
  imagem?: string;
  tom: TomDoIndicador;
  rotulo: string;
  valor: ReactNode;
  /** O rosto de quem o valor nomeia. `nome` é a inicial quando não há foto. */
  avatar?: { url: string | null; nome: string | null };
  info?: ReactNode;
  /** Pinta o valor na cor do assunto (um alerta, como "3 inadimplentes"); sem ele o valor fica na cor do texto. */
  tomDoValor?: TomDoIndicador;
  carregando?: boolean;
  href?: string;
  aoClicar?: () => void;
  /** O que o leitor de tela diz do botão quando o cartão é clicável (padrão: o rótulo). */
  rotuloDoBotao?: string;
}) {
  const corpo = (
    // Em tela estreita (celular) o cartão tem metade da linha: o ícone vai para CIMA do texto, e não ao lado (sobrariam uns 50 px para o texto), e o miolo respira menos.
    <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 1.25, sm: 2 }} sx={{ p: { xs: 2, sm: 2.5 }, alignItems: { xs: "flex-start", sm: "center" }, height: "100%", width: "100%", minWidth: 0 }}>
      {imagem ? <ArteDoIndicador src={imagem} /> : <BolhaDeIcone icone={icone} tom={tom} />}
      <Stack spacing={0.25} sx={{ minWidth: 0, width: { xs: "100%", sm: "auto" }, flex: { sm: 1 } }}>
        {/* O rótulo quebra em duas linhas quando não cabe ("MELHOR APROVEITAMENTO" em meia linha do celular ou numa de quatro colunas), em vez de virar reticências: é o nome do assunto. */}
        <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase", lineHeight: 1.3, overflowWrap: "anywhere" }}>
          {rotulo}
        </Typography>
        {carregando ? (
          <>
            <Skeleton width="70%" height={32} />
            <Skeleton width="50%" height={18} />
          </>
        ) : (
          <>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center", minWidth: 0 }}>
              {avatar ? (
                <Avatar src={mediaUrl(avatar.url)} sx={{ width: { xs: 24, sm: 28 }, height: { xs: 24, sm: 28 }, fontSize: rem(12), flexShrink: 0 }}>
                  {(avatar.nome ?? "?").slice(0, 1).toUpperCase()}
                </Avatar>
              ) : null}
              <Typography
                component="div"
                noWrap
                sx={[
                  { fontSize: avatar ? { xs: rem(16), sm: rem(18) } : rem(28), fontWeight: 800, lineHeight: 1.2, fontVariantNumeric: "tabular-nums", minWidth: 0 },
                  tomDoValor ? (theme) => ({ color: tintaDoTom(theme, tomDoValor) }) : { color: "text.primary" },
                ]}
              >
                {valor}
              </Typography>
            </Stack>
            {info ? (
              <Typography variant="body2" noWrap sx={{ color: "text.secondary" }}>
                {info}
              </Typography>
            ) : null}
          </>
        )}
      </Stack>
    </Stack>
  );

  const clicavel = Boolean(href || aoClicar) && !carregando;
  const area: { component: ElementType; href?: string; onClick?: () => void; type?: "button" } = href ? { component: NextLink, href } : { component: "button", onClick: aoClicar, type: "button" };

  return (
    <Card sx={{ height: "100%" }}>
      {clicavel ? (
        <CardActionArea {...area} aria-label={rotuloDoBotao ?? rotulo} sx={{ height: "100%", display: "flex", alignItems: "stretch", textAlign: "left" }}>
          {corpo}
        </CardActionArea>
      ) : (
        corpo
      )}
    </Card>
  );
}
