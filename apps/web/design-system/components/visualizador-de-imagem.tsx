"use client";

import Box from "@mui/material/Box";
import Dialog from "@mui/material/Dialog";

/**
 * Uma imagem em tela cheia, que fecha com qualquer toque.
 *
 * <p>Existe para o comprovante de pagamento: conferir um Pix é ler um valor pequeno numa
 * foto tirada de longe, e isso não se faz num quadrado de 56 pontos. Sem moldura, sem
 * botão, sem legenda — a foto ocupa o que der e sai do caminho no clique seguinte.</p>
 */
export function VisualizadorDeImagem({
  uri,
  onFechar,
}: {
  uri: string | null | undefined;
  onFechar: () => void;
}) {
  return (
    <Dialog
      open={Boolean(uri)}
      onClose={onFechar}
      maxWidth={false}
      slotProps={{
        paper: {
          sx: {
            bgcolor: "transparent",
            border: "none",
            boxShadow: "none",
            m: 2,
            maxHeight: "92dvh",
          },
        },
        backdrop: { sx: { bgcolor: "rgba(0, 0, 0, 0.85)" } },
      }}
    >
      <Box
        onClick={onFechar}
        sx={{ cursor: "zoom-out", display: "flex", justifyContent: "center" }}
      >
        {uri ? (
          <Box
            component="img"
            src={uri}
            alt="Comprovante"
            sx={{ maxWidth: "100%", maxHeight: "88dvh", objectFit: "contain", borderRadius: 2 }}
          />
        ) : null}
      </Box>
    </Dialog>
  );
}
