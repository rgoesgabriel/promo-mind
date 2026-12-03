"use client";

import type { ReactNode } from "react";
import NextLink from "next/link";
import Chip from "@mui/material/Chip";

/**
 * Os tons possíveis de um selo. São os mesmos do app, e a escolha carrega sentido:
 * `atencao` é o que espera alguém, `sucesso` é o que está resolvido, `perigo` é o que deu
 * errado, `info` é o que só informa, `neutro` é o que não vale destaque. `masculino` (azul) e
 * `feminino` (rosa) são do gênero do jogador: um dado de perfil, e não uma situação.
 */
export type TomDoSelo =
  "neutro" | "atencao" | "sucesso" | "perigo" | "info" | "ouro" | "masculino" | "feminino";

/**
 * Selo de situação.
 *
 * <p>Hoje ele é uma casca fina: o DESENHO (fundo da cor a 16%, letra no passo legível da
 * rampa, canto de 8px, peso 700) vive no tema, em `MuiChip`, e vale para qualquer `Chip` da
 * web. O que sobra aqui é o vocabulário: as telas falam "atenção" e "perigo", que é como o
 * produto pensa, e não "warning" e "error", que é como a biblioteca chama.</p>
 *
 * <p>Manter o nome próprio tem um motivo prático: no dia em que "atenção" precisar de outro
 * tom, a troca acontece nesta tabela e não em cinquenta telas.</p>
 *
 * <p>Com `href` o selo é um LINK (o realce ao passar o mouse e o foco são os do tema para
 * `Chip` clicável): é o "Etapa 2 de 4 · Circuito X" do torneio, que leva à página do circuito.
 * Um selo é informação; só vira link quando o destino é óbvio pelo que ele diz.</p>
 *
 * <p>Com `aoClicar` o selo é um BOTÃO (o mesmo realce e foco do tema, e Enter/Espaço o acionam): o "2 categorias" da lista de Inscritos abre o diálogo do jogador, onde a
 * contagem se explica. Mesma regra do link: só quando o que ele abre é óbvio pelo que ele diz.</p>
 */
const COR: Record<
  TomDoSelo,
  "default" | "warning" | "success" | "error" | "info" | "masculino" | "feminino"
> = {
  neutro: "default",
  atencao: "warning",
  sucesso: "success",
  perigo: "error",
  info: "info",
  // "Ouro" era o destaque dourado do app; na web ele é o mesmo âmbar da atenção.
  ouro: "warning",
  masculino: "masculino",
  feminino: "feminino",
};

export function Selo({
  children,
  tom = "neutro",
  tamanho = "small",
  icone,
  href,
  aoClicar,
}: {
  children: ReactNode;
  tom?: TomDoSelo;
  tamanho?: "small" | "medium";
  icone?: ReactNode;
  /** Faz do selo um link para este endereço da própria web. */
  href?: string;
  /** Faz do selo um botão que chama isto. Sem efeito junto de `href`. */
  aoClicar?: () => void;
}) {
  if (href) {
    return <Chip component={NextLink} href={href} clickable size={tamanho} color={COR[tom]} icon={icone as never} label={children} />;
  }
  if (aoClicar) {
    return <Chip clickable onClick={aoClicar} size={tamanho} color={COR[tom]} icon={icone as never} label={children} />;
  }
  return (
    <Chip
      size={tamanho}
      color={COR[tom]}
      icon={icone as never}
      label={children}
    />
  );
}
