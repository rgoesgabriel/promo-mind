"use client";

import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import type { Language } from "@promomind/i18n";

import { definirIdioma, IDIOMAS, useIdioma } from "@/lib/idioma";

/** O idioma da interface, num segmentado. A escolha fica gravada neste navegador (ver `lib/idioma`). */
export function SeletorDeIdioma() {
  const idioma = useIdioma();
  return (
    <ToggleButtonGroup
      exclusive
      fullWidth
      size="small"
      value={idioma}
      onChange={(_, novo) => {
        if (novo) definirIdioma(novo as Language);
      }}
    >
      {IDIOMAS.map((i) => (
        <ToggleButton key={i.valor} value={i.valor}>
          {i.rotulo}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
