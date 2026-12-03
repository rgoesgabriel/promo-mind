"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import { rem } from "@/lib/rem";
import { useT } from "@/lib/traducao";

import { CampoDeTexto } from "./campo-de-texto";

/**
 * As alturas fixas dos diálogos (px do desenho). Um diálogo de ALTURA FIXA tem sempre o mesmo painel, tenha ele o conteúdo que tiver: escolher
 * uma conta, trocar a forma de pagamento ou mostrar um erro não o fazem crescer nem encolher, e o título e os botões não saem do lugar. Quando a janela
 * é mais baixa que a altura, o painel é a janela (menos a folga do MUI) e só o miolo rola.
 */
const ALTURAS_FIXAS = { alta: 780, media: 580, escolha: 480 } as const;

/**
 * Diálogo de formulário: título, conteúdo, cancelar e confirmar.
 *
 * <p>O botão de salvar fica DESABILITADO enquanto grava e troca o rótulo, em vez de abrir
 * um spinner por cima da tela. Quem clica duas vezes num "Salvar" numa rede lenta cria duas
 * inscrições, e isso é um problema de dado, não de interface.</p>
 */
export function DialogoDeFormulario({
  aberto,
  titulo,
  descricao,
  children,
  onFechar,
  onConfirmar,
  rotuloConfirmar,
  rotuloCancelar,
  salvando,
  desabilitarConfirmar,
  larguraMaxima = "sm",
  acaoSecundaria,
  ancorarNoTopo,
  alturaFixa,
}: {
  aberto: boolean;
  titulo: string;
  descricao?: ReactNode;
  children: ReactNode;
  onFechar: () => void;
  onConfirmar: () => void;
  rotuloConfirmar?: string;
  /** O texto do botão que fecha sem salvar; o padrão é "Cancelar" ("Agora não" numa pergunta que a pessoa pode adiar). */
  rotuloCancelar?: string;
  salvando?: boolean;
  desabilitarConfirmar?: boolean;
  larguraMaxima?: "xs" | "sm" | "md" | "lg";
  /** Uma ação a mais no rodapé, à esquerda ("Limpar", "Marcar todos"). */
  acaoSecundaria?: ReactNode;
  /**
   * O diálogo nasce colado no alto, e não no meio da tela. Para o formulário cujo fim muda de tamanho enquanto se digita:
   * centralizado, o diálogo cresce e encolhe para os dois lados e o título e os campos sobem e descem sob o cursor.
   */
  ancorarNoTopo?: boolean;
  /**
   * O painel tem SEMPRE o mesmo tamanho (largura cheia até `larguraMaxima` e altura fixa: `alta` para o formulário comprido, `media` para o curto), seja qual for o conteúdo. É para o formulário que muda por dentro enquanto se
   * preenche (aparece um anexo, uma linha de aviso, uma conta escolhida): sem isto o diálogo crescia e encolhia sob o cursor. O miolo rola quando não cabe.
   */
  alturaFixa?: "media" | "alta";
}) {
  const t = useT();

  function enviar(e: FormEvent) {
    e.preventDefault();
    onConfirmar();
  }

  return (
    <Dialog
      open={aberto}
      onClose={salvando ? undefined : onFechar}
      maxWidth={larguraMaxima}
      fullWidth={alturaFixa !== undefined}
      sx={[
        ancorarNoTopo
          ? {
              "& .MuiDialog-container": { alignItems: "flex-start" },
              // Colado no alto com folga embaixo também: sem o `maxHeight`, o painel de uma janela baixa ia até a borda e o rodapé ficava encostado nela.
              "& .MuiDialog-paper": { mt: { xs: 2, sm: 8 }, maxHeight: { xs: "calc(100% - 48px)", sm: "calc(100% - 96px)" } },
            }
          : {},
        // O `maxHeight` do painel (a janela menos a folga) segura a altura quando a janela é mais baixa.
        alturaFixa ? { "& .MuiDialog-paper": { height: rem(ALTURAS_FIXAS[alturaFixa]) } } : {},
      ]}
    >
      {/* O formulário é uma coluna que enche o painel do diálogo: sem isso ele era um bloco só, que rolava inteiro e levava o título e os botões embora junto. Com ele, o título e o
          rodapé ficam FIXOS e só o miolo (`DialogContent`) rola, quando o formulário não cabe na altura da janela. */}
      <Box component="form" onSubmit={enviar} sx={{ display: "flex", flexDirection: "column", flex: "1 1 auto", minHeight: 0, overflow: "hidden" }}>
        <DialogTitle sx={{ flexShrink: 0 }}>{titulo}</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 0.5 }}>
            {/* `component="div"` pelo mesmo motivo do resto do catálogo: descrição que
                aceita `ReactNode` não pode nascer como `<p>`. */}
            {descricao ? (
              <Typography component="div" variant="body2" sx={{ color: "text.secondary" }}>
                {descricao}
              </Typography>
            ) : null}
            {children}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, flexShrink: 0 }}>
          {acaoSecundaria ? (
            <>
              {acaoSecundaria}
              <Box sx={{ flex: 1 }} />
            </>
          ) : null}
          <Button onClick={onFechar} disabled={salvando} color="inherit">
            {rotuloCancelar ?? t("acoes.cancelar")}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={salvando || desabilitarConfirmar}
          >
            {salvando ? t("acoes.salvando") : (rotuloConfirmar ?? t("acoes.salvar"))}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}

