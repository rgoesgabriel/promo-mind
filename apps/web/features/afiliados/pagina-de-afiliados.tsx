"use client";

import { HandshakeIcon } from "@phosphor-icons/react";

import { PaginaEmConstrucao } from "@/features/painel/pagina-em-construcao";
import { useT } from "@/lib/traducao";

/** As contas de afiliado conectadas e as comissões. Sem conteúdo ainda: ver `PaginaEmConstrucao`. */
export function PaginaDeAfiliados() {
  const t = useT();
  return (
    <PaginaEmConstrucao
      titulo={t("afiliados.titulo")}
      descricao={t("afiliados.descricao")}
      vazioTitulo={t("afiliados.vazioTitulo")}
      vazioDescricao={t("afiliados.vazioDescricao")}
      icone={<HandshakeIcon size={48} aria-hidden />}
    />
  );
}
