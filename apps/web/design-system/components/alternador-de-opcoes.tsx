"use client";

import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";

export type OpcaoDoAlternador<V extends string> = {
  valor: V;
  rotulo: ReactNode;
  /** A opção existe mas não pode ser escolhida agora (o gênero que a categoria não permite). */
  desabilitada?: boolean;
};

/**
 * O alternador de duas ou três opções lado a lado, de uma só escolha: é o "Comum / Americano" do play, e por isso é ele que se usa onde antes havia abas para
 * trocar de VISÃO dentro de uma tela ("Mês / Ano", "Grupos / Mata-mata", "Principal / Consolação"). Abas ficam para trocar de PÁGINA (a faixa de abas); isto troca o recorte do que
 * está embaixo.
 *
 * <p>Uma opção sempre está escolhida: tocar na que já está não a desmarca. `largura="total"` reparte a linha entre as opções (o formulário); sem ele, o alternador tem a largura
 * do que cabe nos rótulos (uma barra de filtros).</p>
 *
 * <p>`valor` nulo é "ainda não escolheu" (a pergunta que a pessoa precisa responder, como o gênero a marcar): nenhuma opção aparece escolhida, e depois da primeira escolha
 * vale a regra de sempre. `tamanho="pequeno"` é o da linha de um formulário apertado.</p>
 */
export function AlternadorDeOpcoes<V extends string>({
  valor,
  opcoes,
  aoMudar,
  rotuloDeAcessibilidade,
  largura = "ajustada",
  desabilitado,
}: {
  valor: V | null;
  opcoes: readonly OpcaoDoAlternador<V>[];
  aoMudar: (valor: V) => void;
  rotuloDeAcessibilidade: string;
  largura?: "total" | "ajustada";
  desabilitado?: boolean;
}) {
  const grupo = (
    <ToggleButtonGroup
      exclusive
      fullWidth={largura === "total"}
      size="small"
      disabled={desabilitado}
      value={valor}
      aria-label={rotuloDeAcessibilidade}
      onChange={(_, v: V | null) => {
        if (v) aoMudar(v);
      }}
    >
      {opcoes.map((o) => (
        <ToggleButton key={o.valor} value={o.valor} disabled={o.desabilitada} sx={{ textTransform: "none", px: 2 }}>
          {o.rotulo}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
  // Numa coluna (`Stack`) o item se estica até a borda: a caixa em volta o segura do tamanho dos rótulos, e o alternador não vira uma barra de ponta a ponta.
  return largura === "total" ? grupo : <Box sx={{ display: "flex" }}>{grupo}</Box>;
}
