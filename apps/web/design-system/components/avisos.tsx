"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import Alert from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";

type Tom = "success" | "error" | "info" | "warning";
type Aviso = { texto: string; tom: Tom };

const Contexto = createContext<(texto: string, tom?: Tom) => void>(() => {});

/**
 * O aviso curto depois de uma ação ("inscrição aprovada", "não deu para salvar").
 *
 * <p>Um lugar só para todos, e no rodapé: no topo ele brigaria com o cabeçalho fixo, e
 * duas telas com dois estilos de aviso é como se perde a confiança de que o sistema
 * respondeu. Erro não some sozinho tão rápido quanto sucesso, porque errar pede leitura.</p>
 */
export function ProvedorDeAvisos({ children }: { children: ReactNode }) {
  const [aviso, setAviso] = useState<Aviso | null>(null);

  const avisar = useCallback((texto: string, tom: Tom = "success") => {
    setAviso({ texto, tom });
  }, []);

  const valor = useMemo(() => avisar, [avisar]);

  return (
    <Contexto.Provider value={valor}>
      {children}
      <Snackbar
        open={Boolean(aviso)}
        autoHideDuration={aviso?.tom === "error" ? 8000 : 4000}
        onClose={() => setAviso(null)}
        /*
          Topo à DIREITA.

          <p>Embaixo ao centro, ele caía justamente sobre a ação que o disparou: o rodapé de
          um diálogo, o botão de aprovar no fim de uma linha. Quem acabou de clicar em
          "Aprovar" via o aviso cobrir o próximo "Aprovar" da fila.</p>

          <p>À direita e no alto ele fica perto de onde a confirmação já mora nesta tela — o
          sino e o avatar — e longe de tudo o que se clica em sequência.</p>
        */
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        sx={{ mt: 1 }}
      >
        <Alert
          variant="filled"
          severity={aviso?.tom ?? "success"}
          onClose={() => setAviso(null)}
          sx={{ width: "100%" }}
        >
          {aviso?.texto}
        </Alert>
      </Snackbar>
    </Contexto.Provider>
  );
}

export function useAviso() {
  return useContext(Contexto);
}
