"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import FormControlLabel from "@mui/material/FormControlLabel";
import ListItemButton from "@mui/material/ListItemButton";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import Slider from "@mui/material/Slider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { DiamondIcon, MagnifyingGlassIcon, SparkleIcon } from "@phosphor-icons/react";
import { radius } from "@promomind/design-tokens";

import { CampoDeTexto } from "@/design-system";
import { idiomaAtual } from "@/lib/idioma";
import { rem } from "@/lib/rem";
import { useT } from "@/lib/traducao";

import {
  CATEGORIA_RECOMENDADAS,
  CATEGORIA_SO_CODIGOS,
  contarFiltrosAtivos,
  DESCONTO_MAXIMO,
  FILTROS_PADRAO,
  ORDENACOES,
  PRECO_MAXIMO,
  type FiltrosDeOfertas,
  type Ordenacao,
} from "./filtros";

/** O título de cada bloco do painel de filtros. */
function TituloDoBloco({ children }: { children: string }) {
  return (
    <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 700 }}>
      {children}
    </Typography>
  );
}

/** Reais inteiros, no formato do idioma em uso (o teto do preço não tem centavos). */
function reais(valor: number): string {
  return new Intl.NumberFormat(idiomaAtual(), { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(valor);
}

/**
 * O painel de filtros do Deal Finder: busca, categorias, preço máximo, ordenação e desconto mínimo.
 *
 * <p>É CONTROLADO: quem o monta (`PaginaDoDealFinder`) guarda os filtros e decide o que fazer com eles (hoje, nada além de
 * mostrá-los; com a API, a consulta). O painel não conhece ofertas, só o que a pessoa escolheu.</p>
 */
export function FiltrosDeOfertas({ filtros, aoMudar }: { filtros: FiltrosDeOfertas; aoMudar: (novos: FiltrosDeOfertas) => void }) {
  const t = useT();
  const ativos = contarFiltrosAtivos(filtros);
  const mudar = (parcial: Partial<FiltrosDeOfertas>) => aoMudar({ ...filtros, ...parcial });

  const categorias = [
    { valor: CATEGORIA_RECOMENDADAS, rotulo: t("dealFinder.filtros.recomendadas"), icone: SparkleIcon },
    { valor: CATEGORIA_SO_CODIGOS, rotulo: t("dealFinder.filtros.soCodigos"), icone: DiamondIcon },
  ];

  return (
    <Card component="aside" aria-label={t("dealFinder.filtros.titulo")} sx={{ p: 3 }}>
      <Stack spacing={3.5}>
        <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", gap: 1 }}>
          <Typography variant="h5" component="h2">
            {t("dealFinder.filtros.titulo")}
          </Typography>
          {ativos > 0 ? (
            <Button size="small" color="inherit" onClick={() => aoMudar(FILTROS_PADRAO)} sx={{ color: "text.secondary" }}>
              {t("dealFinder.filtros.limpar")}
            </Button>
          ) : null}
        </Stack>

        <CampoDeTexto
          rotulo={t("dealFinder.filtros.buscar")}
          rotuloOculto
          valor={filtros.busca}
          aoMudar={(busca) => mudar({ busca })}
          placeholder={t("dealFinder.filtros.buscar")}
          prefixo={<MagnifyingGlassIcon size={18} aria-hidden />}
          tamanho="medio"
          limpavel
          maxLength={100}
        />

        <Stack spacing={1}>
          <TituloDoBloco>{t("dealFinder.filtros.categorias")}</TituloDoBloco>
          <Stack component="ul" spacing={0.25} sx={{ listStyle: "none", m: 0, p: 0 }}>
            {categorias.map(({ valor, rotulo, icone: Icone }) => {
              const marcada = filtros.categoria === valor;
              return (
                <li key={valor}>
                  <ListItemButton
                    selected={marcada}
                    aria-pressed={marcada}
                    onClick={() => mudar({ categoria: valor })}
                    sx={{ gap: 1.5, minHeight: 44, borderRadius: `${radius[2]}px`, color: marcada ? "text.primary" : "text.secondary" }}
                  >
                    <Icone size={20} weight={marcada ? "fill" : "regular"} aria-hidden />
                    <Typography sx={{ fontSize: rem(15), fontWeight: marcada ? 700 : 500 }}>{rotulo}</Typography>
                  </ListItemButton>
                </li>
              );
            })}
          </Stack>
        </Stack>

        <Stack spacing={1}>
          <TituloDoBloco>{t("dealFinder.filtros.precoMaximo")}</TituloDoBloco>
          <Box sx={{ px: 1 }}>
            <Slider
              value={filtros.precoMaximo}
              min={0}
              max={PRECO_MAXIMO}
              onChange={(_, v) => mudar({ precoMaximo: v })}
              aria-label={t("dealFinder.filtros.precoMaximo")}
              getAriaValueText={reais}
            />
          </Box>
          <Stack direction="row" sx={{ justifyContent: "space-between", color: "text.secondary" }}>
            <Typography variant="body2">{reais(0)}</Typography>
            <Typography variant="body2" sx={{ fontWeight: 700, color: "text.primary" }}>
              {reais(filtros.precoMaximo)}
            </Typography>
          </Stack>
        </Stack>

        <Stack spacing={0.5}>
          <TituloDoBloco>{t("dealFinder.filtros.ordenacao")}</TituloDoBloco>
          <RadioGroup
            value={filtros.ordenacao}
            onChange={(_, v) => mudar({ ordenacao: v as Ordenacao })}
            aria-label={t("dealFinder.filtros.ordenacao")}
          >
            {ORDENACOES.map((o) => (
              <FormControlLabel key={o} value={o} control={<Radio size="small" />} label={t(`dealFinder.ordem.${o}`)} />
            ))}
          </RadioGroup>
        </Stack>

        <Stack spacing={1}>
          <TituloDoBloco>{t("dealFinder.filtros.descontoMinimo")}</TituloDoBloco>
          <Box sx={{ px: 1 }}>
            <Slider
              value={filtros.descontoMinimo}
              min={0}
              max={DESCONTO_MAXIMO}
              step={5}
              onChange={(_, v) => mudar({ descontoMinimo: v })}
              aria-label={t("dealFinder.filtros.descontoMinimo")}
              getAriaValueText={(v) => `${v}%`}
            />
          </Box>
          <Stack direction="row" sx={{ justifyContent: "space-between", color: "text.secondary" }}>
            <Typography variant="body2">0%</Typography>
            <Typography variant="body2" sx={{ fontWeight: 700, color: "text.primary" }}>
              {filtros.descontoMinimo}%
            </Typography>
          </Stack>
        </Stack>
      </Stack>
    </Card>
  );
}
