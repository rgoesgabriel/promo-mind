"use client";

import { useId } from "react";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";

import { useIdioma } from "@/lib/idioma";

import { sxDoTamanho, type TamanhoDoCampo } from "./tamanho-do-campo";

/**
 * Data, ou data e hora.
 *
 * <p>Era o campo nativo do navegador. Ele resolvia o básico e errava o resto: a máscara
 * aparecia como `dd/mm/aaaa, --:--` antes de qualquer coisa ser digitada, o calendário era
 * o do sistema operacional (cada um com um desenho), e ele ignorava o tema — no escuro,
 * abria um calendário claro. Num formulário em que a data é a informação mais consequente,
 * isso é muito para deixar por conta do navegador.</p>
 *
 * <p>O que entra e sai continua sendo o texto de PAREDE ("2026-10-12T08:00"), e não um
 * instante. A tradução para o fuso da quadra é de quem chama, com `paraCampoDeDataHora` e
 * `deCampoDeDataHora`: misturar as duas coisas aqui dentro daria um componente que ora fala
 * em texto, ora em instante.</p>
 */
function paraData(texto: string): Date | null {
  if (!texto) return null;
  // O texto é de parede: lido sem "Z", o `Date` o interpreta no fuso da máquina, que é
  // exatamente o que o calendário precisa mostrar.
  const d = new Date(texto.length <= 10 ? `${texto}T00:00` : texto);
  return Number.isNaN(d.getTime()) ? null : d;
}

function deData(d: Date | null, comHora: boolean): string {
  if (!d || Number.isNaN(d.getTime())) return "";
  const p = (n: number) => String(n).padStart(2, "0");
  const dia = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  return comHora ? `${dia}T${p(d.getHours())}:${p(d.getMinutes())}` : dia;
}

export function CampoDeData({
  rotulo,
  valor,
  aoMudar,
  comHora,
  minimo,
  maximo,
  erro,
  ajuda,
  desabilitado,
  autoFocus,
  tamanho = "grande",
}: {
  rotulo: string;
  valor: string;
  aoMudar: (valor: string) => void;
  /** Escolhe data E hora. */
  comHora?: boolean;
  minimo?: string;
  maximo?: string;
  erro?: string | null;
  ajuda?: string;
  desabilitado?: boolean;
  autoFocus?: boolean;
  /** A altura do campo (ver `TamanhoDoCampo`); o padrão é o do formulário. */
  tamanho?: TamanhoDoCampo;
}) {
  const id = useId();
  const idioma = useIdioma();
  const Picker = comHora ? DateTimePicker : DatePicker;
  // O Brasil conta as horas de 0 a 23; quem lê em inglês conta com AM e PM. Forçar 24h ali
  // seria trocar a convenção de quem digita por uma que ele não usa.
  const vinteEQuatroHoras = idioma !== "en";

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
      <Picker
        value={paraData(valor)}
        onChange={(d) => aoMudar(deData(d, Boolean(comHora)))}
        minDate={minimo ? (paraData(minimo) ?? undefined) : undefined}
        maxDate={maximo ? (paraData(maximo) ?? undefined) : undefined}
        disabled={desabilitado}
        /*
          `minimo` com hora ("2026-10-30T14:00") vale também para o relógio: no dia do mínimo, as horas e os minutos que já passaram ficam apagados.
          O seletor de data pura não conhece `minDateTime`, como o `ampm`.
        */
        {...(comHora && minimo?.includes("T") ? { minDateTime: paraData(minimo) ?? undefined } : {})}
        /*
          `ampm` só existe no seletor COM hora.
          <p>Passá-lo ao seletor de data pura não é inofensivo: ele não conhece a
          propriedade, deixa escorrer até o elemento do DOM e o React reclama de um atributo
          booleano inválido.</p>
        */
        {...(comHora && vinteEQuatroHoras ? { ampm: false } : {})}
        /*
          Sem `format` fixo: quem decide a ordem é o IDIOMA do calendário (ver `providers`).
          "22/09/2026" e "09/22/2026" são a mesma data escrita por quem lê o dia primeiro e
          por quem lê o mês primeiro, e um formato fixo obrigaria metade das pessoas a
          digitar ao contrário do que leem.
        */
        slotProps={{
          textField: {
            id,
            autoFocus,
            error: Boolean(erro),
            helperText: erro ?? ajuda,
            fullWidth: true,
            sx: sxDoTamanho(tamanho, "data"),
          },
        }}
      />
    </Stack>
  );
}
