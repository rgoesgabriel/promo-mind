"use client";

import { useId, useRef, useState, type InputHTMLAttributes, type ReactNode } from "react";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { EyeIcon, EyeSlashIcon, XIcon } from "@phosphor-icons/react";

import { useT } from "@/lib/traducao";

import { sxDoTamanho, type TamanhoDoCampo } from "./tamanho-do-campo";

/**
 * O campo de texto do produto: o rótulo fica ACIMA, e o contorno é só contorno.
 *
 * <p>O padrão do MUI é o rótulo flutuante: ele começa dentro do campo e sobe para cima da
 * borda quando você digita, abrindo um vão na moldura. Com dois campos numa tela de login
 * isso já vira um pedaço de texto encavalado na linha; e o rótulo, que é a pergunta que a
 * pessoa está respondendo, some justamente quando ela vai responder. Aqui o rótulo é um
 * texto próprio, fixo, e o campo guarda só o exemplo (o placeholder).</p>
 *
 * <p><b>Sem o atributo `name` no input.</b> Nenhum formulário daqui é enviado pelo
 * navegador (todos passam por `fetch`), então o `name` não serve a nada nosso, e alguns
 * gerenciadores de senha o usam para desenhar ícones e balões em cima da borda do campo.
 * A ligação com o rótulo é feita por `id`, que é o que a acessibilidade pede.</p>
 */
