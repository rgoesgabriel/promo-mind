"use client";

import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import { useColorScheme } from "@mui/material/styles";
import { MoonIcon, SunIcon } from "@phosphor-icons/react";

import { useT } from "@/lib/traducao";

/**
 * Claro ou escuro, num segmentado de duas opções.
 *
 * <p>O que aparece marcado é o tema EM USO, mesmo quando ninguém escolheu nada ainda (aí quem manda é o sistema operacional): sem escolha
 * gravada, `mode` é "system" e é o `systemMode` que diz o que está na tela agora. Um segmentado com nenhum dos lados aceso seria a tela
 * dizendo que não sabe em que tema ela própria está.</p>
 */
export function SeletorDeTema() {
  const t = useT();
  const { mode, systemMode, setMode } = useColorScheme();
  const temaEmUso = (mode === "system" ? systemMode : mode) ?? "light";
  return (
    <ToggleButtonGroup
      exclusive
      fullWidth
      size="small"
      value={temaEmUso}
      onChange={(_, novo) => {
        if (novo) setMode(novo as "light" | "dark");
      }}
    >
      <ToggleButton value="light">
        <SunIcon size={16} />
        {t("conta.temaClaro")}
      </ToggleButton>
      <ToggleButton value="dark">
        <MoonIcon size={16} />
        {t("conta.temaEscuro")}
      </ToggleButton>
    </ToggleButtonGroup>
  );
}
