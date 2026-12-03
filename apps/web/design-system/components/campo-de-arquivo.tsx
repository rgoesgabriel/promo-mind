"use client";

import { useId, useRef, useState, type DragEvent, type ReactNode } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { FilePdfIcon, UploadSimpleIcon } from "@phosphor-icons/react";

import { rem } from "@/lib/rem";
import { useT } from "@/lib/traducao";

import { ACCEPT_DE_PDF, formatarTamanho, problemaDoDocumento } from "./arquivo";

/**
 * O campo de ARQUIVO do produto (documento, não imagem): arrastar e soltar, ou escolher; o nome e o tamanho do que está guardado, trocar, tirar, e um erro por tipo e por tamanho.
 *
 * <p>É só a casca: ele NÃO envia nada. Quem usa recebe o `File` já conferido (`aoEscolher`), manda para o servidor do jeito que o assunto pede (o regulamento, por exemplo, sobe como
 * documento) e diz o resultado pelas props (`arquivo` quando guardou, `enviando` enquanto sobe, `erro` quando o servidor recusou). Assim o mesmo campo serve ao regulamento do
 * torneio, ao do circuito e ao que vier depois, e a conferência por tipo e por tamanho (`problemaDoDocumento`, que o servidor repete pelo conteúdo) fica num lugar só.</p>
 *
 * <p>Teclado e leitor de tela: o botão "Escolher arquivo" abre o seletor (a área de soltar é só um atalho para o mouse), e o erro vai num alerta.</p>
 */
export function CampoDeArquivo({
  rotulo,
  arquivo,
  aoEscolher,
  aoTirar,
  enviando = false,
  erro,
  ajuda,
  desabilitado = false,
  aceita = ACCEPT_DE_PDF,
  tipos,
  extensoes,
  tamanhoMaximo,
}: {
  rotulo: string;
  /** O que está guardado: o nome que a tela mostra, o tamanho (se se sabe) e um endereço para abrir. Nulo = nada guardado. */
  arquivo: { nome: string; tamanho?: number | null; href?: string } | null;
  /** O arquivo escolhido (ou solto), já conferido por tipo e por tamanho. */
  aoEscolher: (arquivo: File) => void;
  aoTirar: () => void;
  /** Subindo para o servidor: o botão avisa e não aceita outro arquivo. */
  enviando?: boolean;
  /** A frase de quem usa (o servidor recusou), no mesmo lugar dos erros de tipo e de tamanho. */
  erro?: string | null;
  ajuda?: ReactNode;
  desabilitado?: boolean;
  /** O atributo `accept` do seletor. O padrão é PDF. */
  aceita?: string;
  /** Os tipos, as extensões e o teto para `problemaDoDocumento` (o padrão é PDF até 10 MB). */
  tipos?: readonly string[];
  extensoes?: readonly string[];
  tamanhoMaximo?: number;
}) {
  const t = useT();
  const idDaAjuda = useId();
  const entrada = useRef<HTMLInputElement>(null);
  const [problema, setProblema] = useState<string | null>(null);
  const [arrastando, setArrastando] = useState(false);
  const travado = desabilitado || enviando;

  function escolheu(arquivoEscolhido: File | undefined) {
    if (!arquivoEscolhido) return;
    const falha = problemaDoDocumento(arquivoEscolhido, { tipos, extensoes, tamanhoMaximo });
    if (falha) {
      setProblema(t(`campoDeArquivo.erro.${falha}`, { max: formatarTamanho(tamanhoMaximo ?? 10 * 1024 * 1024) }));
      return;
    }
    setProblema(null);
    aoEscolher(arquivoEscolhido);
    // Permite escolher o MESMO arquivo de novo depois de tirá-lo.
    if (entrada.current) entrada.current.value = "";
  }

  function soltou(e: DragEvent<HTMLElement>) {
    e.preventDefault();
    setArrastando(false);
    if (travado) return;
    escolheu(e.dataTransfer.files?.[0]);
  }

  const mensagem = problema ?? erro ?? null;

  return (
    <Stack spacing={1}>
      <Typography variant="subtitle2" component="h3">
        {rotulo}
      </Typography>

      <input
        ref={entrada}
        type="file"
        accept={aceita}
        hidden
        tabIndex={-1}
        data-testid="entrada-do-arquivo"
        onChange={(e) => escolheu(e.target.files?.[0])}
      />

      {arquivo ? (
        <Stack
          direction="row"
          spacing={1.5}
          sx={{ alignItems: "center", p: 1.5, border: 1, borderColor: "divider", borderRadius: 2, minWidth: 0 }}
        >
          <FilePdfIcon size={28} aria-hidden style={{ flexShrink: 0 }} />
          <Stack spacing={0.25} sx={{ minWidth: 0, flex: 1 }}>
            {arquivo.href ? (
              <Link href={arquivo.href} target="_blank" rel="noopener noreferrer" underline="hover" noWrap sx={{ fontWeight: 600, color: "text.primary" }}>
                {arquivo.nome}
              </Link>
            ) : (
              <Typography noWrap sx={{ fontWeight: 600 }}>
                {arquivo.nome}
              </Typography>
            )}
            {arquivo.tamanho ? (
              <Typography sx={{ color: "text.secondary", fontSize: rem(13) }}>{formatarTamanho(arquivo.tamanho)}</Typography>
            ) : null}
          </Stack>
          <Stack direction="row" spacing={0.5} sx={{ flexShrink: 0 }}>
            <Button size="small" color="inherit" onClick={() => entrada.current?.click()} disabled={travado}>
              {t("campoDeArquivo.trocar")}
            </Button>
            <Button size="small" color="inherit" onClick={aoTirar} disabled={travado}>
              {t("campoDeArquivo.tirar")}
            </Button>
          </Stack>
        </Stack>
      ) : (
        <Box
          onDragOver={(e) => {
            e.preventDefault();
            if (!travado) setArrastando(true);
          }}
          onDragLeave={() => setArrastando(false)}
          onDrop={soltou}
          sx={{
            p: 2,
            border: 1,
            borderStyle: "dashed",
            borderColor: arrastando ? "primary.main" : "divider",
            borderRadius: 2,
            bgcolor: arrastando ? "action.hover" : "transparent",
            textAlign: "center",
          }}
        >
          <Stack spacing={1} sx={{ alignItems: "center" }}>
            <Typography sx={{ color: "text.secondary", fontSize: rem(14) }}>{t("campoDeArquivo.arraste")}</Typography>
            <Button
              variant="outlined"
              color="inherit"
              onClick={() => entrada.current?.click()}
              disabled={travado}
              aria-describedby={ajuda ? idDaAjuda : undefined}
              startIcon={enviando ? <CircularProgress size={16} /> : <UploadSimpleIcon size={18} weight="bold" />}
            >
              {enviando ? t("campoDeArquivo.enviando") : t("campoDeArquivo.escolher")}
            </Button>
          </Stack>
        </Box>
      )}

      {enviando && arquivo ? (
        <Stack direction="row" spacing={1} sx={{ alignItems: "center", color: "text.secondary" }}>
          <CircularProgress size={14} />
          <Typography sx={{ fontSize: rem(13) }}>{t("campoDeArquivo.enviando")}</Typography>
        </Stack>
      ) : null}

      {ajuda ? (
        <Typography id={idDaAjuda} sx={{ color: "text.secondary", fontSize: rem(13) }}>
          {ajuda}
        </Typography>
      ) : null}

      {mensagem ? (
        <Alert severity="warning" role="alert">
          {mensagem}
        </Alert>
      ) : null}
    </Stack>
  );
}
