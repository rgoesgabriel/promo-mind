"use client";

import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import { rem } from "@/lib/rem";
import { useT } from "@/lib/traducao";

/**
 * Os quatro estados que TODA tela tem que tratar: carregando, vazio, erro e sem permissão.
 *
 * <p>Eles moram juntos de propósito. Quando cada tela inventa o seu, o vazio de uma vira um
 * texto cinza no canto e o da outra vira meia tela de ilustração, e a pessoa nunca aprende
 * a ler o produto. Aqui a forma é uma só, e o que muda é a frase.</p>
 *
 * <p>Nenhum deles é um spinner no meio do nada. Carregando mostra o ESQUELETO do conteúdo
 * que vem, porque a tela não "pisca" quando o dado chega; e vazio sempre oferece a ação que
 * o preenche, senão é um beco.</p>
 */

export function EstadoVazio({
  titulo,
  descricao,
  acao,
  icone,
}: {
  titulo: string;
  descricao?: string;
  acao?: ReactNode;
  icone?: ReactNode;
}) {
  return (
    <Stack
      spacing={2}
      sx={{ alignItems: "center", textAlign: "center", py: 8, px: 3 }}
    >
      {/* O ícone do estado vazio é ilustração: o título e a descrição embaixo dizem tudo
          o que ele diz. Por isso fica no tom mais apagado da paleta, que serve a enfeite e
          não a conteúdo. */}
      {icone ? (
        <Box sx={{ color: "text.disabled", fontSize: rem(48), lineHeight: 1 }}>
          {icone}
        </Box>
      ) : null}
      <Typography variant="h6">{titulo}</Typography>
      {descricao ? (
        <Typography sx={{ color: "text.secondary", maxWidth: 420 }}>
          {descricao}
        </Typography>
      ) : null}
      {acao}
    </Stack>
  );
}

/*
 * Os textos de reserva saem do valor padrão do parâmetro e vêm para dentro do corpo: o
 * padrão é avaliado na assinatura, onde não se pode chamar um hook, e `t` é um hook.
 */
export function EstadoDeErro({
  titulo,
  descricao,
  onTentarDeNovo,
}: {
  titulo?: string;
  descricao?: string;
  onTentarDeNovo?: () => void;
}) {
  const t = useT();
  return (
    <Stack
      spacing={2}
      sx={{ alignItems: "center", textAlign: "center", py: 8, px: 3 }}
    >
      <Typography variant="h6" sx={{ color: "tinta.danger" }}>
        {titulo ?? t("estados.erroTitulo")}
      </Typography>
      {/* A mensagem do servidor aparece: "algo deu errado" não ajuda ninguém a decidir se
          tenta de novo ou se chama alguém. */}
      {descricao ? (
        <Typography sx={{ color: "text.secondary", maxWidth: 420 }}>
          {descricao}
        </Typography>
      ) : null}
      {onTentarDeNovo ? (
        <Button variant="outlined" onClick={onTentarDeNovo}>
          {t("acoes.tentarDeNovo")}
        </Button>
      ) : null}
    </Stack>
  );
}

export function SemPermissao({
  titulo,
  descricao,
}: {
  titulo?: string;
  descricao?: string;
}) {
  const t = useT();
  return (
    <EstadoVazio
      titulo={titulo ?? t("estados.semPermissaoTitulo")}
      descricao={descricao ?? t("estados.semPermissaoDescricao")}
    />
  );
}

/** Esqueleto com a FORMA do conteúdo: linhas de uma lista. */
export function EsqueletoDeLista({
  linhas = 5,
  altura = 64,
}: {
  linhas?: number;
  altura?: number;
}) {
  return (
    <Stack spacing={1.5} sx={{ py: 1 }}>
      {Array.from({ length: linhas }).map((_, i) => (
        <Skeleton key={i} variant="rounded" height={altura} />
      ))}
    </Stack>
  );
}

/** Esqueleto com a forma de um bloco de cartões. */
export function EsqueletoDeCartoes({
  quantidade = 4,
  altura = 132,
}: {
  quantidade?: number;
  altura?: number;
}) {
  return (
    <Box
      sx={{
        display: "grid",
        gap: 2,
        gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", lg: "repeat(4, 1fr)" },
      }}
    >
      {Array.from({ length: quantidade }).map((_, i) => (
        <Skeleton key={i} variant="rounded" height={altura} />
      ))}
    </Box>
  );
}
