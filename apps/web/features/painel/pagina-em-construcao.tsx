"use client";

import type { ReactNode } from "react";
import Card from "@mui/material/Card";

import { CabecalhoDaPagina, EstadoVazio } from "@/design-system";

/**
 * Uma tela do menu que ainda não tem conteúdo: o cabeçalho de sempre e o estado vazio.
 *
 * <p>Existe para o menu inteiro já levar a algum lugar com a forma final (título, descrição, quadro), e para a primeira tela real
 * trocar só o miolo, sem mexer na rota nem no cabeçalho. Quando uma tela ganhar conteúdo, ela sai daqui e vira uma feature própria.</p>
 */
export function PaginaEmConstrucao({
  titulo,
  descricao,
  vazioTitulo,
  vazioDescricao,
  icone,
}: {
  titulo: string;
  descricao: string;
  vazioTitulo: string;
  vazioDescricao: string;
  icone: ReactNode;
}) {
  return (
    <>
      <CabecalhoDaPagina titulo={titulo} descricao={descricao} />
      <Card>
        <EstadoVazio icone={icone} titulo={vazioTitulo} descricao={vazioDescricao} />
      </Card>
    </>
  );
}
