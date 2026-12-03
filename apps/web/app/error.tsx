"use client";

import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import { useT } from "@/lib/traducao";

/**
 * A rede de segurança: um erro que escapou de uma tela não derruba a web inteira.
 *
 * <p>A mensagem técnica aparece, e de propósito: quem usa isto é quem administra a arena e
 * fala com a gente. "Algo deu errado" não ajuda ninguém a contar o que aconteceu.</p>
 */
export default function Erro({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  const t = useT();

  return (
    <Stack
      spacing={2}
      sx={{
        minHeight: "60dvh",
        alignItems: "center",
        justifyContent: "center",
        p: 4,
        textAlign: "center",
      }}
    >
      <Typography variant="h5">{t("erroDeRota.quebrouTitulo")}</Typography>
      <Typography sx={{ color: "text.secondary", maxWidth: 520 }}>
        {error.message || t("erroDeRota.quebrouDescricao")}
      </Typography>
      <Button variant="contained" onClick={reset}>
        {t("acoes.tentarDeNovo")}
      </Button>
    </Stack>
  );
}
