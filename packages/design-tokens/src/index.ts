// Fonte única da marca PromoMind. Sem framework — só valores.
// Consumido pela config do Tamagui (mobile) e pelo tema do MUI (backoffice).

export const palette = {
  ocean: {
    50: "#E6FAF8",
    100: "#C0F2ED",
    300: "#5FDDD1",
    500: "#10B3A6",
    600: "#0E9488",
    700: "#0B7268",
    900: "#063E39",
  },
  coral: {
    50: "#FFF0EC",
    100: "#FFD8CE",
    300: "#FFB199",
    500: "#FF6F52",
    600: "#ED5636",
    700: "#C8421F",
  },
  // O rosa do gênero feminino, o mesmo do selo de gênero no avatar do ranking de grupo misto (o azul do masculino é o `semantic.info`).
  // 500 é o PREENCHIMENTO (selo, fundo diluído); a TINTA de texto sai de `themes.*.pink`, que escurece no claro e clareia no escuro.
  pink: {
    300: "#F08BBF",
    500: "#E0529C",
    700: "#B8307A",
  },
  sun: {
    100: "#FFF3CC",
    400: "#FFD24D",
    500: "#FFC01F",
    600: "#E0A500",
  },
  semantic: {
    success: "#2FBF71",
    warning: "#FFB020",
    error: "#E5484D",
    info: "#3B82F6",
  },
  // Ouro, prata e bronze do pódio e da classificação. Estavam copiados à mão em quatro telas
  // (Resultados, Ranking, categoria, arena). Fundo ou marcação: não serve de cor de texto.
  medal: {
    gold: "#F5B301",
    silver: "#AEB6BD",
    bronze: "#CD7F32",
  },
  // Acentos vívidos para dados/gráficos — pop sobre o tema escuro (estilo Apple Health).
  vivid: {
    purple: "#A78BFA",
    blue: "#38BDF8",
    green: "#34C759",
    red: "#FF375F",
  },
} as const;

export const themes = {
  light: {
    // Areia um pouco mais escura que o creme original (#FBF7F1, 02/10/2026): sobre o creme quase
    // branco os cards brancos e o vidro não se destacavam. A borda escureceu junto para continuar
    // visível sobre o fundo novo.
    background: "#F4EFE6",
    surface: "#FFFFFF",
    border: "#E4DBCC",
    text: "#1A2B32",
    textSecondary: "#5A6B72",
    textMuted: "#9AA7AD",
    primary: "#1A2B32",
    secondary: palette.coral[500],
    accent: palette.sun[500],
    /**
     * Dourado para TEXTO e marcações finas, que é outra coisa do `accent`.
     *
     * <p>O `accent` é o dourado de PREENCHIMENTO: ele funciona como fundo de um selo, com
     * texto escuro por cima. Como cor de letra sobre o creme do tema claro ele quase some, e
     * era o que acontecia com o selo "O QUE O SANDORA PERCEBEU" e com os rótulos do rating.</p>
     *
     * <p>Por isso o tom escurece no claro e clareia no escuro, enquanto o `accent` é o mesmo
     * ouro nos dois. Onde o dourado é fundo, use `accent`; onde é tinta, use este.</p>
     */
    gold: "#A87400",
    /**
     * As cores SEMÂNTICAS como TINTA: atenção, sucesso, erro e informação.
     *
     * <p>Mesma história do `gold` logo acima, e pelo mesmo motivo. O `palette.semantic` é a
     * cor de PREENCHIMENTO — ela existe para ser fundo de selo, bolinha de situação, barra
     * cheia — e nesses lugares o tom vivo é o certo. Como letra sobre o creme do tema claro,
     * ele simplesmente não se lê: o amarelo de atenção dá 1,7:1 de contraste, quando o mínimo
     * para texto é 4,5:1. Era o caso do aviso "pagamento em análise", que sumia na tela.</p>
     *
     * <p>Por isso estes quatro escurecem no claro e ficam vivos no escuro, enquanto o
     * `palette.semantic` é o mesmo tom nos dois. <b>Onde a cor é fundo, use o palette; onde é
     * tinta (texto ou ícone), use estes.</b></p>
     */
    warning: "#B45309",
    success: "#1B7F4B",
    danger: "#C2282D",
    info: "#1D5FD0",
    /** O rosa do gênero feminino como TINTA (texto e ícone): o passo escuro, que passa de 4,5:1 sobre o creme. O fundo é `palette.pink[500]`. */
    pink: palette.pink[700],
  },
  dark: {
    background: "#08090F", // quase-preto com leve tint azul-arroxeado (vibe do banner) — cards "flutuam" sobre ele
    surface: "#1C1C1E", // cinza dos cards (paper) sobre o preto
    border: "#3A3A44", // divider — visível sobre os backgrounds
    text: "#F4F4F6",
    textSecondary: "#B2B2BB", // um pouco mais forte — o preto absoluto apagava o secundário
    textMuted: "#8C8C95", // idem para hints/legendas
    primary: "#F4F4F6",
    secondary: "#FF7A59",
    accent: "#FFD24D",
    gold: "#FFD24D",
    // No escuro a tinta é a própria cor viva: sobre o quase-preto ela passa de 9:1 no amarelo
    // e de 4,3:1 no vermelho. Escurecer aqui faria o oposto do que a mudança existe para
    // fazer. O vermelho e o azul clareiam um pouco para folgarem no mesmo teto.
    warning: palette.semantic.warning,
    success: palette.semantic.success,
    danger: "#FF6B6F",
    info: "#5EA0FF",
    /** O rosa do gênero feminino como TINTA: no escuro o passo claro, que lê bem sobre o quase-preto. */
    pink: palette.pink[300],
  },
} as const;

// Escalas — em px. Fecham a porta para "esse padding é 13, aquele é 15".
export const space = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
} as const;

export const radius = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 24,
  round: 9999,
} as const;

export const fontSize = {
  1: 12,
  2: 14,
  3: 16,
  4: 18,
  5: 20,
  6: 24,
  7: 30,
  8: 36,
} as const;

// Nomes das fontes carregadas (Fredoka no corpo, via @expo-google-fonts/fredoka no mobile; antes
// era a Inter, trocada em 30/09/2026).
// `display*` = fonte da MARCA (Poppins), o mesmo desenho do wordmark "PromoMind";
// reservada para títulos de destaque (banners/heros), não pro corpo do app.
export const fontFamily = {
  light: "Fredoka_300Light",
  regular: "Fredoka_400Regular",
  medium: "Fredoka_500Medium",
  semibold: "Fredoka_600SemiBold",
  display: "Poppins_800ExtraBold",
  displayBold: "Poppins_700Bold",
  displayAlt: "Baloo2_800ExtraBold", // display arredondado/divertido (banners lúdicos)
} as const;

// Gradientes da marca (topo → base), para dar volume/brilho aos elementos.
export const gradients = {
  primary: ["#35CDBD", "#10B3A6", "#0C8377"],
  // Identidade global (teal → roxo): preenchimento e bordas de botões, toggles, tabs.
  brand: ["#12A79D", "#6E4FD6"],
} as const;

export type ThemeName = keyof typeof themes;
export type ThemeColors = { [K in keyof (typeof themes)["light"]]: string };

export { MARCA } from "./marca";
