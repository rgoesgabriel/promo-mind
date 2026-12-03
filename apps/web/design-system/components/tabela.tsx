"use client";

import { useMemo, useState, type ReactNode } from "react";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";

import MenuItem from "@mui/material/MenuItem";
import Pagination from "@mui/material/Pagination";
import Select from "@mui/material/Select";

import { useT } from "@/lib/traducao";

import { EsqueletoDeLista } from "./estados";

/** Quantos por página. Começa em 20: é o que cabe numa tela sem rolar muito. */
export const POR_PAGINA = [20, 40, 60, 80] as const;

/**
 * O papel da coluna QUANDO a tabela vira cartão, no celular.
 *
 * <p>Uma tabela de oito colunas não encolhe: ela precisa ser reescrita. Em vez de deixar
 * cada tela reescrever a sua (e esquecer alguma), cada coluna declara aqui o que ela é
 * quando o espaço acaba: o título do cartão, a linha de apoio, um detalhe no rodapé, ou
 * nada.</p>
 */
export type PapelNoCartao = "titulo" | "secundario" | "detalhe" | "oculto";

export type Coluna<T> = {
  chave: string;
  titulo: string;
  render: (linha: T) => ReactNode;
  alinhar?: "left" | "right" | "center";
  largura?: number | string;
  papelNoCartao?: PapelNoCartao;
};

/**
 * A tabela do backoffice, que sabe virar lista de cartões.
 *
 * <p>Abaixo de `md` ninguém está sentado numa mesa: está na quadra, com o celular na mão e
 * o sol na tela. Tabela com rolagem horizontal ali é uma tabela que não se lê, então ela
 * vira cartão. Acima de `md`, é tabela de verdade, com cabeçalho grudado no topo, porque
 * conferir trinta duplas é trabalho de coluna alinhada.</p>
 *
 * <p>Os três estados vêm junto: carregando desenha o esqueleto com a forma das linhas,
 * vazio recebe o bloco que a tela quiser, e erro é da tela (ela sabe o que aconteceu).</p>
 */
