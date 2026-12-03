"use client";

import type { ReactNode } from "react";
import Box from "@mui/material/Box";

import { LARGURA_DO_FORMULARIO } from "./larguras";

/**
 * A coluna de uma tela de FORMULÁRIO (criar, editar, lançar, excluir, ordenar): estreita (`LARGURA_DO_FORMULARIO`) e SEMPRE no meio do conteúdo, com o cabeçalho da página
 * dentro dela (o título e o corpo alinham pela mesma borda).
 *
 * <p>É o único jeito de estreitar uma tela. Tela de conteúdo não usa nada: a casca já a limita a `LARGURA_DO_CONTEUDO`. Os dois padrões estão em `larguras.ts`.</p>
 */
export function ColunaDeFormulario({ children }: { children: ReactNode }) {
  return <Box sx={{ width: "100%", maxWidth: LARGURA_DO_FORMULARIO, mx: "auto" }}>{children}</Box>;
}
