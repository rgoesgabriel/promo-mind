"use client";

import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import { MoonIcon, SunIcon } from "@phosphor-icons/react";
import { useColorScheme } from "@mui/material/styles";

import { useT } from "@/lib/traducao";

/**
 * Troca entre claro e escuro.
 *
 * <p>O padrão é "system": quem não escolheu nada segue o computador, que é o que a pessoa
 * já configurou uma vez. O botão só existe para quem quer o contrário do sistema, e a
 * escolha fica gravada (o `InitColorSchemeScript` no layout aplica a classe antes da
 * primeira pintura, então não há aquele flash branco ao recarregar no escuro).</p>
 */
export function AlternarTema() {
  const t = useT();
  const { mode, systemMode, setMode } = useColorScheme();
  const atual = mode === "system" ? systemMode : mode;
  const escuro = atual === "dark";

  return (
    <Tooltip title={escuro ? t("nav.temaClaro") : t("nav.temaEscuro")}>
      <IconButton
        onClick={() => setMode(escuro ? "light" : "dark")}
        size="small"
      >
        {escuro ? <SunIcon size={20} /> : <MoonIcon size={20} />}
      </IconButton>
    </Tooltip>
  );
}
