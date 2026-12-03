"use client";

import { useId } from "react";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";

import { sxDoTamanho, type TamanhoDoCampo } from "./tamanho-do-campo";

/**
 * Um número inteiro pequeno: pontos, horas, quantidade de categorias.
 *
 * <p>O valor vive como TEXTO, e não como número. Um campo numérico controlado por número
 * não deixa apagar o que está lá para digitar outra coisa: apagar o "2" produziria `NaN`,
 * que vira "2" de volta na mesma tecla. Quem chama converte na hora de salvar.</p>
 *
 * <p>Tem o tamanho do formulário (`grande`, 59 px), o mesmo do campo de texto e da seleção: sem `size="medium"` o `TextField` cai no "denso" do tema (43 px) e o número
 * ficava menor que os campos do lado, na mesma tela.</p>
 */
export function CampoDeNumero({
  rotulo,
  valor,
  aoMudar,
  minimo = 0,
  maximo,
  ajuda,
  desabilitado,
  placeholder,
  erro,
  larguraTotal,
  aoSair,
  tamanho = "grande",
}: {
  rotulo: string;
  valor: string;
  aoMudar: (valor: string) => void;
  minimo?: number;
  maximo?: number;
  ajuda?: string;
  desabilitado?: boolean;
  /** O que o campo vazio diz ("Sem limite"). */
  placeholder?: string;
  /** Texto de erro: pinta o campo e troca a ajuda. */
  erro?: string | null;
  /** O campo ocupa a largura toda do lugar onde está (duas colunas num diálogo, por exemplo). */
  larguraTotal?: boolean;
  /** A pessoa saiu do campo: quem chama arruma o que ficou digitado (um campo apagado volta a ter número). */
  aoSair?: () => void;
  /** A altura do campo (ver `TamanhoDoCampo`). O padrão, `grande`, é o do formulário. */
  tamanho?: TamanhoDoCampo;
}) {
  const id = useId();

  return (
    <Stack spacing={0.75}>
      <Typography
        component="label"
        htmlFor={id}
        variant="subtitle2"
        sx={{ color: "text.secondary" }}
      >
        {rotulo}
      </Typography>
      <TextField
        id={id}
        type="number"
        value={valor}
        onChange={(e) => aoMudar(e.target.value)}
        onBlur={aoSair}
        fullWidth={larguraTotal}
        helperText={erro || ajuda}
        error={Boolean(erro)}
        placeholder={placeholder}
        disabled={desabilitado}
        size="medium"
        sx={sxDoTamanho(tamanho, "input")}
        slotProps={{ htmlInput: { min: minimo, max: maximo, inputMode: "numeric" } }}
      />
    </Stack>
  );
}
