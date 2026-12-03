"use client";

import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { keyframes } from "@mui/material/styles";
import { CheckCircleIcon, HeadphonesIcon, LightningIcon, LinkIcon, TagIcon, WatchIcon, type Icon } from "@phosphor-icons/react";
import { radius } from "@promomind/design-tokens";

import { comAlfa, error, primary, secondary, warning } from "@/app/paleta";
import { useIdioma } from "@/lib/idioma";
import { rem } from "@/lib/rem";
import { useT } from "@/lib/traducao";

/** Cada cartão flutua num ritmo próprio: um sobe enquanto o outro desce, e os dois nunca andam juntos. */
const flutuaA = keyframes`
  0%   { transform: translateY(0) rotate(-3deg); }
  100% { transform: translateY(-10px) rotate(-3deg); }
`;
const flutuaB = keyframes`
  0%   { transform: translateY(0) rotate(3deg); }
  100% { transform: translateY(10px) rotate(3deg); }
`;
const SEM_MOVIMENTO = "@media (prefers-reduced-motion: reduce)";

interface OfertaDeAmostra {
  /** A chave do nome em `entrar.vitrine.ofertas.*`. */
  chave: string;
  icone: Icon;
  preco: number;
  precoAntigo: number;
  /** Os dois tons do fundo da foto (a foto é um degradê com o ícone do produto: não há imagem de produto aqui). */
  fundo: [string, string];
  etiquetas: { chave: string; cor: "warning" | "info" | "success"; icone: Icon }[];
}

/**
 * As ofertas de AMOSTRA da vitrine. Não vêm da API: são desenho, para a entrada dizer o que o produto faz antes de a pessoa entrar. Por isso são
 * poucas, ficam escondidas do leitor de tela (`aria-hidden`) e usam só o vocabulário que o produto já tem (relâmpago, cupom, desconto).
 */
const AMOSTRAS: OfertaDeAmostra[] = [
  {
    chave: "fone",
    icone: HeadphonesIcon,
    preco: 129.9,
    precoAntigo: 449.9,
    fundo: [comAlfa(primary.main, 0.32), comAlfa(secondary.main, 0.32)],
    etiquetas: [{ chave: "relampago", cor: "warning", icone: LightningIcon }],
  },
  {
    chave: "relogio",
    icone: WatchIcon,
    preco: 89.9,
    precoAntigo: 199.9,
    fundo: [comAlfa(warning.main, 0.35), comAlfa(error.main, 0.3)],
    etiquetas: [{ chave: "cupom", cor: "info", icone: TagIcon }],
  },
];

function desconto(o: OfertaDeAmostra): number {
  return Math.round((1 - o.preco / o.precoAntigo) * 100);
}

