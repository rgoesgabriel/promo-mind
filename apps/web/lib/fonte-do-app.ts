import { criarPreferencia } from "./preferencia-visual";

/**
 * A LETRA da web, escolhida em "Sua conta": as mesmas cinco do aplicativo, com a Fredoka de padrão (como no app).
 *
 * <p>A troca vale para a web inteira: o tema lê `--fonte-do-app`, e `globals.css` aponta essa variável para a letra do
 * `data-fonte` do `<html>`. Sem atributo vale a Fredoka. A letra da marca (a imagem do logo) não muda.</p>
 */
export const FONTES = ["fredoka", "inter", "nunito", "atkinson", "sistema"] as const;
export type FonteId = (typeof FONTES)[number];

/** A família CSS de cada letra, para o card mostrar a amostra na própria letra. */
export const FAMILIA_CSS: Record<FonteId, string> = {
  fredoka: "var(--font-fredoka), system-ui, sans-serif",
  inter: "var(--font-inter), system-ui, sans-serif",
  nunito: "var(--font-nunito), system-ui, sans-serif",
  atkinson: "var(--font-atkinson), system-ui, sans-serif",
  sistema: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
};

const preferencia = criarPreferencia<FonteId>({ chave: "promomind.fonte", padrao: "fredoka", validos: FONTES, atributo: "fonte" });
export const useFonteDoApp = preferencia.useValor;
export const definirFonteDoApp = preferencia.definir;
