"use client";

import IconButton from "@mui/material/IconButton";
import { InfoIcon } from "@phosphor-icons/react";

/**
 * O "i" que abre um `DialogoInformativo`.
 *
 * <p>O rótulo de acessibilidade é OBRIGATÓRIO e diz de que é a ajuda ("Ajuda sobre as
 * categorias"): um ícone sozinho, sem nome, é um botão que o leitor de tela anuncia como
 * "botão". Fica ao lado do título a que se refere e tem o alvo de toque do `IconButton`
 * pequeno (32px), que cabe ao lado de um título sem crescer a linha.</p>
 */
export function BotaoDeInformacao({
  rotulo,
  onClick,
}: {
  rotulo: string;
  onClick: () => void;
}) {
  return (
    <IconButton
      size="small"
      aria-label={rotulo}
      onClick={onClick}
      sx={{ color: "text.secondary", flexShrink: 0 }}
    >
      <InfoIcon size={20} />
    </IconButton>
  );
}
