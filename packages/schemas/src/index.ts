import { z } from "zod";

// Schemas de domínio compartilhados entre as frentes.
// Fonte única de verdade: validam formulário, tipam dados e podem validar a API.

/**
 * Tradução das mensagens de validação. Os schemas são fábricas que recebem um `t(chave)`
 * (react-i18next) e emitem as mensagens já traduzidas; sem `t`, caem no texto pt-BR padrão
 * (chaves em `formErrors.*` no pacote i18n). Assim o pacote segue agnóstico de framework e
 * as mensagens acompanham o idioma da interface.
 */
export type Translate = (key: string) => string;

const PT_FALLBACK: Record<string, string> = {
  "formErrors.usernameRequired": "Informe o seu usuário",
  "formErrors.passwordRequired": "Informe a sua senha",
  "formErrors.max64": "No máximo 64 caracteres",
  "formErrors.max128": "No máximo 128 caracteres",
};

const defaultTranslate: Translate = (key) => PT_FALLBACK[key] ?? key;

/** Limites que o backend também aplica (ver `LoginEndpoint.Validator`). */
export const LIMITE_DO_USUARIO = 64;
export const LIMITE_DA_SENHA = 128;

/**
 * O login: usuário e senha, e nada mais (sem código por e-mail ou SMS, sem login social).
 *
 * <p>O usuário é cortado (`trim`) porque um espaço colado junto do nome é o erro mais comum
 * e o mais difícil de enxergar. A senha NÃO é cortada: espaço nas pontas pode ser parte
 * dela.</p>
 */
export const loginSchema = (t: Translate = defaultTranslate) =>
  z.object({
    username: z
      .string()
      .trim()
      .min(1, t("formErrors.usernameRequired"))
      .max(LIMITE_DO_USUARIO, t("formErrors.max64")),
    password: z
      .string()
      .min(1, t("formErrors.passwordRequired"))
      .max(LIMITE_DA_SENHA, t("formErrors.max128")),
  });

export type LoginInput = z.infer<ReturnType<typeof loginSchema>>;
