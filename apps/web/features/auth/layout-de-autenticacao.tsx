"use client";

import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { LinkIcon, LockSimpleIcon, SealPercentIcon, StorefrontIcon, type Icon } from "@phosphor-icons/react";

import { comAlfa, primary } from "@/app/paleta";
import { AlternarTema } from "@/design-system";
import { LogoPromoMind } from "@/design-system/layout/logo-promomind";
import { rem } from "@/lib/rem";
import { useT } from "@/lib/traducao";

import { VitrineDeOfertas } from "./vitrine-de-ofertas";

/**
 * A casca de TODAS as telas de entrada: uma tela dividida, como a porta de uma plataforma de vendas.
 *
 * <p>De um lado, o painel da marca: o degradê da cor principal, a promessa em uma frase, a vitrine de ofertas (`VitrineDeOfertas`) e os três motivos para
 * usar o produto. Do outro, o formulário, sobre o fundo do tema. A entrada deixou de ser um cartão solto no meio de um degradê porque, assim, a pessoa vê
 * o que o produto FAZ antes de entrar, e o formulário ganha a coluna de leitura inteira em vez de espremer a marca e o título dentro de um cartão.</p>
 *
 * <p><b>No celular o painel vira uma faixa</b> (só a marca e a promessa) em cima do formulário: a vitrine e a lista de motivos somem, porque numa
 * tela de 375px elas empurrariam o formulário para fora da primeira dobra. A escolha é de CSS (e não de `useMediaQuery`), para o primeiro quadro não
 * piscar na ordem errada.</p>
 *
 * <p>O painel tem SEMPRE as mesmas cores, nos dois temas (é a identidade, e o branco sobre a rampa foi medido); só o lado do formulário muda com o tema.</p>
 */

/** Os três motivos, na ordem do menu do produto (Deal Finder, Links, Afiliados). Os textos estão em `entrar.motivos.*`. */
const MOTIVOS: { chave: string; icone: Icon }[] = [
  { chave: "ofertas", icone: SealPercentIcon },
  { chave: "links", icone: LinkIcon },
  { chave: "afiliados", icone: StorefrontIcon },
];

export function LayoutDeAutenticacao({
  titulo,
  descricao,
  children,
}: {
  titulo: string;
  descricao?: ReactNode;
  children: ReactNode;
}) {
  const t = useT();

  return (
    <Box sx={{ minHeight: "100dvh", display: "flex", flexDirection: { xs: "column", md: "row" }, bgcolor: "background.default" }}>
      {/* O painel da marca. */}
      <Box
        component="section"
        sx={{
          position: "relative",
          overflow: "hidden",
          flex: { md: "1 1 54%" },
          color: "#FFFFFF",
          display: "flex",
          flexDirection: "column",
          justifyContent: { md: "space-between" },
          gap: { xs: 2, md: 4 },
          px: { xs: 3, sm: 5, lg: 8 },
          py: { xs: 3, md: 6 },
          background: `linear-gradient(155deg, ${primary.darker} 0%, ${primary.dark} 48%, ${primary.main} 100%)`,
          // A textura: pontos finos, para o degradê não parecer uma parede lisa.
          "&::before": {
            content: '""',
            position: "absolute",
            inset: 0,
            backgroundImage: `radial-gradient(${comAlfa("#FFFFFF", 0.14)} 1px, transparent 1px)`,
            backgroundSize: "22px 22px",
            maskImage: "linear-gradient(180deg, #000 0%, transparent 85%)",
            WebkitMaskImage: "linear-gradient(180deg, #000 0%, transparent 85%)",
            pointerEvents: "none",
          },
          // O brilho que escapa por trás da vitrine.
          "&::after": {
            content: '""',
            position: "absolute",
            width: 560,
            height: 560,
            right: -180,
            bottom: -200,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${comAlfa(primary.light, 0.55)} 0%, transparent 70%)`,
            pointerEvents: "none",
            display: { xs: "none", md: "block" },
          },
          "& > *": { position: "relative", zIndex: 1 },
        }}
      >
        <LogoPromoMind altura={40} sobreFundoColorido />

        <Stack spacing={1.5} sx={{ maxWidth: 520 }}>
          <Typography
            component="p"
            sx={{ fontSize: { xs: rem(26), md: rem(34), lg: rem(40) }, fontWeight: 800, lineHeight: 1.1, letterSpacing: -0.8 }}
          >
            {t("entrar.vitrine.titulo")}
          </Typography>
          <Typography sx={{ fontSize: { xs: rem(15), md: rem(17) }, color: comAlfa("#FFFFFF", 0.86), display: { xs: "none", sm: "block" } }}>
            {t("entrar.vitrine.subtitulo")}
          </Typography>
        </Stack>

        <Box sx={{ display: { xs: "none", md: "flex" }, justifyContent: "center" }}>
          <VitrineDeOfertas />
        </Box>

        <Stack
          component="ul"
          direction={{ md: "column", lg: "row" }}
          spacing={{ md: 1.25, lg: 3 }}
          sx={{ display: { xs: "none", md: "flex" }, listStyle: "none", m: 0, p: 0 }}
        >
          {MOTIVOS.map(({ chave, icone: Icone }) => (
            <Stack key={chave} component="li" direction="row" spacing={1.25} sx={{ alignItems: "center", flex: { lg: 1 } }}>
              <Box
                sx={{
                  flexShrink: 0,
                  width: 36,
                  height: 36,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: "10px",
                  bgcolor: comAlfa("#FFFFFF", 0.16),
                  border: `1px solid ${comAlfa("#FFFFFF", 0.22)}`,
                }}
              >
                <Icone size={20} weight="fill" aria-hidden />
              </Box>
              <Typography sx={{ fontSize: rem(14), fontWeight: 600, lineHeight: 1.25 }}>{t(`entrar.motivos.${chave}`)}</Typography>
            </Stack>
          ))}
        </Stack>
      </Box>

      {/* O lado do formulário. */}
      <Box
        component="section"
        sx={{
          position: "relative",
          flex: { md: "1 1 46%" },
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          px: { xs: 3, sm: 5 },
          py: { xs: 4, md: 6 },
        }}
      >
        <Box sx={{ position: "absolute", top: 16, right: 16 }}>
          <AlternarTema />
        </Box>

        <Stack spacing={4} sx={{ width: "100%", maxWidth: 400 }}>
          <Stack spacing={1}>
            <Typography variant="h3" component="h1">
              {titulo}
            </Typography>
            {descricao ? <Typography sx={{ color: "text.secondary" }}>{descricao}</Typography> : null}
          </Stack>

          {children}

          <Stack direction="row" spacing={1} sx={{ alignItems: "center", justifyContent: "center", color: "text.secondary" }}>
            <LockSimpleIcon size={16} aria-hidden />
            <Typography variant="body2">{t("entrar.seguro")}</Typography>
          </Stack>
        </Stack>
      </Box>
    </Box>
  );
}
