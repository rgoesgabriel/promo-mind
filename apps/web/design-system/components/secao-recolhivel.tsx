"use client";

import { useId, type ReactNode } from "react";
import ButtonBase from "@mui/material/ButtonBase";
import Card from "@mui/material/Card";
import Collapse from "@mui/material/Collapse";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { CaretDownIcon } from "@phosphor-icons/react";

import { rem } from "@/lib/rem";

import { Selo } from "./selo";

/**
 * Uma SEÇÃO recolhível: um cabeçalho com o nome, a contagem e a seta, e embaixo o conteúdo quando
 * aberta.
 *
 * <p>Existe para a lista de uma dúzia (ou de 95, no catálogo) deixar de ser uma rolagem só: cada
 * seção mostra o que tem e abre com um clique. O cabeçalho é UM botão de largura total (o alvo é a
 * linha inteira, e não só a seta), com `aria-expanded` e `aria-controls` ligados ao corpo, que é
 * uma região nomeada pelo próprio cabeçalho.</p>
 *
 * <p>Quem controla qual está aberta é quem usa (`aberta`, `onAlternar`): o acordeão de uma por
 * vez e a busca que abre todas são regras da tela, e não do componente.</p>
 */
export function SecaoRecolhivel({
  titulo,
  quantas,
  rotuloAcessivel,
  destaque,
  aberta,
  onAlternar,
  children,
}: {
  titulo: string;
  quantas: number;
  /**
   * Como o cabeçalho se lê em voz alta ("Feminino, 3 categorias, 2 escolhidas"). Sem ele, o leitor
   * lê o título e os números soltos.
   */
  rotuloAcessivel?: string;
  /** Uma frase curta ao lado da contagem ("2 escolhidas"), visível mesmo com a seção fechada. */
  destaque?: string;
  aberta: boolean;
  onAlternar: () => void;
  children: ReactNode;
}) {
  const id = useId();
  const idDoCorpo = `${id}-corpo`;
  const idDoCabecalho = `${id}-cabecalho`;
  return (
    <Card variant="outlined">
      <ButtonBase
        id={idDoCabecalho}
        onClick={onAlternar}
        aria-expanded={aberta}
        aria-controls={idDoCorpo}
        aria-label={rotuloAcessivel}
        sx={{
          width: "100%",
          minHeight: rem(56),
          px: 2,
          py: 1,
          justifyContent: "flex-start",
          textAlign: "left",
          "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: -2 },
        }}
      >
        <Stack
          direction="row"
          spacing={1.25}
          sx={{ alignItems: "center", width: "100%", minWidth: 0 }}
        >
          <Typography variant="subtitle1" component="span" sx={{ flex: 1, fontWeight: 600 }} noWrap>
            {titulo}
          </Typography>
          {destaque ? <Selo tom="info">{destaque}</Selo> : null}
          <Selo>{quantas}</Selo>
          <CaretDownIcon
            size={18}
            weight="bold"
            aria-hidden
            style={{
              flexShrink: 0,
              transition: "transform 180ms ease-out",
              transform: aberta ? "rotate(180deg)" : "none",
            }}
          />
        </Stack>
      </ButtonBase>
      <Collapse in={aberta} unmountOnExit>
        <div id={idDoCorpo} role="region" aria-labelledby={idDoCabecalho}>
          <Stack sx={{ p: 2, pt: 1.5 }}>{children}</Stack>
        </div>
      </Collapse>
    </Card>
  );
}
