import { TelaDeEntrada } from "@/features/auth/tela-de-entrada";
import { destinoSeguro } from "@/lib/portao";

/**
 * A rota base: a entrada.
 *
 * <p>É uma página de SERVIDOR só para decidir uma coisa antes do primeiro desenho: para onde a pessoa volta depois de
 * entrar (o `de` do endereço, que passa por `destinoSeguro`: um link de e-mail ou de WhatsApp pode trazer qualquer coisa
 * ali). O formulário em si é `TelaDeEntrada`, no navegador.</p>
 *
 * <p>Quem já tem sessão nem chega a ver esta página: o `proxy.ts` o manda ao `de` (ou à página inicial).</p>
 */
export default async function PaginaDeEntrada({ searchParams }: { searchParams: Promise<{ de?: string | string[] }> }) {
  const { de } = await searchParams;
  const destino = destinoSeguro(Array.isArray(de) ? de[0] : de);

  return <TelaDeEntrada destino={destino} />;
}
