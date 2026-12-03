"use client";

import { LinkIcon } from "@phosphor-icons/react";

import { PaginaEmConstrucao } from "@/features/painel/pagina-em-construcao";
import { useT } from "@/lib/traducao";

/** Os links curtos criados a partir das ofertas. Sem conteúdo ainda: ver `PaginaEmConstrucao`. */
export function PaginaDeLinks() {
  const t = useT();
  return (
    <PaginaEmConstrucao
      titulo={t("links.titulo")}
      descricao={t("links.descricao")}
      vazioTitulo={t("links.vazioTitulo")}
      vazioDescricao={t("links.vazioDescricao")}
      icone={<LinkIcon size={48} aria-hidden />}
    />
  );
}
