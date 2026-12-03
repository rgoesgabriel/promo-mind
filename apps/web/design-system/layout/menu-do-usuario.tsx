"use client";

import { useState } from "react";
import Avatar from "@mui/material/Avatar";
import IconButton from "@mui/material/IconButton";

import { PainelDoUsuario } from "@/features/auth/painel-do-usuario";
import { useMe } from "@/features/auth/use-me";
import { rem } from "@/lib/rem";
import { useT } from "@/lib/traducao";

/**
 * O rosto no canto do cabeçalho: abre o painel da conta.
 *
 * <p>O avatar fica aqui, no layout, mas o conteúdo do painel mora em `features/auth`: o que
 * ele mostra (nome, usuário, sair) é assunto de sessão, não de casca.</p>
 *
 * <p>Não há foto: o avatar é a inicial do nome. Quando a API passar a ter foto, é aqui (e no painel) que ela entra.</p>
 */
export function MenuDoUsuario() {
  const t = useT();
  const [aberto, setAberto] = useState(false);
  const { data: eu } = useMe();
  const nome = eu?.name ?? eu?.username ?? "";

  return (
    <>
      <IconButton onClick={() => setAberto(true)} size="small" aria-label={t("conta.titulo")} aria-haspopup="dialog">
        {/*
          O aro na cor da marca: ele diz "este é você" e usa a cor que só a marca usa.

          <p>`outline`, e não `border`: a borda entraria na conta dos 32px e encolheria o rosto; o contorno cresce para fora e
          ainda acompanha o círculo. O respiro de 2px separa o aro da inicial, senão ele parece uma moldura colada.</p>
        */}
        <Avatar
          sx={{
            width: 32,
            height: 32,
            fontSize: rem(14),
            outline: "2px solid",
            outlineColor: "primary.main",
            outlineOffset: 2,
          }}
        >
          {nome.slice(0, 1).toUpperCase()}
        </Avatar>
      </IconButton>
      <PainelDoUsuario aberto={aberto} onFechar={() => setAberto(false)} />
    </>
  );
}
