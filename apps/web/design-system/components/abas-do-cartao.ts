import { rem } from "@/lib/rem";

/** A altura da faixa de abas de um card: a do topo do perfil e a das abas do Jogar (Grupos e Amistosos). */
export const ALTURA_DA_FAIXA_DE_ABAS = 56;

/**
 * O `sx` das `Tabs` de uma faixa de abas dentro de um card: só o nome (sem ícone) e um traço sob a ativa, na cor do texto (branco no escuro), e não na cor principal.
 * É o mesmo desenho no perfil e no Jogar, por isso mora aqui.
 */
export const ABAS_DO_CARTAO = {
  minHeight: ALTURA_DA_FAIXA_DE_ABAS,
  minWidth: 0,
  "& .MuiTabs-indicator": { height: 3, borderRadius: "3px 3px 0 0", bgcolor: "text.primary" },
} as const;

/** O `sx` de cada `Tab` da faixa. No celular o respiro é menor, para as abas caberem. */
export const ABA_DO_CARTAO = {
  minHeight: ALTURA_DA_FAIXA_DE_ABAS,
  minWidth: 0,
  fontSize: { xs: rem(14), sm: rem(15) },
  px: { xs: 1.5, sm: 2.5 },
  color: "text.secondary",
  "&.Mui-selected": { color: "text.primary" },
} as const;
