"use client";

import IconButton from "@mui/material/IconButton";
import Slider from "@mui/material/Slider";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react";

import { rem } from "@/lib/rem";
import { useT } from "@/lib/traducao";
import {
  definirTamanhoDaLetra,
  TAMANHO_MAXIMO,
  TAMANHO_MINIMO,
  TAMANHO_PADRAO,
  useTamanhoDaLetra,
} from "@/lib/tamanho-da-letra";

/**
 * O tamanho da letra, com o valor sempre à vista e a volta ao padrão a um clique.
 *
 * <p>O balão do valor fica ABERTO o tempo todo, e não só enquanto se arrasta. Num controle
 * cujo efeito é a própria tela mudando de tamanho, o número é a segunda leitura — a
 * primeira é o texto ao redor crescendo. Mas é ele que responde "onde eu estava?" quando a
 * pessoa quer voltar, e escondê-lo transformaria isso em tentativa e erro.</p>
 *
 * <p>O botão de voltar ao padrão só aparece FORA do padrão. Sempre visível, ele ocuparia o
 * lugar de um comando permanente para uma situação que quase nunca é a atual; aparecendo
 * quando há o que desfazer, ele é a resposta exata para "mexi e me arrependi".</p>
 */
export function ControleDoTamanhoDaLetra() {
  const t = useT();
  const tamanho = useTamanhoDaLetra();
  const noPadrao = tamanho === TAMANHO_PADRAO;

  return (
    <Stack spacing={1}>
      <Stack
        direction="row"
        spacing={1}
        sx={{ alignItems: "center", justifyContent: "space-between", minHeight: 28 }}
      >
        <Typography
          sx={{
            fontSize: rem(11),
            fontWeight: 700,
            letterSpacing: 1,
            textTransform: "uppercase",
            color: "text.secondary",
          }}
        >
          {t("conta.tamanhoDaLetra")}
        </Typography>

        {!noPadrao ? (
          <Tooltip title={t("conta.voltarAoPadrao", { n: TAMANHO_PADRAO })}>
            <IconButton
              size="small"
              aria-label={t("conta.voltarAoPadraoAria", { n: TAMANHO_PADRAO })}
              onClick={() => definirTamanhoDaLetra(TAMANHO_PADRAO)}
            >
              <ArrowCounterClockwiseIcon size={16} />
            </IconButton>
          </Tooltip>
        ) : null}
      </Stack>

      {/* Espaço para o balão, que fica por cima e por fora da trilha. */}
      <Stack sx={{ px: 1.5, pt: 3 }}>
        <Slider
          value={tamanho}
          min={TAMANHO_MINIMO}
          max={TAMANHO_MAXIMO}
          step={1}
          marks
          // O valor muda ENQUANTO arrasta, e não ao soltar: o que o controle promete é ver
          // a mudança acontecendo. Trocar só no fim faria escolher às cegas.
          onChange={(_, v) => definirTamanhoDaLetra(v as number)}
          valueLabelDisplay="on"
          valueLabelFormat={(v) => `${v}px`}
          aria-label={t("conta.tamanhoDaLetra")}
          getAriaValueText={(v) => t("conta.pixels", { n: v })}
          sx={{
            // O balão do valor é uma ETIQUETA, e não conteúdo: ele confirma o número
            // enquanto o texto ao redor cresce. No tamanho do corpo do texto, ele competia
            // com o próprio efeito que está anunciando — e crescia junto, o que fazia o
            // controle parecer estar mudando a si mesmo.
            "& .MuiSlider-valueLabel": {
              fontSize: 11,
              fontWeight: 600,
              padding: "2px 6px",
              minWidth: 0,
            },
          }}
        />
      </Stack>
    </Stack>
  );
}
