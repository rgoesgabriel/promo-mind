/**
 * As cores da marca PromoMind.
 *
 * <p>O DESENHO da marca (o símbolo e o logo) é a arte aprovada em `apps/web/public/marca/origem/`, de onde `pnpm icones` gera o favicon e os
 * ícones. O que mora aqui são as cores, para a interface usar as mesmas do símbolo: a rampa `primary` da web (`apps/web/app/paleta.ts`) lê os
 * três passos do meio DAQUI. Mudar a cor principal da marca é mudar aqui.</p>
 *
 * <p>Sem framework e sem dependência, de propósito.</p>
 */
export const MARCA = {
  /** As três cores do degradê do símbolo: do canto claro ao canto escuro. */
  cores: { claro: "#B9A6F2", principal: "#7C5CE0", escuro: "#5538B0" },
} as const;
