import type { Metadata } from "next";

import { PaginaDeConfiguracoes } from "@/features/ajustes/pagina-de-configuracoes";

export const metadata: Metadata = { title: "Configurações" };

export default function PaginaDeConfiguracoesRota() {
  return <PaginaDeConfiguracoes />;
}