export function Tabela<T>({
  colunas,
  linhas,
  chaveDaLinha,
  carregando,
  vazio,
  onLinhaClick,
  alturaMaxima,
  paginada,
  tamanhoDaPagina,
}: {
  colunas: Coluna<T>[];
  linhas: T[];
  chaveDaLinha: (linha: T) => string;
  carregando?: boolean;
  vazio?: ReactNode;
  onLinhaClick?: (linha: T) => void;
  alturaMaxima?: number | string;
  /**
   * Divide em páginas de 20 (ou o que a pessoa escolher).
   *
   * <p>Não é enfeite: um torneio grande passa de duzentos inscritos, e desenhar duzentas
   * linhas de uma vez custa caro em qualquer máquina — mais ainda no celular da beira da
   * quadra. Com vinte por página, o que a tela monta é sempre o mesmo pouco.</p>
   *
   * <p>É por PÁGINA, e não por rolagem infinita virtualizada, por uma razão concreta deste
   * produto: a ordem de jogo e a lista de inscritos são IMPRESSAS. Uma lista virtualizada
   * só existe na parte que está à vista, e o que sai no papel seria um pedaço dela.</p>
   */
  paginada?: boolean;
  /**
   * Um tamanho FIXO de página (só com `paginada`): a tabela mostra sempre este tanto de linhas e a pessoa anda pelos botões de página, sem o seletor "N por página". É para a lista que tem
   * busca ao lado ("Por jogador" do financeiro: dez por página, e quem procura alguém usa a busca): uma escolha de 20 a 80 linhas por página só convida a rolar uma lista que a busca resolve.
   */
  tamanhoDaPagina?: number;
}) {
  const theme = useTheme();
  const ehCelular = useMediaQuery(theme.breakpoints.down("md"));
  const [porPaginaEscolhido, setPorPagina] = useState<number>(POR_PAGINA[0]);
  const porPagina = tamanhoDaPagina ?? porPaginaEscolhido;
  const [pagina, setPagina] = useState(1);

  const paginas = paginada ? Math.max(1, Math.ceil(linhas.length / porPagina)) : 1;
  // A página some quando a lista encolhe (um filtro, uma aprovação): sem isto, quem estava
  // na página 5 de 6 ficava olhando uma tabela vazia sem entender por quê.
  const paginaAtual = Math.min(pagina, paginas);
  const visiveis = useMemo(
    () =>
      paginada
        ? linhas.slice((paginaAtual - 1) * porPagina, paginaAtual * porPagina)
        : linhas,
    [paginada, linhas, paginaAtual, porPagina],
  );

  if (carregando)
    return <EsqueletoDeLista linhas={6} altura={ehCelular ? 88 : 52} />;
  if (linhas.length === 0) return <>{vazio}</>;

  if (ehCelular) {
    const titulo =
      colunas.find((c) => c.papelNoCartao === "titulo") ?? colunas[0];
    const secundarias = colunas.filter((c) => c.papelNoCartao === "secundario");
    const detalhes = colunas.filter((c) => c.papelNoCartao === "detalhe");

    return (
      <Stack spacing={1.5}>
        {visiveis.map((linha) => {
          const conteudo = (
            <Stack spacing={1} sx={{ p: 2 }}>
              <Box>{titulo.render(linha)}</Box>
              {secundarias.length > 0 ? (
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ flexWrap: "wrap", gap: 1, alignItems: "center" }}
                >
                  {secundarias.map((c) => (
                    <Box key={c.chave}>{c.render(linha)}</Box>
                  ))}
                </Stack>
              ) : null}
              {detalhes.map((c) => (
                <Stack
                  key={c.chave}
                  direction="row"
                  spacing={1}
                  sx={{ justifyContent: "space-between" }}
                >
                  <Typography
                    variant="caption"
                    sx={{ color: "text.secondary" }}
                  >
                    {c.titulo}
                  </Typography>
                  <Box sx={{ textAlign: "right" }}>{c.render(linha)}</Box>
                </Stack>
              ))}
            </Stack>
          );

          return (
            <Card key={chaveDaLinha(linha)}>
              {onLinhaClick ? (
                <CardActionArea onClick={() => onLinhaClick(linha)}>
                  {conteudo}
                </CardActionArea>
              ) : (
                conteudo
              )}
            </Card>
          );
        })}
        <Rodape
          paginada={paginada}
          total={linhas.length}
          pagina={paginaAtual}
          paginas={paginas}
          porPagina={porPagina}
          semSeletor={tamanhoDaPagina !== undefined}
          aoTrocarPagina={setPagina}
          aoTrocarTamanho={(n) => {
            setPorPagina(n);
            setPagina(1);
          }}
        />
      </Stack>
    );
  }

  return (
    <TableContainer sx={{ maxHeight: alturaMaxima }}>
      <Table stickyHeader={Boolean(alturaMaxima)} size="small">
        <TableHead>
          <TableRow>
            {colunas.map((c) => (
              <TableCell
                key={c.chave}
                align={c.alinhar ?? "left"}
                sx={{ width: c.largura }}
              >
                {c.titulo}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {visiveis.map((linha) => (
            <TableRow
              key={chaveDaLinha(linha)}
              hover={Boolean(onLinhaClick)}
              onClick={onLinhaClick ? () => onLinhaClick(linha) : undefined}
              sx={{ cursor: onLinhaClick ? "pointer" : "default" }}
            >
              {colunas.map((c) => (
                <TableCell key={c.chave} align={c.alinhar ?? "left"}>
                  {c.render(linha)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Rodape
        paginada={paginada}
        total={linhas.length}
        pagina={paginaAtual}
        paginas={paginas}
        porPagina={porPagina}
        semSeletor={tamanhoDaPagina !== undefined}
        aoTrocarPagina={setPagina}
        aoTrocarTamanho={(n) => {
          setPorPagina(n);
          setPagina(1);
        }}
      />
    </TableContainer>
  );
}

/**
 * O rodapé da paginação.
 *
 * <p>Só aparece quando há mais de uma página. Numa lista de oito inscritos, um controle de
 * página é ruído que ocupa lugar e não decide nada — e a escolha de "quantos por página"
 * não significa coisa alguma quando todos já cabem.</p>
 *
 * <p>Sai do papel junto com o resto da navegação: ver `nao-imprime` no `globals.css`.</p>
 */
function Rodape({
  paginada,
  total,
  pagina,
  paginas,
  porPagina,
  semSeletor = false,
  aoTrocarPagina,
  aoTrocarTamanho,
}: {
  paginada?: boolean;
  total: number;
  pagina: number;
  paginas: number;
  porPagina: number;
  /** O tamanho da página é fixo (`tamanhoDaPagina`): sem o "N por página". */
  semSeletor?: boolean;
  aoTrocarPagina: (n: number) => void;
  aoTrocarTamanho: (n: number) => void;
}) {
  const t = useT();
  if (!paginada || paginas <= 1) return null;

  const primeiro = (pagina - 1) * porPagina + 1;
  const ultimo = Math.min(total, pagina * porPagina);

  return (
    <Stack
      direction={{ xs: "column", sm: "row" }}
      spacing={2}
      className="nao-imprime"
      sx={{ alignItems: "center", justifyContent: "space-between", py: 2, px: { sm: 1 } }}
    >
      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          {t("tabela.intervalo", { primeiro, ultimo, total })}
        </Typography>
        {semSeletor ? null : (
          <Select
            size="small"
            value={porPagina}
            onChange={(e) => aoTrocarTamanho(Number(e.target.value))}
            aria-label={t("tabela.quantosPorPagina")}
          >
            {POR_PAGINA.map((n) => (
              <MenuItem key={n} value={n}>
                {t("tabela.porPagina", { n })}
              </MenuItem>
            ))}
          </Select>
        )}
      </Stack>

      <Pagination
        count={paginas}
        page={pagina}
        onChange={(_, n) => aoTrocarPagina(n)}
        shape="rounded"
        siblingCount={1}
      />
    </Stack>
  );
}
