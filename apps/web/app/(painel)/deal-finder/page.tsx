import type { Metadata } from "next";

import { PaginaDoDealFinder } from "@/features/deal-finder/pagina-do-deal-finder";

export const metadata: Metadata = { title: "Deal Finder" };

export default function PaginaDoDealFinderRota() {
  return <PaginaDoDealFinder />;
}
