import type { MetadataRoute } from "next";

/**
 * A web (gestao.promomind.app) é a área logada: nenhum buscador deve indexá-la. O site público (promomind.app) é quem tem
 * `robots.txt` e `sitemap.xml` de verdade (`apps/site/app/robots.ts`).
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
