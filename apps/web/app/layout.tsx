import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Fredoka, Inter, Nunito } from "next/font/google";
import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";

import { Providers } from "./providers";
import "./globals.css";

/**
 * A letra da web é a Fredoka, servida do nosso próprio domínio pelo `next/font`: é fonte variável, então um arquivo só cobre do regular ao
 * negrito, e o Next reserva o espaço dela antes de pintar, o que evita o pulo de layout quando a fonte chega.
 *
 * <p>As outras quatro que a pessoa pode escolher em Configurações (Inter, Nunito, Atkinson Hyperlegible e a do sistema) são
 * `preload: false`: quem não escolheu nenhuma não paga o download delas; o navegador só busca o arquivo da letra que o CSS
 * passa a usar.</p>
 */
const fredoka = Fredoka({ variable: "--font-fredoka", subsets: ["latin"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], preload: false });
const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"], preload: false });
const atkinson = Atkinson_Hyperlegible_Next({ variable: "--font-atkinson", subsets: ["latin"], preload: false });

const DESCRICAO = "PromoMind: encontre as melhores ofertas, crie links curtos e compartilhe com um clique.";

/**
 * O título da aba fica em português, e é uma limitação declarada.
 *
 * <p>Isto roda no SERVIDOR, e no servidor não há pessoa nenhuma: o idioma escolhido mora no
 * navegador de quem está olhando, e o `metadata` é resolvido antes de qualquer código de
 * cliente rodar. Para traduzi-lo, a escolha precisaria viajar num cookie, que é o que
 * também resolveria o `lang` do `<html>` logo abaixo.</p>
 */
export const metadata: Metadata = {
  title: { default: "PromoMind", template: "%s · PromoMind" },
  description: DESCRICAO,
  // `||` e não `??`: o Dockerfile declara a variável como "" quando ninguém a passa, e `new URL("")` derruba o `next build` inteiro.
  metadataBase: new URL(process.env.NEXT_PUBLIC_WEB_URL || "http://localhost:3000"),
  // É um painel de trabalho, logado: nada dele deve aparecer na busca, nem a tela de login.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${fredoka.variable} ${inter.variable} ${nunito.variable} ${atkinson.variable}`} suppressHydrationWarning>
      <body suppressHydrationWarning>
        {/* Aplica a classe do tema ANTES da primeira pintura: sem isto, quem usa o tema
            escuro vê um flash branco a cada recarga. */}
        <InitColorSchemeScript attribute="class" />

        {/*
          O tamanho da letra, a fonte e a cor principal, pelo mesmo motivo e no mesmo momento.

          <p>A preferência mora no navegador, e o servidor não a alcança: a marcação chega
          sempre com o padrão. Sem esta linha rodando antes da pintura, quem escolheu 20px
          veria a tela nascer em 16 e saltar de tamanho um quadro depois — a cada
          navegação.</p>

          <p>É um script solto, e não um efeito de React, exatamente por isso: efeito roda
          depois de pintar. A letra e a cor vão para o `<html>` (`data-fonte` e `data-cor`, que o
          `globals.css` traduz em variáveis).</p>
        */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("promomind.tamanho-da-letra");if(t){var n=Math.min(20,Math.max(12,Math.round(Number(t))));if(n)document.documentElement.style.fontSize=n+"px"}var f=localStorage.getItem("promomind.fonte");if(f&&/^[a-z]+$/.test(f))document.documentElement.dataset.fonte=f;var c=localStorage.getItem("promomind.cor-principal");if(c&&/^[a-z]+$/.test(c))document.documentElement.dataset.cor=c}catch(e){}`,
          }}
        />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
