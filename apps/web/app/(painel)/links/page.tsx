import type { Metadata } from "next";

import { PaginaDeLinks } from "@/features/links/pagina-de-links";

export const metadata: Metadata = { title: "Links" };

export default function PaginaDeLinksRota() {
  return <PaginaDeLinks />;
}
