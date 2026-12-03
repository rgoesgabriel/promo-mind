"use client";

import type { ReactNode } from "react";
import NextLink from "next/link";
import Card from "@mui/material/Card";
import Stack from "@mui/material/Stack";
import type { SxProps, Theme } from "@mui/material/styles";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";

import { ABA_DO_CARTAO, ABAS_DO_CARTAO } from "./abas-do-cartao";

export type AbaDaFaixa<V extends string> = {
  valor: V;
  rotulo: ReactNode;
  /** Com `href` a aba é um LINK (o "voltar" do navegador e o endereço copiado levam à mesma aba); sem ele, a troca é só de estado (`aoMudar`). */
  href?: string;
};

/**
 * A faixa de abas da web: um card de 56 px com as abas à esquerda (só o nome, traço sob a ativa, na cor do texto) e, do outro lado, as `acoes` da página. É a mesma de
 * "Grupos", "Amistosos" e do grupo, por isso mora aqui. (O topo do perfil tem a sua DENTRO do card do banner, com o mesmo estilo de `abas-do-cartao.ts`.)
 *
 * <p>No celular as ações descem para uma linha embaixo das abas e dividem a largura; se as abas não cabem, a faixa rola de lado.</p>
 */
export function FaixaDeAbas<V extends string>({
  valor,
  abas,
  aoMudar,
  rotuloDeAcessibilidade,
  acoes,
  className,
  sx,
}: {
  valor: V;
  abas: readonly AbaDaFaixa<V>[];
  aoMudar?: (valor: V) => void;
  rotuloDeAcessibilidade: string;
  acoes?: ReactNode;
  className?: string;
  sx?: SxProps<Theme>;
}) {
  return (
    <Card
      className={className}
      sx={[
        {
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { xs: "stretch", sm: "center" },
          justifyContent: "space-between",
          columnGap: 2,
          px: { xs: 0.5, md: 3.5 },
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      <Tabs
        value={valor}
        onChange={aoMudar ? (_, v: V) => aoMudar(v) : undefined}
        variant="scrollable"
        scrollButtons={false}
        aria-label={rotuloDeAcessibilidade}
        sx={{ ...ABAS_DO_CARTAO, flexShrink: 1 }}
      >
        {abas.map((a) =>
          a.href ? (
            <Tab key={a.valor} component={NextLink} href={a.href} value={a.valor} label={a.rotulo} sx={ABA_DO_CARTAO} />
          ) : (
            <Tab key={a.valor} value={a.valor} label={a.rotulo} sx={ABA_DO_CARTAO} />
          ),
        )}
      </Tabs>
      {acoes ? (
        // No celular as ações descem para uma linha embaixo das abas e dividem a largura; se nem assim couberem, cada uma ocupa a linha.
        <Stack
          direction="row"
          sx={{ flexShrink: 0, flexWrap: "wrap", gap: { xs: 1, sm: 1.5 }, px: { xs: 1, sm: 0 }, pt: { xs: 1, sm: 0 }, pb: { xs: 1.25, sm: 0 }, "& > *": { flex: { xs: "1 1 auto", sm: "0 0 auto" } } }}
        >
          {acoes}
        </Stack>
      ) : null}
    </Card>
  );
}
