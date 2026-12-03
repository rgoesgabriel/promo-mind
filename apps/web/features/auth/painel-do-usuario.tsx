"use client";

import NextLink from "next/link";
import { useRouter } from "next/navigation";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import ListItemButton from "@mui/material/ListItemButton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { GearSixIcon, SignOutIcon, XIcon } from "@phosphor-icons/react";
import { radius } from "@promomind/design-tokens";

import { useSessaoStore } from "@/features/auth/sessao-store";
import { useMe } from "@/features/auth/use-me";
import { rem } from "@/lib/rem";
import { useT } from "@/lib/traducao";

const LARGURA = 340;

/**
 * A conta, num painel lateral: quem é você, o caminho para as configurações e a porta de saída.
 *
 * <p>O desenho segue a ordem em que a pessoa procura: primeiro o fechar (à esquerda, onde o polegar e o olho voltam), depois
 * quem está logado, e o sair fixo no rodapé, fora da rolagem, porque sair é a ação que não se procura duas vezes.</p>
 *
 * <p>As preferências da APLICAÇÃO (tema, idioma, cor, fonte e tamanho da letra) moram na página Configurações: a conta diz
 * QUEM você é, e aquilo diz COMO o produto se mostra para você.</p>
 */
export function PainelDoUsuario({ aberto, onFechar }: { aberto: boolean; onFechar: () => void }) {
  const router = useRouter();
  const t = useT();
  const { data: eu } = useMe();
  const sair = useSessaoStore((s) => s.sair);

  const nome = eu?.name ?? eu?.username ?? t("conta.titulo");

  async function encerrar() {
    onFechar();
    await sair();
    router.replace("/");
  }

  return (
    <Drawer anchor="right" open={aberto} onClose={onFechar} slotProps={{ paper: { sx: { width: LARGURA, maxWidth: "100vw" } } }}>
      <Stack sx={{ height: "100%" }} role="dialog" aria-label={t("conta.titulo")}>
        {/* Fechar à esquerda: é de lá que o painel veio, e é para lá que ele volta. */}
        <Box sx={{ px: 1.5, py: 1.5 }}>
          <IconButton onClick={onFechar} aria-label={t("acoes.fechar")}>
            <XIcon size={20} />
          </IconButton>
        </Box>

        <Box sx={{ flex: 1, overflowY: "auto" }}>
          {/* A identidade vem centralizada: é a única parte do painel que fala de QUEM, e não de o quê. */}
          {/* `pt`: o aro do avatar cresce para fora (`outline`) e a área rolável o cortaria no topo. */}
          <Stack spacing={1.5} sx={{ px: 3, pt: 1, pb: 3, alignItems: "center", textAlign: "center" }}>
            <Avatar sx={{ width: 96, height: 96, fontSize: rem(40), outline: "3px solid", outlineColor: "primary.main", outlineOffset: 3 }}>
              {nome.slice(0, 1).toUpperCase()}
            </Avatar>
            <Stack spacing={0.25} sx={{ minWidth: 0, width: "100%" }}>
              <Typography variant="h6" noWrap>
                {nome}
              </Typography>
              {eu?.username ? (
                <Typography variant="body2" sx={{ color: "text.secondary" }} noWrap>
                  @{eu.username}
                </Typography>
              ) : null}
            </Stack>
          </Stack>

          <Divider />

          <Stack sx={{ px: 1.5, py: 1.5 }}>
            <ListItemButton
              component={NextLink}
              href="/configuracoes"
              onClick={onFechar}
              sx={{ borderRadius: `${radius[2]}px`, gap: 1.5, minHeight: 44, px: 1.5, flexGrow: 0 }}
            >
              <GearSixIcon size={20} aria-hidden />
              <Typography sx={{ flex: 1, fontWeight: 600 }}>{t("conta.configuracoes")}</Typography>
            </ListItemButton>
          </Stack>
        </Box>

        <Divider />
        <Box sx={{ p: 2 }}>
          <Button
            fullWidth
            size="large"
            variant="outlined"
            color="inherit"
            startIcon={<SignOutIcon size={20} />}
            onClick={encerrar}
            sx={{ borderColor: "divider", color: "tinta.danger" }}
          >
            {t("conta.sair")}
          </Button>
        </Box>
      </Stack>
    </Drawer>
  );
}
