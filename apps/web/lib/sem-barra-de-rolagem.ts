/**
 * A rolagem que funciona SEM mostrar a barra: o fragmento de `sx` das fileiras que rolam na horizontal (a tira de dias da Agenda, os atalhos fixados, as faixas
 * de pessoas). A barra do sistema numa fileira de cartões é ruído e come altura; o gesto, a roda e o teclado continuam rolando.
 */
export const SEM_BARRA_DE_ROLAGEM = {
  scrollbarWidth: "none",
  "&::-webkit-scrollbar": { display: "none" },
} as const;
