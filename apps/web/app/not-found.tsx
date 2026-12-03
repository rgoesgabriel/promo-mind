"use client";

// Esta página é de CLIENTE por um motivo concreto: o `component={NextLink}` do MUI passa um
// componente como prop, e um Server Component não pode entregar função para um componente de
// cliente ("Functions cannot be passed directly to Client Components"). Ver
// node_modules/next/dist/docs, app/getting-started/server-and-client-components.

import Link from "next/link";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import { useT } from "@/lib/traducao";

export default function NaoEncontrado() {
  const t = useT();

  return (
    <Stack
      spacing={2}
      sx={{
        minHeight: "70dvh",
        alignItems: "center",
        justifyContent: "center",
        p: 4,
        textAlign: "center",
      }}
    >
      <Typography variant="h5">{t("erroDeRota.naoExisteTitulo")}</Typography>
      <Typography sx={{ color: "text.secondary" }}>
        {t("erroDeRota.naoExisteDescricao")}
      </Typography>
      <Button component={Link} href="/" variant="outlined">
        {t("erroDeRota.voltarAoInicio")}
      </Button>
    </Stack>
  );
}
