import { TAMANHO_PADRAO } from "./tamanho-da-letra";

/**
 * Pixels do desenho → `rem`.
 *
 * <p>Todo tamanho de letra da web passa por aqui. `rem` se mede pelo elemento raiz, e é isso
 * que faz o controle de tamanho da letra reescalar a tela inteira mudando uma linha — ver
 * `tamanho-da-letra.ts`. Um `fontSize: 14` solto em qualquer `sx` fica para trás e vira um
 * texto que não obedece à escolha da pessoa.</p>
 *
 * <p>A conversão usa o tamanho PADRÃO como base, e não o escolhido: `rem` já é relativo, e
 * dividir de novo pelo valor corrente aplicaria a escala duas vezes.</p>
 */
export function rem(px: number): string {
  return `${px / TAMANHO_PADRAO}rem`;
}