export function CampoDeTexto({
  rotulo,
  valor,
  aoMudar,
  placeholder,
  erro,
  ajuda,
  prefixo,
  autoFocus,
  autoComplete,
  inputMode,
  maxLength,
  tipo = "text",
  desabilitado,
  somenteLeitura,
  obrigatorio,
  aoSair,
  rotuloOculto,
  tamanho = "grande",
  limpavel = false,
  verificando = false,
}: {
  rotulo: string;
  valor: string;
  aoMudar: (valor: string) => void;
  placeholder?: string;
  erro?: string | null;
  ajuda?: ReactNode;
  /** Texto fixo à esquerda do que se digita (ex.: "+55"). */
  prefixo?: ReactNode;
  autoFocus?: boolean;
  autoComplete?: string;
  inputMode?: InputHTMLAttributes<HTMLInputElement>["inputMode"];
  maxLength?: number;
  /**
   * `password` esconde o que se digita e põe, no fim do campo, o botão de mostrar e ocultar (quem digita uma senha longa no celular precisa conferir).
   * Nunca mostra por padrão, e o botão não entra na conta do `limpavel`.
   */
  tipo?: "text" | "email" | "tel" | "password";
  desabilitado?: boolean;
  /**
   * Mostra o valor e não deixa mexer — sem parecer inativo.
   *
   * <p>Diferente de `desabilitado`: o campo desligado fica cinza e sai da ordem de
   * tabulação, o que é certo para "ainda não dá para preencher" e errado para "este dado
   * existe e vem de outro lugar". Aqui o texto continua legível e selecionável, e o cursor
   * avisa que não é ponto de digitação.</p>
   */
  somenteLeitura?: boolean;
  /**
   * Marca o campo como obrigatório: asterisco depois do rótulo e `aria-required` no campo.
   *
   * <p>Não usa o `required` nativo de propósito. Ele faria o navegador barrar o envio do
   * formulário com um balão próprio, e a frase do que falta é da tela (sob o campo, no tom da
   * web). O asterisco é só para o olho: o leitor de tela recebe o `aria-required`.</p>
   */
  obrigatorio?: boolean;
  /**
   * Tira o rótulo da vista e o deixa só para o leitor de tela (`aria-label`). Para o campo que se explica
   * sozinho: a aba "E-mail"/"Telefone" e o placeholder já dizem o que se digita (a entrada).
   */
  rotuloOculto?: boolean;
  /** A altura do campo (ver `TamanhoDoCampo`). O padrão, `grande`, é o do formulário; a busca e os filtros usam `pequeno` ou `medio`. */
  tamanho?: TamanhoDoCampo;
  /**
   * Mostra um X no fim do campo assim que há ao menos um caractere: ele esvazia o campo e devolve o foco a ele. É para campos de busca e de filtro; nos de formulário fica
   * desligado (o X convidaria a apagar sem querer o que a pessoa acabou de escrever).
   */
  limpavel?: boolean;
  /** Algo está sendo conferido na API a partir do que se digita (o nome está livre?): um indicador de progresso ao final do campo, no lugar do "x" de limpar. */
  verificando?: boolean;
  /** A pessoa saiu do campo. Serve a quem confere o que foi digitado só quando ela termina. */
  aoSair?: () => void;
}) {
  const id = useId();
  const t = useT();
  const campo = useRef<HTMLInputElement>(null);
  const [visivel, setVisivel] = useState(false);
  const ehSenha = tipo === "password";
  const mostrarX = limpavel && valor.length > 0 && !desabilitado && !somenteLeitura;

  return (
    <Stack spacing={0.75}>
      {rotuloOculto ? null : (
        <Typography
          component="label"
          htmlFor={id}
          variant="subtitle2"
          sx={{ color: "text.secondary" }}
        >
          {rotulo}
          {obrigatorio ? (
            <Box component="span" aria-hidden sx={{ color: "tinta.danger", ml: 0.5 }}>
              *
            </Box>
          ) : null}
        </Typography>
      )}
      <TextField
        id={id}
        type={ehSenha && visivel ? "text" : tipo}
        value={valor}
        onChange={(e) => aoMudar(e.target.value)}
        placeholder={placeholder}
        error={Boolean(erro)}
        helperText={erro ?? ajuda}
        autoFocus={autoFocus}
        autoComplete={autoComplete}
        disabled={desabilitado}
        onBlur={aoSair}
        size="medium"
        inputRef={campo}
        sx={sxDoTamanho(tamanho, "input")}
        slotProps={{
          htmlInput: {
            inputMode,
            maxLength,
            readOnly: somenteLeitura,
            "aria-required": obrigatorio || undefined,
            "aria-busy": verificando || undefined,
            "aria-label": rotuloOculto ? rotulo : undefined,
          },
          // A frase de erro aparece e some sem o foco passar por ela: a região "polite" é o que faz
          // o leitor de tela dizê-la quando a conferência termina.
          formHelperText: { "aria-live": "polite" },
          input:
            prefixo || mostrarX || verificando || ehSenha
              ? {
                  startAdornment: prefixo ? (
                    <InputAdornment position="start">
                      {/* Flex para o ícone (a lupa) centrar no campo: como bloco de texto, ele encostava no topo da caixa da linha e ficava uns 3 px acima do meio. */}
                      <Typography sx={{ color: "text.secondary", display: "flex", alignItems: "center" }}>
                        {prefixo}
                      </Typography>
                    </InputAdornment>
                  ) : undefined,
                  endAdornment: ehSenha ? (
                    <InputAdornment position="end">
                      <IconButton
                        edge="end"
                        size="small"
                        aria-label={visivel ? t("entrar.ocultarSenha") : t("entrar.mostrarSenha")}
                        aria-pressed={visivel}
                        onClick={() => setVisivel((v) => !v)}
                        // O foco fica no campo: tirar o foco de quem está digitando para mostrar a senha é o que faz o teclado do celular fechar.
                        onMouseDown={(e) => e.preventDefault()}
                        sx={{ color: "text.secondary" }}
                      >
                        {visivel ? <EyeSlashIcon size={20} /> : <EyeIcon size={20} />}
                      </IconButton>
                    </InputAdornment>
                  ) : verificando ? (
                    <InputAdornment position="end">
                      <CircularProgress size={18} color="inherit" aria-hidden sx={{ color: "text.secondary" }} />
                    </InputAdornment>
                  ) : mostrarX ? (
                    <InputAdornment position="end">
                      <IconButton
                        edge="end"
                        size="small"
                        aria-label={t("acoes.limpar")}
                        onClick={() => {
                          aoMudar("");
                          campo.current?.focus();
                        }}
                        sx={{ color: "text.secondary" }}
                      >
                        <XIcon size={16} weight="bold" />
                      </IconButton>
                    </InputAdornment>
                  ) : undefined,
                }
              : undefined,
        }}
      />
    </Stack>
  );
}
