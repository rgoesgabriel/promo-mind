"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import { TagIcon } from "@phosphor-icons/react";

import { CabecalhoDaPagina, EstadoVazio } from "@/design-system";
import { useT } from "@/lib/traducao";

import { FILTROS_PADRAO, type FiltrosDeOfertas as Filtros } from "./filtros";
import { FiltrosDeOfertas } from "./filtros-de-ofertas";

/**
 * O Deal Finder: o painel de filtros à esquerda e, à direita, a grade de ofertas.
 *
 * <p>O catálogo de ofertas ainda não existe no backend, então a grade mostra o estado vazio. O painel de filtros já é de verdade
 * (controlado, com a contagem de filtros ligados), e o formato dos filtros (`Filtros`) é o que vira a consulta quando a API chegar.
 * Cada oferta, na grade, terá a foto, as etiquetas (relâmpago, cupom, código), o preço, o desconto e as ações de criar o link e de gerar a postagem.</p>
 *
 * <p>Abaixo de `md` o painel vem ACIMA da grade, em largura inteira; de `md` para cima ele é uma coluna fixa que acompanha a rolagem.</p>
 */
export function PaginaDoDealFinder() {
  const t = useT();
  const [filtros, setFiltros] = useState<Filtros>(FILTROS_PADRAO);

  return (
    <>
      <CabecalhoDaPagina titulo={t("dealFinder.titulo")} descricao={t("dealFinder.descricao")} />

      <Box
        sx={{
          display: "grid",
          gap: 3,
          gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(280px, 340px) minmax(0, 1fr)" },
          alignItems: "start",
        }}
      >
        <Box sx={{ position: { md: "sticky" }, top: { md: 88 } }}>
          <FiltrosDeOfertas filtros={filtros} aoMudar={setFiltros} />
        </Box>

        <Card component="section" aria-label={t("dealFinder.titulo")}>
          <EstadoVazio
            icone={<TagIcon size={48} aria-hidden />}
            titulo={t("dealFinder.vazioTitulo")}
            descricao={t("dealFinder.vazioDescricao")}
          />
        </Card>
      </Box>
    </>
  );
}
