"use client";

import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { CheckCircleIcon } from "@phosphor-icons/react";

import { definirFonteDoApp, FAMILIA_CSS, FONTES, useFonteDoApp, type FonteId } from "@/lib/fonte-do-app";
import { rem } from "@/lib/rem";
import { useT } from "@/lib/traducao";

/** O nome de cada letra: o catálogo compartilhado com o aplicativo. */
const NOMES: Record<FonteId, string> = {
  fredoka: "appearance.fontFredoka",
  inter: "appearance.fontInter",
  nunito: "appearance.fontNunito",
  atkinson: "appearance.fontAtkinson",
  sistema: "appearance.fontSistema",
};

/**
 * A LETRA da web: um cartão por fonte, cada um mostrando a própria letra (o "Aa", o nome e a frase de amostra). Tocar aplica
 * na hora, na web inteira, e fica guardado. As amostras ficam na letra do cartão, e não na escolhida: do contrário os
 * cartões pareceriam todos iguais.
 *
 * <p>O cartão escolhido NÃO leva borda da cor principal nem fundo claro: só um tom suave por cima do fundo (um véu de 7% da
 * cor do texto, que serve nos dois temas) e o check. Fundo forte num painel de preferências puxava o olho para a escolha antiga,
 * quando o que a pessoa olha é a letra nova.</p>
 */
export function SeletorDeFonte() {
  const c = useT("common");
  const escolhida = useFonteDoApp();

  return (
    <Stack spacing={1}>
      <Typography sx={{ fontSize: rem(11), fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: "text.secondary" }}>
        {c("appearance.font")}
      </Typography>
      <Stack role="radiogroup" aria-label={c("appearance.font")} spacing={0.75}>
        {FONTES.map((id) => {
          const ativa = id === escolhida;
          return (
            <Stack
              key={id}
              component="button"
              type="button"
              role="radio"
              aria-checked={ativa}
              aria-label={c(NOMES[id])}
              direction="row"
              onClick={() => definirFonteDoApp(id)}
              sx={{
                all: "unset",
                display: "flex",
                flexDirection: "row",
                boxSizing: "border-box",
                cursor: "pointer",
                alignItems: "center",
                gap: 1.5,
                p: 1,
                borderRadius: 2,
                border: 1,
                borderColor: "divider",
                bgcolor: ativa ? "color-mix(in srgb, currentColor 7%, transparent)" : "transparent",
                "&:hover": { bgcolor: "color-mix(in srgb, currentColor 5%, transparent)" },
                "&:focus-visible": { outline: "2px solid", outlineColor: "text.primary", outlineOffset: 2 },
              }}
            >
              <Box
                aria-hidden
                sx={{ width: 44, height: 44, flexShrink: 0, borderRadius: 1.5, display: "grid", placeItems: "center", bgcolor: "color-mix(in srgb, currentColor 8%, transparent)", fontFamily: FAMILIA_CSS[id], fontWeight: 700, fontSize: rem(20) }}
              >
                Aa
              </Box>
              <Stack sx={{ minWidth: 0, flex: 1 }}>
                <Typography noWrap sx={{ fontFamily: FAMILIA_CSS[id], fontWeight: 700, fontSize: rem(14) }}>
                  {c(NOMES[id])}
                </Typography>
                <Typography noWrap sx={{ fontFamily: FAMILIA_CSS[id], color: "text.secondary", fontSize: rem(12) }}>
                  {c("appearance.fontSample")}
                </Typography>
              </Stack>
              {ativa ? <CheckCircleIcon size={22} weight="fill" aria-hidden /> : null}
            </Stack>
          );
        })}
      </Stack>
    </Stack>
  );
}