/**
 * Diálogo de ESCOLHA: título, o que se escolhe (uma busca com a lista de resultados, por exemplo) e só "Cancelar". Quem escolhe fecha o diálogo por si, ao tocar numa opção.
 *
 * <p>Tem altura e largura fixas: a lista de resultados vai de "nada" a "vinte contas" enquanto a pessoa digita, e o painel não pode acompanhá-la. O miolo é uma coluna
 * que enche o painel, então quem o usa decide qual parte rola (a lista) e qual fica (o campo de busca).</p>
 */
export function DialogoDeEscolha({
  aberto,
  titulo,
  children,
  onFechar,
  rotuloCancelar,
}: {
  aberto: boolean;
  titulo: string;
  children: ReactNode;
  onFechar: () => void;
  rotuloCancelar?: string;
}) {
  const t = useT();
  return (
    <Dialog
      open={aberto}
      onClose={onFechar}
      maxWidth="xs"
      fullWidth
      sx={{ "& .MuiDialog-paper": { height: rem(ALTURAS_FIXAS.escolha) } }}
    >
      <DialogTitle sx={{ flexShrink: 0 }}>{titulo}</DialogTitle>
      <DialogContent sx={{ display: "flex", flexDirection: "column", minHeight: 0 }}>
        <Stack sx={{ flex: "1 1 auto", minHeight: 0, pt: 0.5 }}>{children}</Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, flexShrink: 0 }}>
        <Button onClick={onFechar} color="inherit">
          {rotuloCancelar ?? t("acoes.cancelar")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

/**
 * Diálogo de confirmação, com um degrau a mais quando a ação não tem volta.
 *
 * <p>`palavraDeConfirmacao` pede que a pessoa DIGITE algo (o nome do torneio, por exemplo)
 * antes de o botão destravar. Serve para excluir e para sortear a chave: um clique errado
 * ali não se desfaz, e o custo de duas palavras digitadas é menor que o de um torneio
 * sorteado por engano no meio das inscrições.</p>
 */
export function DialogoDeConfirmacao({
  aberto,
  titulo,
  descricao,
  rotuloConfirmar,
  perigo,
  palavraDeConfirmacao,
  executando,
  desabilitado,
  onFechar,
  onConfirmar,
}: {
  aberto: boolean;
  titulo: string;
  descricao?: ReactNode;
  rotuloConfirmar?: string;
  perigo?: boolean;
  palavraDeConfirmacao?: string;
  executando?: boolean;
  /** Trava só o botão de confirmar (falta uma informação que a pergunta precisa), sem o "Aguarde" de quem está executando. */
  desabilitado?: boolean;
  onFechar: () => void;
  onConfirmar: () => void;
}) {
  const t = useT();
  const [digitado, setDigitado] = useState("");
  const travado =
    Boolean(palavraDeConfirmacao) &&
    digitado.trim() !== palavraDeConfirmacao?.trim();

  function fechar() {
    setDigitado("");
    onFechar();
  }

  return (
    <Dialog
      open={aberto}
      onClose={executando ? undefined : fechar}
      maxWidth="xs"
    >
      <DialogTitle>{titulo}</DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          {descricao ? (
            <Typography component="div" variant="body2" sx={{ color: "text.secondary" }}>
              {descricao}
            </Typography>
          ) : null}
          {palavraDeConfirmacao ? (
            <CampoDeTexto
              rotulo={t("dialogo.digitePara", { palavra: palavraDeConfirmacao })}
              valor={digitado}
              aoMudar={setDigitado}
              autoFocus
            />
          ) : null}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={fechar} disabled={executando} color="inherit">
          {t("acoes.cancelar")}
        </Button>
        <Button
          variant="contained"
          color={perigo ? "error" : "primary"}
          disabled={executando || travado || desabilitado}
          onClick={onConfirmar}
        >
          {executando ? t("acoes.aguarde") : (rotuloConfirmar ?? t("acoes.confirmar"))}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

/**
 * Diálogo que só INFORMA: título, texto e um "Entendi".
 *
 * <p>Existe para tirar da tela o texto que explica uma regra mas não decide nada ("o que
 * trava depois que há jogadores", "o que a marca Kids dá"). Fixo no topo ou embaixo de um
 * campo, esse texto empurra o formulário para baixo em toda visita, inclusive de quem já o
 * leu. Atrás de um ícone de informação, quem quer ler lê, e a tela fica do tamanho do que
 * se faz nela.</p>
 *
 * <p>Há um só botão e ele fecha: não é pergunta. Pode abrir por cima de outro diálogo (o MUI
 * empilha), que é o caso do "i" do switch Kids dentro de "Nova categoria".</p>
 */
export function DialogoInformativo({
  aberto,
  titulo,
  children,
  rotuloEntendi,
  onFechar,
}: {
  aberto: boolean;
  titulo: string;
  children: ReactNode;
  rotuloEntendi?: string;
  onFechar: () => void;
}) {
  const t = useT();
  return (
    <Dialog open={aberto} onClose={onFechar} maxWidth="xs" fullWidth>
      <DialogTitle>{titulo}</DialogTitle>
      <DialogContent>
        <Stack spacing={1.5}>
          {/* `component="div"`: o conteúdo pode trazer mais de um parágrafo. */}
          <Typography component="div" variant="body2" sx={{ color: "text.secondary" }}>
            {children}
          </Typography>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button variant="contained" onClick={onFechar} autoFocus>
          {rotuloEntendi ?? t("acoes.entendi")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
