import type { SxProps, Theme } from "@mui/material/styles";

import { rem } from "@/lib/rem";

/**
 * Os tamanhos dos campos, na ordem dos botões (`sizeSmall`, `sizeMedium` e `sizeLarge` do tema): `grande` é o de SEMPRE, o do formulário (59 px de altura, letra de 18, a do tema em
 * `MuiInputBase`), e é o padrão, então nenhum campo existente mudou; `medio` (48 px, letra de 16) e `pequeno` (40 px, letra de 15, a altura dos botões) são para campos de apoio,
 * como a busca e os filtros, que ficam ao lado de botões e títulos e não são a tarefa da tela. Valem para o campo de texto e para a seleção.
 */
export type TamanhoDoCampo = "pequeno" | "medio" | "grande";

/** A altura, em px, do campo `grande` (a do tema): para o que se alinha ao lado de um campo, como o botão "Buscar" do CEP. */
export const ALTURA_DO_CAMPO = 59;

/** As medidas dos tamanhos menores; o `grande` não tem: é o desenho do tema, sem nada por cima. */
const MEDIDAS: Record<Exclude<TamanhoDoCampo, "grande">, { altura: number; fonte: number }> = {
  medio: { altura: 48, fonte: 16 },
  pequeno: { altura: 40, fonte: 15 },
};

/**
 * O `sx` de um tamanho menor: altura EXATA na raiz do campo e a letra descendo do 18 do tema. O texto fica centrado na altura (o respiro vertical do grande some). No `grande`
 * devolve `undefined`: o tema vale sozinho.
 *
 * <p>`alvo` é onde mora o texto: o `input` do campo de texto (dentro de um `TextField`, de onde a raiz do campo é `.MuiOutlinedInput-root`), o `select` da seleção (onde o `Select`
 * já é a própria raiz) ou a `data` (o campo de data e hora do MUI X, que não é um `InputBase`).</p>
 */
export function sxDoTamanho(tamanho: TamanhoDoCampo, alvo: "input" | "select" | "data"): SxProps<Theme> | undefined {
  if (tamanho === "grande") return undefined;
  const { altura, fonte } = MEDIDAS[tamanho];
  if (alvo === "data") {
    // O campo de data do MUI X tem a própria base (`PickersInputBase`), com as seções da data dentro de um contêiner que leva o respiro vertical.
    return {
      "& .MuiPickersInputBase-root": { height: altura, fontSize: rem(fonte) },
      "& .MuiPickersInputBase-sectionsContainer": { paddingBlock: 0 },
    };
  }
  if (alvo === "input") {
    return {
      "& .MuiOutlinedInput-root": { height: altura },
      "& .MuiOutlinedInput-input": { boxSizing: "border-box", height: "100%", paddingBlock: 0, fontSize: rem(fonte) },
    };
  }
  return {
    height: altura,
    "& .MuiSelect-select": { boxSizing: "border-box", height: "100%", minHeight: "0 !important", paddingBlock: 0, display: "flex", alignItems: "center", fontSize: rem(fonte) },
  };
}
