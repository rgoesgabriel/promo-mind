"use client";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

/**
 * A marca: o símbolo (etiqueta de preço com uma faísca, a promoção e a ideia que a acha) e o nome.
 *
 * <p><b>O símbolo é a ARTE APROVADA</b> (`public/marca/origem/simbolo.png`, de onde `pnpm icones` tira o ícone do site e o favicon): o logo do
 * app e o da aba do navegador são a mesma imagem. Usa-se o PNG de 192 px, que fica nítido até uns 90 px de altura em tela de alta densidade.</p>
 *
 * <p><b>O nome continua sendo TEXTO</b>, e não a imagem do logo horizontal, porque assim ele acompanha o tema (escuro no claro, branco no
 * escuro) e a fonte escolhida em Configurações, sem um arquivo para cada combinação. O logo horizontal pronto (`public/marca/logo-horizontal*.png`)
 * é para fora do app: e-mail, apresentação, loja.</p>
 *
 * @param altura a altura do símbolo em pixels; o nome acompanha.
 * @param somenteSelo mostra só o símbolo (a marca compacta, quando o espaço é curto).
 * @param sobreFundoColorido o nome vira branco: para a marca sobre o painel colorido da entrada, onde a cor de texto do tema (escura no tema claro) não se leria.
 */
export function LogoPromoMind({
  altura = 36,
  somenteSelo = false,
  sobreFundoColorido = false,
}: {
  altura?: number;
  somenteSelo?: boolean;
  sobreFundoColorido?: boolean;
}) {
  return (
    <Box
      role="img"
      aria-label="PromoMind"
      sx={{ display: "inline-flex", alignItems: "center", gap: `${Math.round(altura * 0.3)}px`, flexShrink: 0 }}
    >
      {/* `alt` vazio: o nome acessível é o do contêiner, e a imagem é só decoração dentro dele. */}
      <Box component="img" src="/marca/icon-192.png" alt="" width={altura} height={altura} draggable={false} sx={{ display: "block", flexShrink: 0 }} />
      {somenteSelo ? null : (
        <Typography
          aria-hidden
          component="span"
          sx={{ fontSize: `${(altura * 0.56) / 16}rem`, fontWeight: 800, letterSpacing: -0.5, lineHeight: 1, color: sobreFundoColorido ? "#FFFFFF" : "text.primary" }}
        >
          Promo
          <Box component="span" sx={{ color: sobreFundoColorido ? "primary.light" : "tinta.primary" }}>
            Mind
          </Box>
        </Typography>
      )}
    </Box>
  );
}
