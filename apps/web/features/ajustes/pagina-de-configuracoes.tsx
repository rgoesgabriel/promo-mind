"use client";

import type { ReactNode } from "react";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import { CabecalhoDaPagina, CartaoDeSecao, LARGURA_DO_FORMULARIO } from "@/design-system";
import { ControleDoTamanhoDaLetra } from "@/features/auth/controle-do-tamanho-da-letra";
import { SeletorDeCor } from "@/features/auth/seletor-de-cor";
import { SeletorDeFonte } from "@/features/auth/seletor-de-fonte";
import { SeletorDeIdioma } from "@/features/auth/seletor-de-idioma";
import { SeletorDeTema } from "@/features/auth/seletor-de-tema";
import { rem } from "@/lib/rem";
import { useT } from "@/lib/traducao";

/** O título pequeno, em caixa alta, de cada controle. */
function Rotulo({ children }: { children: ReactNode }) {
  return (
    <Typography sx={{ fontSize: rem(11), fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: "text.secondary" }}>
      {children}
    </Typography>
  );
}

/**
 * As configurações da APLICAÇÃO: tema, idioma, cor principal, fonte e tamanho da letra.
 *
 * <p>Cada controle grava a escolha por conta própria (ver os seletores, em `features/auth`), então a página não tem botão de salvar.
 * É a escolha de COMO o produto se mostra para quem usa; quem a pessoa é fica no painel da conta, no cabeçalho.</p>
 */
export function PaginaDeConfiguracoes() {
  const t = useT();
  return (
    <Stack sx={{ maxWidth: LARGURA_DO_FORMULARIO }}>
      <CabecalhoDaPagina titulo={t("ajustes.titulo")} descricao={t("ajustes.descricao")} />
      <CartaoDeSecao>
        <Stack spacing={3}>
          <Stack spacing={1}>
            <Rotulo>{t("conta.tema")}</Rotulo>
            <SeletorDeTema />
          </Stack>
          <Stack spacing={1}>
            <Rotulo>{t("conta.idioma")}</Rotulo>
            <SeletorDeIdioma />
          </Stack>
          <SeletorDeCor />
          <SeletorDeFonte />
          <ControleDoTamanhoDaLetra />
        </Stack>
      </CartaoDeSecao>
    </Stack>
  );
}