function CartaoDeOferta({ oferta, animacao, sx }: { oferta: OfertaDeAmostra; animacao: ReturnType<typeof keyframes>; sx: object }) {
  const t = useT();
  const idioma = useIdioma();
  const Icone = oferta.icone;
  const moeda = (v: number) => new Intl.NumberFormat(idioma, { style: "currency", currency: "BRL" }).format(v);

  return (
    <Paper
      sx={{
        position: "absolute",
        width: { md: 200, lg: 224 },
        p: 1.25,
        borderRadius: `${radius[4]}px`,
        boxShadow: "0 24px 48px -12px rgba(8, 12, 40, 0.45), 0 8px 16px -8px rgba(8, 12, 40, 0.3)",
        animation: `${animacao} 5s ease-in-out infinite alternate`,
        [SEM_MOVIMENTO]: { animation: "none" },
        ...sx,
      }}
    >
      {/* A "foto": um degradê com o ícone do produto, e as etiquetas no canto, como numa vitrine de verdade. */}
      <Box
        sx={{
          position: "relative",
          height: { md: 110, lg: 128 },
          display: "grid",
          placeItems: "center",
          borderRadius: `${radius[3]}px`,
          background: `linear-gradient(135deg, ${oferta.fundo[0]}, ${oferta.fundo[1]})`,
          color: "text.primary",
        }}
      >
        <Icone size={56} weight="duotone" aria-hidden />
        <Stack spacing={0.5} sx={{ position: "absolute", top: 8, left: 8, alignItems: "flex-start" }}>
          {oferta.etiquetas.map((e) => {
            const IconeDaEtiqueta = e.icone;
            return (
              <Chip
                key={e.chave}
                color={e.cor}
                icon={<IconeDaEtiqueta size={14} weight="fill" />}
                label={t(`entrar.vitrine.etiquetas.${e.chave}`)}
                sx={{ bgcolor: "background.paper", "&.MuiChip-colorWarning, &.MuiChip-colorInfo": { bgcolor: "background.paper" } }}
              />
            );
          })}
        </Stack>
        <Chip
          color="success"
          label={t("entrar.vitrine.desconto", { n: desconto(oferta) })}
          sx={{ position: "absolute", top: 8, right: 8, bgcolor: "background.paper", "&.MuiChip-colorSuccess": { bgcolor: "background.paper" } }}
        />
      </Box>

      <Stack spacing={0.75} sx={{ pt: 1.25, px: 0.5, pb: 0.5 }}>
        <Typography noWrap sx={{ fontSize: rem(14), fontWeight: 600 }}>
          {t(`entrar.vitrine.ofertas.${oferta.chave}`)}
        </Typography>
        <Stack direction="row" sx={{ alignItems: "baseline", gap: 0.75 }}>
          <Typography sx={{ fontSize: rem(18), fontWeight: 800 }}>{moeda(oferta.preco)}</Typography>
          <Typography sx={{ fontSize: rem(12), color: "text.secondary", textDecoration: "line-through" }}>{moeda(oferta.precoAntigo)}</Typography>
        </Stack>
        {/* O botão é só desenho (tabIndex -1 e sem ação): a vitrine inteira está escondida do leitor de tela e fora da ordem de tabulação. */}
        <Button size="small" variant="contained" tabIndex={-1} startIcon={<LinkIcon size={16} weight="bold" />} disableRipple sx={{ pointerEvents: "none" }}>
          {t("entrar.vitrine.criarLink")}
        </Button>
      </Stack>
    </Paper>
  );
}

/**
 * A vitrine da entrada: dois cartões de oferta inclinados e, por cima, o aviso de "link copiado".
 *
 * <p>É decoração com propósito: antes de entrar, a pessoa vê o que o produto faz (acha uma oferta com desconto, vira link, compartilha) em vez de um
 * formulário solto num fundo colorido. Os valores são de amostra (`AMOSTRAS`); nada aqui fala com a API.</p>
 */
export function VitrineDeOfertas(): ReactNode {
  const t = useT();
  const [a, b] = AMOSTRAS as [OfertaDeAmostra, OfertaDeAmostra];

  return (
    <Box aria-hidden sx={{ position: "relative", width: "100%", maxWidth: { md: 440, lg: 500 }, height: { md: 305, lg: 345 }, userSelect: "none" }}>
      <CartaoDeOferta oferta={a} animacao={flutuaA} sx={{ top: 0, left: 0 }} />
      <CartaoDeOferta oferta={b} animacao={flutuaB} sx={{ top: { md: 36, lg: 48 }, right: 0 }} />

      <Paper
        sx={{
          position: "absolute",
          left: { md: "6%", lg: "10%" },
          bottom: 0,
          display: "flex",
          alignItems: "center",
          gap: 1,
          px: 1.75,
          py: 1,
          borderRadius: 999,
          boxShadow: "0 16px 32px -10px rgba(8, 12, 40, 0.5)",
        }}
      >
        <Box sx={{ display: "flex", color: "tinta.success" }}>
          <CheckCircleIcon size={22} weight="fill" />
        </Box>
        <Stack sx={{ lineHeight: 1.2 }}>
          <Typography sx={{ fontSize: rem(13), fontWeight: 700 }}>{t("entrar.vitrine.linkCopiado")}</Typography>
          <Typography sx={{ fontSize: rem(12), color: "tinta.info", fontWeight: 600 }}>promomind.app/x7Qa</Typography>
        </Stack>
      </Paper>
    </Box>
  );
}
