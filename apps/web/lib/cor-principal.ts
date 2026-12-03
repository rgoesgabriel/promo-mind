import { criarPreferencia } from "./preferencia-visual";

/**
 * A COR PRINCIPAL da web, escolhida em "Sua conta" (as mesmas do aplicativo).
 *
 * <p>`padrao` é o violeta da web. As outras trocam `palette.primary` (botões, links, item ativo do menu) em `globals.css`,
 * com um tom por tema (escuro no claro e claro no escuro, para o contraste de texto ficar legível nos dois). A tabela das
 * cores mora lá; aqui só o id e a amostra do botão da escolha.</p>
 */
export const CORES = ["padrao", "verde", "roxo", "coral"] as const;
export type CorId = (typeof CORES)[number];

/** A bolinha de cada cor, por tema (a mesma que o `globals.css` aplica como `primary.main`). */
export const AMOSTRA_DA_COR: Record<CorId, { light: string; dark: string }> = {
  padrao: { light: "#7C5CE0", dark: "#7C5CE0" },
  verde: { light: "#0B7268", dark: "#5FDDD1" },
  roxo: { light: "#6E4FD6", dark: "#A78BFA" },
  coral: { light: "#BC3C1B", dark: "#FFB199" },
};

const preferencia = criarPreferencia<CorId>({ chave: "promomind.cor-principal", padrao: "padrao", validos: CORES, atributo: "cor" });
export const useCorPrincipal = preferencia.useValor;
export const definirCorPrincipal = preferencia.definir;
