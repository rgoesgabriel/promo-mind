"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import { loginSchema, type LoginInput } from "@promomind/schemas";

import { CampoDeTexto } from "@/design-system";
import { ENTRADA_DE_DESENVOLVIMENTO } from "@/lib/entrada-de-desenvolvimento";
import { mensagemDaRota, useT } from "@/lib/traducao";

import { LayoutDeAutenticacao } from "./layout-de-autenticacao";
import { useSessaoStore } from "./sessao-store";

/**
 * A entrada: usuário e senha, e mais nada.
 *
 * <p>Não há código por e-mail ou SMS e não há login social: o formulário tem dois campos e um
 * botão. O envio passa pela rota `/api/session/login` (e não direto pela API) porque é ela que
 * guarda o refresh token no cookie `httpOnly`.</p>
 *
 * <p>A recusa (usuário ou senha errados, conta bloqueada) vai para um alerta ACIMA dos campos, e
 * não debaixo de um deles: ela não é sobre um campo só, e apontar o dedo para o usuário ou para a
 * senha diria à pessoa que errada está uma das duas coisas, que é o que a API se recusa a revelar.</p>
 *
 * @param destino para onde voltar depois de entrar: já passou por `destinoSeguro` (a página `app/page.tsx`).
 */
export function TelaDeEntrada({ destino }: { destino: string }) {
  const router = useRouter();
  const t = useT();
  const entrar = useSessaoStore((s) => s.entrar);
  const estado = useSessaoStore((s) => s.estado);

  const [falha, setFalha] = useState<string | null>(null);
  // O "Entrando…" do botão vale do clique até a PRÓXIMA TELA aparecer, e não só até o servidor responder: `router.replace` só INICIA a
  // navegação, e entre os dois o botão voltava a "Entrar" com a tela ainda aberta (e, em desenvolvimento, por vários segundos, enquanto a rota
  // compila). Aqui o estado só desliga numa falha; no sucesso ele fica ligado e some junto com a tela.
  const [enviando, setEnviando] = useState(false);

  const esquema = useMemo(() => loginSchema((chave) => t(chave) as string), [t]);
  const form = useForm<LoginInput>({
    resolver: zodResolver(esquema),
    // Em desenvolvimento a tela já traz o usuário e a senha da conta de teste (ver `lib/entrada-de-desenvolvimento`); em produção, campos vazios.
    defaultValues: { username: ENTRADA_DE_DESENVOLVIMENTO?.usuario ?? "", password: ENTRADA_DE_DESENVOLVIMENTO?.senha ?? "" },
  });

  useEffect(() => {
    if (estado === "autenticado") router.replace(destino);
  }, [estado, destino, router]);

  // Quem volta pelo botão "voltar" do navegador pode reencontrar esta página restaurada do cache (com o botão ainda em "Entrando…").
  useEffect(() => {
    const aoReexibir = (e: PageTransitionEvent) => {
      if (e.persisted) setEnviando(false);
    };
    window.addEventListener("pageshow", aoReexibir);
    return () => window.removeEventListener("pageshow", aoReexibir);
  }, []);

  async function enviar(valores: LoginInput) {
    if (enviando) return;
    setFalha(null);
    setEnviando(true);

    let resposta: Response;
    try {
      resposta = await fetch("/api/session/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(valores),
      });
    } catch {
      // Sem rede, ou o servidor nem respondeu: o botão volta ao normal e a pessoa fica na mesma tela, com o motivo no alerta.
      setFalha(t("entrar.falhaAoEnviar"));
      setEnviando(false);
      return;
    }

    if (!resposta.ok) {
      const corpo = (await resposta.json().catch(() => null)) as { erro?: string; codigo?: string } | null;
      setFalha(mensagemDaRota(corpo, t, "entrar.falhaAoEnviar"));
      // A senha errada não fica na tela para ser corrigida na mão: apaga-se, e o foco volta a ela.
      form.resetField("password");
      form.setFocus("password");
      setEnviando(false);
      return;
    }

    const { accessToken } = (await resposta.json()) as { accessToken: string };
    // `enviando` fica LIGADO de propósito: o botão só volta ao normal se a pessoa voltar a esta tela.
    entrar(accessToken);
    router.replace(destino);
  }

  return (
    <LayoutDeAutenticacao titulo={t("entrar.titulo")} descricao={t("entrar.descricao")}>
      <Stack component="form" spacing={3} onSubmit={form.handleSubmit(enviar)} noValidate>
        {falha ? <Alert severity="error">{falha}</Alert> : null}

        <Controller
          control={form.control}
          name="username"
          render={({ field, fieldState }) => (
            <CampoDeTexto
              rotulo={t("entrar.usuario")}
              valor={field.value}
              aoMudar={field.onChange}
              placeholder={t("entrar.usuarioExemplo")}
              autoComplete="username"
              maxLength={64}
              erro={fieldState.error?.message}
              autoFocus
            />
          )}
        />

        <Controller
          control={form.control}
          name="password"
          render={({ field, fieldState }) => (
            <CampoDeTexto
              rotulo={t("entrar.senha")}
              tipo="password"
              valor={field.value}
              aoMudar={field.onChange}
              autoComplete="current-password"
              maxLength={128}
              erro={fieldState.error?.message}
            />
          )}
        />

        <Button
          type="submit"
          variant="contained"
          size="large"
          loading={enviando}
          loadingPosition="start"
          // O MUI trata "carregando" como desabilitado e apaga o botão (branco a 30%, spinner quase invisível), que parece travado. Aqui ele segue com a cor de
          // sempre: o spinner e o "Entrando…" dizem que está trabalhando, e o clique continua barrado.
          sx={{
            "&.MuiButton-loading.Mui-disabled": {
              bgcolor: "primary.main",
              color: "primary.contrastText",
            },
          }}
        >
          {enviando ? t("entrar.entrando") : t("entrar.entrar")}
        </Button>
      </Stack>
    </LayoutDeAutenticacao>
  );
}
