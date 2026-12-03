"use client";

import type { ReactNode } from "react";
import Card from "@mui/material/Card";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

/**
 * Um convite para agir: o texto à esquerda e o botão à direita, numa linha só. No celular o botão desce e fica à direita, sem esticar até as bordas.
 *
 * <p>Existe porque `CartaoDeSecao` com um botão no corpo o esticava de uma ponta à outra do cartão (05/11/2026, "Jogue com este grupo"): um botão que ocupa a linha
 * toda parece o ÚNICO assunto da tela, e aqui ele é só a saída de uma frase. Use para "faça isto" com uma ação só; quadro com título e conteúdo é `CartaoDeSecao`.</p>
 */
export function CartaoDeChamada({ titulo, descricao, acao }: { titulo: ReactNode; descricao?: ReactNode; acao: ReactNode }) {
  return (
    <Card>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{ p: 2.5, alignItems: { xs: "stretch", sm: "center" }, justifyContent: "space-between" }}
      >
        <Stack spacing={0.25} sx={{ minWidth: 0 }}>
          <Typography variant="h6">{titulo}</Typography>
          {descricao ? (
            <Typography component="div" variant="body2" sx={{ color: "text.secondary" }}>
              {descricao}
            </Typography>
          ) : null}
        </Stack>
        <Stack sx={{ flexShrink: 0, alignItems: { xs: "flex-end", sm: "center" } }}>{acao}</Stack>
      </Stack>
    </Card>
  );
}
