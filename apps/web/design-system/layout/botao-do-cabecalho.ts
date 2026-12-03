/**
 * O desenho dos botões de ícone do cabeçalho (o sino e a engrenagem): um círculo de 44 px com fundo, e dentro dele o ícone PREENCHIDO (`weight="fill"`) de 22 px.
 * O fundo é o que os separa do avatar e do resto da barra, e é o que faz o ícone parecer um botão e não um desenho solto no canto. Um lugar só, para os dois
 * não se afastarem.
 */
export const BOTAO_DO_CABECALHO = {
  width: 44,
  height: 44,
  bgcolor: "action.hover",
  color: "text.primary",
  "&:hover": { bgcolor: "action.selected" },
} as const;

/** O tamanho do ícone dentro do botão do cabeçalho. */
export const TAMANHO_DO_ICONE_DO_CABECALHO = 22;
