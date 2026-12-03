"use client";

import type { ReactNode } from "react";
import Card from "@mui/material/Card";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { SxProps, Theme } from "@mui/material/styles";

import { ArteDoIndicador, BolhaDeIcone, type TomDoIndicador } from "./cartao-de-indicador";

/**
 * O bloco de conteúdo padrão: um título, uma ação opcional e o conteúdo.
 *
 * <p>Existe para que "um quadro com título" seja sempre o mesmo quadro. Sem ele, cada tela
 * escolhe o próprio padding e o próprio peso de título, e duas telas lado a lado parecem
 * dois produtos.</p>
 */
export function CartaoDeSecao({
  titulo,
  descricao,
  acao,
  children,
  semPadding,
  sx,
  icone,
  imagem,
  tom = "primary",
}: {
  titulo?: ReactNode;
  descricao?: ReactNode;
  acao?: ReactNode;
  children: ReactNode;
  /** Para conteúdo que já traz o próprio recuo (tabela, lista). */
  semPadding?: boolean;
  /** Ajustes do cartão em si (a grade do painel, por exemplo, faz alguns ocuparem duas colunas). */
  sx?: SxProps<Theme>;
  /** Um ícone na cor do assunto antes do título (o cartão do Resumo que tem assunto próprio: pontuadores, resultado). */
  icone?: ReactNode;
  /** Arte 3D no lugar do ícone de linha (a mesma dos indicadores do Resumo: quadrada, opaca, com o próprio fundo). Precisa do `icone` ou só dela; a arte vem a 60 px (52 no celular), a bolha era de 40. */
  imagem?: string;
  tom?: TomDoIndicador;
}) {
  return (
    <Card sx={[{ display: "flex", flexDirection: "column" }, ...(Array.isArray(sx) ? sx : sx ? [sx] : [])]}>
      {titulo ? (
        <>
          <Stack
            direction="row"
            spacing={2}
            sx={{
              alignItems: "center",
              justifyContent: "space-between",
              p: 2.5,
            }}
          >
            {imagem ? <ArteDoIndicador src={imagem} tamanho={60} /> : icone ? <BolhaDeIcone icone={icone} tom={tom} tamanho={40} /> : null}
            <Stack spacing={0.25} sx={{ minWidth: 0, flex: 1 }}>
              <Typography variant="h6">{titulo}</Typography>
              {/* `component="div"`: a descrição recebe `ReactNode`, e um `<div>` dentro de
                  `<p>` derruba a tela na hidratação. Ver a nota em `cabecalho-da-pagina`. */}
              {descricao ? (
                <Typography component="div" variant="body2" sx={{ color: "text.secondary" }}>
                  {descricao}
                </Typography>
              ) : null}
            </Stack>
            {acao}
          </Stack>
          <Divider />
        </>
      ) : null}
      <Stack sx={{ p: semPadding ? 0 : 2.5, flex: 1, minWidth: 0 }}>{children}</Stack>
    </Card>
  );
}
