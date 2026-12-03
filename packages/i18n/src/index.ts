import ptBRCommon from "./locales/pt-BR/common.json";
import ptBRGestao from "./locales/pt-BR/gestao.json";
import enCommon from "./locales/en/common.json";
import enGestao from "./locales/en/gestao.json";

// Recursos de tradução compartilhados. Cada app inicializa o i18next com estes recursos.

export const supportedLngs = ["pt-BR", "en"] as const;
export type Language = (typeof supportedLngs)[number];

export const fallbackLng: Language = "pt-BR";
export const defaultNS = "common";

/**
 * Os namespaces.
 *
 * <p>`common` guarda o vocabulário pequeno e transversal (aparência, "em breve", cancelar) e
 * `gestao` guarda os textos das telas do painel. Um arquivo por frente deixa a tradução
 * AUDITÁVEL: dá para abrir o inglês ao lado do português e ver de uma vez se falta alguma
 * coisa.</p>
 */
export const namespaces = ["common", "gestao"] as const;

export const resources = {
  "pt-BR": { common: ptBRCommon, gestao: ptBRGestao },
  en: { common: enCommon, gestao: enGestao },
} as const;
