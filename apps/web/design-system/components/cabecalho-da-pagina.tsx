"use client";

import { useState, type ReactNode } from "react";
import Box from "@mui/material/Box";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import NextLink from "next/link";

import { rem } from "@/lib/rem";

import { BotaoDeInformacao } from "./botao-de-informacao";
import { DialogoInformativo } from "./dialogos";

export type Migalha = { label: string; href?: string };

/**
 * O cabeçalho de uma página: onde estou, o que é isto, e o que dá para fazer aqui.
 *
 * <p>O título e as ações ficam na MESMA linha no desktop, alinhados pelo topo (o botão de ação na altura da linha do título, e não no meio de um bloco que cresce
 * com a descrição). O título tem uma largura de partida; quando as ações não cabem ao lado dele, elas descem inteiras para a linha de baixo, à direita, em vez de
 * virarem uma coluna espremida ao lado de uma descrição comprida. No celular as ações vão para baixo do título, como sempre.</p>
 *
 * <p><b>A explicação de uma tela vai atrás de um "i", não num parágrafo.</b> `ajuda` põe o ícone ao lado do título, na mesma linha, e abre um diálogo
 * informativo: quem já conhece a tela não lê o texto de novo a cada visita. `descricao` continua existindo para o que é uma frase curta (e sai menor, secundária,
 * com largura de leitura limitada); texto longo é `ajuda`.</p>
 */
export function CabecalhoDaPagina({
  titulo,
  descricao,
  migalhas,
  acoes,
  ajuda,
}: {
  titulo: ReactNode;
  descricao?: ReactNode;
  migalhas?: Migalha[];
  acoes?: ReactNode;
  /** A explicação da tela, atrás de um "i" ao lado do título. `rotulo` é o nome do botão para o leitor de tela; `titulo`, o do diálogo. */
  ajuda?: { rotulo: string; titulo: string; conteudo: ReactNode };
}) {
  const [ajudaAberta, setAjudaAberta] = useState(false);
  return (
    <Stack spacing={1.5} sx={{ mb: 3 }}>
      <Migalhas migalhas={migalhas} />

      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={2}
        useFlexGap
        sx={{
          alignItems: { xs: "stretch", md: "flex-start" },
          justifyContent: "space-between",
          flexWrap: { md: "wrap" },
        }}
      >
        <Box sx={{ minWidth: 0, flex: { md: "1 1 22rem" } }}>
          <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
            <Typography variant="h3" component="h1" sx={{ overflowWrap: "anywhere", minWidth: 0 }}>
              {titulo}
            </Typography>
            {ajuda ? <BotaoDeInformacao rotulo={ajuda.rotulo} onClick={() => setAjudaAberta(true)} /> : null}
          </Stack>
          {descricao ? (
            /*
             * `component="div"` e não o `<p>` padrão do Typography: a descrição costuma
             * trazer um selo e outras linhas dentro, e um `<div>` (ou outro `<p>`) dentro
             * de `<p>` é HTML inválido. O navegador fecha o parágrafo sozinho, a marcação
             * que ele monta deixa de bater com a que o servidor mandou, e a hidratação
             * acusa erro numa tela que parecia certa.
             *
             * `body2` e não o corpo grande: é apoio ao título, não conteúdo; e a largura de leitura é limitada, para a frase não virar duas linhas de 150 letras.
             */
            <Typography component="div" variant="body2" sx={{ color: "text.secondary", mt: 0.5, maxWidth: "75ch" }}>
              {descricao}
            </Typography>
          ) : null}
        </Box>
        {acoes ? (
          /*
           * As ações ficam numa fileira só, à direita, na altura do título. Se não cabem ao lado dele, a fileira inteira desce (o título tem largura de partida, ver
           * acima) e, se nem sozinha cabe, ela mesma quebra de linha: com `flexShrink: 0` e uma fileira só, uma categoria vazia (imprimir, data, inscrever, valor,
           * remover, sortear) deixava o título uma letra por linha. `useFlexGap` porque a margem do `spacing` deixaria o primeiro botão da segunda linha deslocado.
           */
          <Stack
            direction="row"
            spacing={1.5}
            useFlexGap
            className="nao-imprime"
            sx={{
              flex: { md: "0 1 auto" },
              minWidth: 0,
              maxWidth: "100%",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: { md: "flex-end" },
              ml: { md: "auto" },
              "& > *": { flexGrow: { xs: 1, md: 0 } },
            }}
          >
            {acoes}
          </Stack>
        ) : null}
      </Stack>

      {ajuda ? (
        <DialogoInformativo aberto={ajudaAberta} titulo={ajuda.titulo} onFechar={() => setAjudaAberta(false)}>
          {ajuda.conteudo}
        </DialogoInformativo>
      ) : null}
    </Stack>
  );
}

/**
 * O `ajuda` de uma tela cuja explicação é só um texto: o rótulo do botão e o título do diálogo são os mesmos em todas ("Ajuda sobre esta tela", "Sobre esta tela"),
 * então a tela passa só o texto. `t` é o tradutor da própria tela.
 */
export function ajudaDaTela(t: (chave: string) => string, conteudo: ReactNode) {
  return { rotulo: t("comum.ajudaDaTela"), titulo: t("comum.sobreEstaTela"), conteudo };
}

/**
 * A trilha "onde estou" (as migalhas), sozinha: o cabeçalho de página a usa, e as páginas que desenham o PRÓPRIO título (o grupo, com o banner ao lado) a usam direto.
 * Sem migalhas não desenha nada.
 *
 * <p>A separação é uma BOLINHA, e não a barra. A barra de dividir caminho vem de endereço de arquivo, e numa migalha ela puxa o olho tanto quanto os nomes: em "Arena /
 * Torneios / VV7 Play" há tanto risco quanto palavra. O ponto separa sem disputar: ele some assim que se lê a primeira vez, que é o que um separador deve fazer.</p>
 */
export function Migalhas({ migalhas }: { migalhas?: Migalha[] }) {
  if (!migalhas || migalhas.length === 0) return null;
  return (
    <Breadcrumbs
      className="nao-imprime"
      separator="•"
      sx={{
        fontSize: rem(13),
        "& .MuiBreadcrumbs-separator": { mx: 1, color: "text.disabled" },
      }}
    >
      {migalhas.map((m) =>
        m.href ? (
          <Link key={m.label} component={NextLink} href={m.href} sx={{ color: "text.secondary" }}>
            {m.label}
          </Link>
        ) : (
          <Typography key={m.label} sx={{ color: "text.secondary", fontSize: rem(13) }}>
            {m.label}
          </Typography>
        ),
      )}
    </Breadcrumbs>
  );
}
