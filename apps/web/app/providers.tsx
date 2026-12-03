"use client";

import { useState, type ReactNode } from "react";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { QueryClientProvider } from "@tanstack/react-query";
import { I18nextProvider } from "react-i18next";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { enUS, ptBR } from "date-fns/locale";

import { ProvedorDeAvisos } from "@/design-system";
import { ProvedorDeSessao } from "@/features/auth/provedor-de-sessao";
import i18n from "@/lib/i18n";
import { useIdioma } from "@/lib/idioma";
import { criarQueryClient } from "@/lib/query-client";
import { theme } from "./theme";

/**
 * Tudo o que a árvore precisa, numa ordem só.
 *
 * <p>O `QueryClient` é criado dentro de um `useState` de propósito: em módulo, ele viraria
 * um cliente único compartilhado por TODAS as requisições do servidor, e o cache de uma
 * pessoa apareceria para a próxima. Dentro do estado, cada aba tem o seu.</p>
 */
/**
 * O calendário fala o idioma de quem está olhando.
 *
 * <p>Nomes de mês, a ordem de dia e mês no campo e o primeiro dia da semana saem daqui, e
 * não de cada campo de data. O idioma vem do `useIdioma`, o mesmo do `useT` — então trocar
 * de idioma troca o calendário junto, sem recarregar a página.</p>
 */
const CALENDARIO = { "pt-BR": ptBR, en: enUS, es: ptBR } as const;

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(criarQueryClient);
  const idioma = useIdioma();

  return (
    <AppRouterCacheProvider options={{ key: "mui" }}>
      <ThemeProvider theme={theme} defaultMode="system">
        <CssBaseline />
        <QueryClientProvider client={queryClient}>
          <LocalizationProvider
            dateAdapter={AdapterDateFns}
            adapterLocale={CALENDARIO[idioma]}
          >
            <I18nextProvider i18n={i18n}>
              <ProvedorDeAvisos>
                <ProvedorDeSessao>{children}</ProvedorDeSessao>
              </ProvedorDeAvisos>
            </I18nextProvider>
          </LocalizationProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
