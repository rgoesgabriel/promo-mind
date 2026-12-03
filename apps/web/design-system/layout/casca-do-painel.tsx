"use client";

import type { ReactNode } from "react";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { radius } from "@promomind/design-tokens";

import { rem } from "@/lib/rem";
import { useT } from "@/lib/traducao";

import { LARGURA_DO_CONTEUDO } from "../components/larguras";
import { LogoPromoMind } from "./logo-promomind";
import { MenuDoUsuario } from "./menu-do-usuario";
import { itemAtivo } from "./item-ativo";
import { NAVEGACAO, type ItemDeNavegacao } from "./navegacao";

export const ALTURA_DO_CABECALHO = 64;

/**
 * Uma aba do menu do cabeçalho: ícone e nome lado a lado, e uma linha embaixo na que está ativa.
 *
 * <p>A aba ativa se diz de três jeitos juntos, e não só pela cor: o ícone PREENCHIDO (as outras têm só o traço), o nome mais pesado e a
 * linha na cor da marca. Cor sozinha não basta para quem não a distingue, e numa lista de quatro itens ninguém deveria precisar
 * comparar tons para saber onde está.</p>
 */
function AbaDoMenu({ item, ativo }: { item: ItemDeNavegacao; ativo: boolean }) {
  const t = useT();
  const Icone = item.icone;
  return (
    <ButtonBase
      component={NextLink}
      href={item.href}
      aria-current={ativo ? "page" : undefined}
      sx={{
        position: "relative",
        flexShrink: 0,
        gap: 1,
        height: 40,
        px: 1.5,
        borderRadius: `${radius[2]}px`,
        color: "text.primary",
        fontSize: rem(15),
        fontWeight: ativo ? 700 : 500,
        transition: "background-color .15s",
        "&:hover": { bgcolor: "action.hover" },
        // A linha da aba ativa desce até a borda do cabeçalho, para a aba "sentar" nela.
        "&::after": {
          content: '""',
          position: "absolute",
          left: 12,
          right: 12,
          bottom: { xs: -9, md: -12 },
          height: 2,
          borderRadius: 1,
          bgcolor: ativo ? "marca.main" : "transparent",
        },
      }}
    >
      <Icone size={22} weight={ativo ? "fill" : "regular"} aria-hidden />
      <Typography component="span" sx={{ font: "inherit", whiteSpace: "nowrap" }}>
        {t(item.chave)}
      </Typography>
    </ButtonBase>
  );
}

/**
 * A casca de todo o painel: o cabeçalho com a marca, o menu e a conta, e o conteúdo embaixo.
 *
 * <p><b>O menu mora no cabeçalho, e não numa barra lateral.</b> São poucos destinos (quatro) e as telas pedem largura: um menu
 * lateral cobraria uma coluna fixa para sempre, e as grades de ofertas e as tabelas passam a vida precisando dela.</p>
 *
 * <p>No desktop, marca, menu e conta ficam numa linha só. Abaixo de `md` o menu desce para uma segunda linha, de largura
 * inteira e rolável para o lado, e a marca e a conta ficam na primeira: é o menu que se adapta à tela, e não a tela que perde
 * destinos. A decisão é toda de CSS (e não de `useMediaQuery`), para o primeiro quadro não piscar na ordem errada.</p>
 *
 * <p>O cabeçalho é sólido e fica grudado no topo: o conteúdo (uma grade longa de ofertas) rola por baixo dele.</p>
 */
export function CascaDoPainel({ children }: { children: ReactNode }) {
  const t = useT();
  const pathname = usePathname();

  return (
    <Box sx={{ minHeight: "100dvh", bgcolor: "background.default" }}>
      {/*
        O atalho de quem navega por teclado.
        <p>Antes do conteúdo há o cabeçalho inteiro: a marca, quatro abas e a conta. Sem isto, chegar ao primeiro campo
        de uma tela custa meia dúzia de Tabs, TODA VEZ que se troca de página. Ele só aparece quando recebe foco, então
        para quem usa o mouse ele não existe.</p>
      */}
      <Box
        component="a"
        href="#conteudo"
        sx={{
          position: "fixed",
          top: 8,
          left: 8,
          zIndex: 1400,
          px: 2,
          py: 1,
          borderRadius: 1,
          bgcolor: "background.paper",
          border: "1px solid",
          borderColor: "divider",
          textDecoration: "none",
          color: "text.primary",
          fontSize: rem(14),
          fontWeight: 600,
          // Fora da tela até receber foco. `display: none` não serve: elemento escondido
          // assim sai da ordem de tabulação e o atalho nunca poderia ser alcançado.
          transform: "translateY(-200%)",
          "&:focus": { transform: "translateY(0)" },
        }}
      >
        {t("nav.pularParaOConteudo")}
      </Box>

      <Box
        component="header"
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 5,
          bgcolor: "background.paper",
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Box
          sx={{
            maxWidth: LARGURA_DO_CONTEUDO,
            mx: "auto",
            minHeight: ALTURA_DO_CABECALHO,
            px: { xs: 2, sm: 3, lg: 4 },
            display: "flex",
            alignItems: "center",
            flexWrap: { xs: "wrap", md: "nowrap" },
            columnGap: { xs: 1, md: 4 },
            rowGap: 0.5,
            py: { xs: 1, md: 0 },
          }}
        >
          <Box component={NextLink} href="/" aria-label="PromoMind" sx={{ display: "flex", alignItems: "center", flexShrink: 0, order: 1, textDecoration: "none" }}>
            <LogoPromoMind altura={34} />
          </Box>

          <Box
            component="nav"
            aria-label={t("nav.menuPrincipal")}
            sx={{
              order: { xs: 3, md: 2 },
              flex: { xs: "1 0 100%", md: "1 1 auto" },
              minWidth: 0,
              // No celular as abas rolam para o lado em vez de quebrar linha ou sumir.
              overflowX: "auto",
              scrollbarWidth: "none",
              "&::-webkit-scrollbar": { display: "none" },
              // A linha da aba ativa desce até a borda do cabeçalho, passando da altura da caixa: sem espaço em volta, o `overflow` a cortaria.
              // O recuo (padding) dá o espaço e a margem negativa o devolve, para o menu não crescer.
              pt: { md: "12px" },
              pb: { xs: "10px", md: "12px" },
              mt: { md: "-12px" },
              mb: { xs: "-10px", md: "-12px" },
            }}
          >
            <Stack component="ul" direction="row" spacing={0.5} sx={{ listStyle: "none", m: 0, p: 0, alignItems: "center" }}>
              {NAVEGACAO.map((item) => (
                <li key={item.href}>
                  <AbaDoMenu item={item} ativo={itemAtivo(pathname, item.href)} />
                </li>
              ))}
            </Stack>
          </Box>

          <Box sx={{ order: { xs: 2, md: 3 }, ml: "auto", flexShrink: 0 }}>
            <MenuDoUsuario />
          </Box>
        </Box>
      </Box>

      <Box
        component="main"
        id="conteudo"
        // `tabIndex={-1}` para o alvo do atalho poder RECEBER foco: sem isto o salto move
        // a rolagem mas o foco continua no cabeçalho, e o próximo Tab volta para lá.
        tabIndex={-1}
        sx={{
          px: { xs: 2, sm: 3, lg: 4 },
          pt: { xs: 3, md: 5 },
          pb: 8,
          maxWidth: LARGURA_DO_CONTEUDO,
          mx: "auto",
          outline: "none",
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
