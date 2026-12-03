"use client";

import type { ReactNode } from "react";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

/**
 * Um botão com a LINHA DE APOIO embaixo, que diz o que ele faz e em que difere do irmão.
 *
 * <p>Eram dois "+" lado a lado (um para escolher no catálogo, outro para criar), e ninguém
 * sabia qual fazia o quê sem tentar. Aqui cada botão tem o nome da ação e uma frase curta. A
 * principal do bloco é `contained`; a secundária, `outlined`.</p>
 */
export function BotaoComApoio({
  rotulo,
  apoio,
  variante = "outlined",
  onClick,
  desabilitado,
  icone,
}: {
  rotulo: string;
  apoio: ReactNode;
  variante?: "contained" | "outlined";
  onClick: () => void;
  desabilitado?: boolean;
  icone?: ReactNode;
}) {
  return (
    <Stack spacing={0.75} sx={{ flex: { sm: 1 }, minWidth: 0 }}>
      <Button
        variant={variante}
        color={variante === "outlined" ? "inherit" : "primary"}
        startIcon={icone}
        onClick={onClick}
        disabled={desabilitado}
        sx={variante === "outlined" ? { borderColor: "divider" } : undefined}
        fullWidth
      >
        {rotulo}
      </Button>
      <Typography
        variant="caption"
        sx={{ color: "text.secondary", textAlign: "center", px: 1 }}
      >
        {apoio}
      </Typography>
    </Stack>
  );
}

/**
 * Os botões de um par, lado a lado quando cabem e EMPILHADOS quando não: abaixo de `sm` (e a
 * 375px) cada um ocupa a largura toda, sem rolagem horizontal nem rótulo cortado.
 */
export function ParDeBotoesComApoio({ children }: { children: ReactNode }) {
  return (
    <Stack
      direction={{ xs: "column", sm: "row" }}
      spacing={2}
      sx={{ alignItems: { xs: "stretch", sm: "flex-start" } }}
    >
      {children}
    </Stack>
  );
}
