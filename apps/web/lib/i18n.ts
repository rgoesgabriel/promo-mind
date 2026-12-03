"use client";

import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { defaultNS, fallbackLng, namespaces, resources, supportedLngs } from "@promomind/i18n";

import { CHAVE_IDIOMA } from "./chaves";

/**
 * i18next da web, com os recursos de `@promomind/i18n`.
 *
 * A web nasce em pt-BR, mas nasce traduzida: nenhuma tela escreve texto solto. Todo rótulo
 * novo entra no pacote, nos dois idiomas. Ver docs/arquitetura.md.
 */
if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources,
    lng: fallbackLng,
    fallbackLng,
    defaultNS,
    ns: [...namespaces],
    supportedLngs: [...supportedLngs],
    interpolation: { escapeValue: false },
    returnNull: false,
  });
}

/**
 * O idioma escolhido, aplicado antes da primeira tela.
 *
 * <p>Só no navegador: no servidor não há preferência de pessoa nenhuma, e ler armazenamento
 * lá quebraria a renderização. Quem GRAVA a escolha é o painel da conta (`lib/idioma`);
 * aqui só a lemos, porque aquele módulo depende deste e o contrário faria um ciclo.</p>
 */
if (typeof window !== "undefined") {
  try {
    const salvo = localStorage.getItem(CHAVE_IDIOMA);
    if (salvo && salvo !== i18n.language && supportedLngs.includes(salvo as never)) {
      void i18n.changeLanguage(salvo);
    }
  } catch {
    // Armazenamento bloqueado: fica o idioma padrão.
  }
}

export default i18n;
