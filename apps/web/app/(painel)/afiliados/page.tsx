import type { Metadata } from "next";

import { PaginaDeAfiliados } from "@/features/afiliados/pagina-de-afiliados";

export const metadata: Metadata = { title: "Afiliados" };

export default function PaginaDeAfiliadosRota() {
  return <PaginaDeAfiliados />;
}
