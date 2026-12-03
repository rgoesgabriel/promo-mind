"use client";

import type { ReactNode } from "react";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

/**
 * O cabeçalho de uma fileira de cartões que rola (`FileiraQueRola`) solta na página, sem card em volta: o título à esquerda (com uma frase de apoio embaixo, se
 * houver) e a ação (em geral um botão "Ver todos...") alinhada à direita. É o mesmo cabeçalho de "Talvez você conheça", "Grupos" e "Torneios" no perfil.
 *
 * <p>`setas` são os botões de rolar da fileira, que ficam AO LADO do título (os `FileiraQueRola` entregam pelo `cabecalho`). A linha do título guarda a altura
 * deles mesmo quando eles somem (nada para rolar), para o cabeçalho não pular. Em tela estreita a ação desce para a linha de baixo, em vez de espremer o título.</p>
 *
 * <p>`acaoEhCampo` é para quando a ação é um CAMPO (a busca da descoberta de grupos) e não um botão: ele ganha uma largura própria (320 px), fica centrado na altura do
 * texto (e não colado ao topo, como o botão) e, na linha de baixo do celular, ocupa a largura toda.</p>
 */
export function CabecalhoDeFileira({
  titulo,
  descricao,
  acao,
  setas,
  acaoEhCampo = false,
}: {
  titulo: ReactNode;
  descricao?: ReactNode;
  acao?: ReactNode;
  setas?: ReactNode;
  acaoEhCampo?: boolean;
}) {
  return (
    <Stack direction="row" sx={{ alignItems: descricao ? "flex-start" : "center", justifyContent: "space-between", flexWrap: "wrap", columnGap: 2, rowGap: 1 }}>
      <Stack spacing={0.25} sx={{ minWidth: 0 }}>
        <Stack direction="row" sx={{ alignItems: "center", columnGap: 1.5, minHeight: setas !== undefined ? ALTURA_DAS_SETAS : undefined }}>
          <Typography component="h2" variant="h6">
            {titulo}
          </Typography>
          {setas}
        </Stack>
        {descricao ? (
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {descricao}
          </Typography>
        ) : null}
      </Stack>
      {acao ? <Stack sx={{ flexShrink: 0, ...(acaoEhCampo ? { alignSelf: "center", width: { xs: "100%", sm: 320 } } : {}) }}>{acao}</Stack> : null}
    </Stack>
  );
}

/** A altura das setas na linha do título (a mesma de `TAMANHO_NO_TITULO` em `fileira-que-rola.tsx`). */
const ALTURA_DAS_SETAS = 40;
