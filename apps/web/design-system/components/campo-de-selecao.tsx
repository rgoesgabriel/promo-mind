"use client";

import { useId, type ReactNode } from "react";
import FormHelperText from "@mui/material/FormHelperText";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import { sxDoTamanho, type TamanhoDoCampo } from "./tamanho-do-campo";

/** Uma escolha de lista, com o rótulo acima, como todos os campos daqui. */
export function CampoDeSelecao<T extends string>({
  rotulo,
  valor,
  aoMudar,
  opcoes,
  ajuda,
  desabilitado,
  tamanho = "grande",
  rotuloOculto = false,
}: {
  rotulo: string;
  valor: T;
  aoMudar: (valor: T) => void;
  /** `selo` vai depois do rótulo (ex.: o aviso de Kids), no menu e no valor escolhido. */
  opcoes: { valor: T; label: string; selo?: ReactNode }[];
  ajuda?: ReactNode;
  desabilitado?: boolean;
  /** A altura do campo (ver `TamanhoDoCampo`). O padrão, `grande`, é o do formulário; filtros usam `pequeno` ou `medio`. */
  tamanho?: TamanhoDoCampo;
  /** Tira o rótulo da vista e o deixa só para o leitor de tela (`aria-label`): para o filtro que se explica sozinho pelo valor escolhido ("Todos os estados"). */
  rotuloOculto?: boolean;
}) {
  const id = useId();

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
        </Typography>
      )}
      {/*
        O menu tem TETO de altura.

        <p>Sem ele, uma lista de vinte e sete estados abre do topo ao rodapé da tela e
        empurra o resto do formulário para fora da vista — e o MUI ainda tenta encaixar o
        item marcado sob o cursor, o que faz o menu nascer em lugares diferentes conforme
        a escolha atual. Com teto, ele nasce sempre no mesmo lugar e rola por dentro.</p>
      */}
      <Select
        id={id}
        value={valor}
        disabled={desabilitado}
        onChange={(e) => aoMudar(e.target.value as T)}
        MenuProps={{ slotProps: { paper: { sx: { maxHeight: 320 } } } }}
        SelectDisplayProps={rotuloOculto ? { "aria-label": rotulo } : undefined}
        sx={sxDoTamanho(tamanho, "select")}
      >
        {opcoes.map((o) => (
          <MenuItem key={o.valor} value={o.valor}>
            {o.selo ? (
              <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                <span>{o.label}</span>
                {o.selo}
              </Stack>
            ) : (
              o.label
            )}
          </MenuItem>
        ))}
      </Select>
      {ajuda ? <FormHelperText component="div">{ajuda}</FormHelperText> : null}
    </Stack>
  );
}
