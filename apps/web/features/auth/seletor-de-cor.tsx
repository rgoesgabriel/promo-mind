"use client";

import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useColorScheme } from "@mui/material/styles";

import { AMOSTRA_DA_COR, CORES, definirCorPrincipal, useCorPrincipal, type CorId } from "@/lib/cor-principal";
import { rem } from "@/lib/rem";
import { useT } from "@/lib/traducao";

/** O texto de cada cor: o mesmo do aplicativo (catálogo compartilhado). */
const NOMES: Record<CorId, string> = {
  padrao: "appearance.colorDefault",
  verde: "appearance.colorTeal",
  roxo: "appearance.colorPurple",
  coral: "appearance.colorCoral",
};

/**
 * A MINIATURA DE TELA de uma cor, como no aplicativo (`seletor-de-cor.tsx`): um quadrado arredondado com a faixa da esquerda
 * na cor, o resto da mesma cor bem apagado e duas linhas de texto. Mostra a cor do jeito que ela aparece (um bloco sólido ao
 * lado de texto), e não só uma amostra de tinta. O lado apagado é a própria cor com transparência, então se ajusta ao fundo nos
 * dois temas: mais forte no escuro (35%), onde a mesma transparência some sobre o quase-preto, e mais leve no claro (18%).
 */
function IconeDeCor({ cor, esquema }: { cor: string; esquema: "light" | "dark" }) {
  return (
    <Box aria-hidden sx={{ display: "flex", width: 46, height: 42, borderRadius: "11px", overflow: "hidden" }}>
      <Box sx={{ width: 16, bgcolor: cor }} />
      <Box sx={{ flex: 1, pl: "7px", pt: "14px", display: "flex", flexDirection: "column", gap: "6px", bgcolor: `${cor}${esquema === "dark" ? "59" : "2E"}` }}>
        <Box sx={{ width: 17, height: 3, borderRadius: "2px", bgcolor: cor }} />
        <Box sx={{ width: 11, height: 3, borderRadius: "2px", bgcolor: cor }} />
      </Box>
    </Box>
  );
}

/**
 * A COR PRINCIPAL da web: quatro miniaturas, tocar aplica na hora e fica guardado. A escolhida ganha um fundo arredondado suave
 * na própria cor, sem anel nem marca (como no aplicativo), com folga em volta do ícone para o realce respirar. A miniatura mostra o
 * tom que a cor tem no tema em uso (escuro no claro, claro no escuro), que é o que a pessoa vai ver nos botões e no item ativo do menu.
 */
export function SeletorDeCor() {
  const c = useT("common");
  const escolhida = useCorPrincipal();
  const { mode, systemMode } = useColorScheme();
  const esquema = (mode === "system" ? systemMode : mode) === "dark" ? "dark" : "light";

  return (
    <Stack spacing={1}>
      <Typography sx={{ fontSize: rem(11), fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: "text.secondary" }}>
        {c("appearance.primaryColor")}
      </Typography>
      <Stack direction="row" role="radiogroup" aria-label={c("appearance.primaryColor")} sx={{ justifyContent: "space-between" }}>
        {CORES.map((id) => {
          const ativa = id === escolhida;
          const tom = AMOSTRA_DA_COR[id][esquema];
          return (
            <Stack
              key={id}
              component="button"
              type="button"
              role="radio"
              aria-checked={ativa}
              aria-label={c(NOMES[id])}
              onClick={() => definirCorPrincipal(id)}
              sx={{
                all: "unset",
                display: "flex",
                flexDirection: "column",
                boxSizing: "border-box",
                cursor: "pointer",
                alignItems: "center",
                gap: 1,
                // A folga em volta da miniatura: um pouco maior que a do app (8 x 12), e ainda cabendo as quatro no painel.
                px: 1.25,
                pt: 1.75,
                pb: 1.25,
                borderRadius: "20px",
                bgcolor: ativa ? `${tom}26` : "transparent",
                "&:hover": { bgcolor: ativa ? `${tom}26` : `${tom}14` },
                "&:focus-visible": { outline: "2px solid", outlineColor: "text.primary", outlineOffset: 2 },
              }}
            >
              <IconeDeCor cor={tom} esquema={esquema} />
              <Typography variant="caption" noWrap sx={{ color: ativa ? "text.primary" : "text.secondary", fontWeight: ativa ? 700 : 500, lineHeight: 1.2, fontSize: rem(11) }}>
                {c(NOMES[id])}
              </Typography>
            </Stack>
          );
        })}
      </Stack>
    </Stack>
  );
}
