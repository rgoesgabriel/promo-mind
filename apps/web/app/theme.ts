import type {} from "@mui/x-date-pickers/themeAugmentation";
import { createTheme, type PaletteColor, type PaletteColorOptions, type Theme } from "@mui/material/styles";
import { fontSize, radius, space } from "@promomind/design-tokens";

import { rem } from "@/lib/rem";

import {
  cinza,
  comAlfa,
  error,
  feminino,
  info,
  masculino,
  OPACIDADE_DO_SELO,
  papeis,
  primary,
  secondary,
  success,
  warning,
} from "./paleta";

/**
 * O realce do selo CLICÁVEL (o filtro) ao passar o mouse: o mesmo fundo, só com um pouco mais de corpo. O padrão do MUI troca o fundo por um tom CHEIO da cor, e a letra do selo (que
 * é o tom legível sobre o fundo claro do selo) deixa de ser lida em cima dele: o filtro ativo ficava ilegível ao pousar o mouse.
 */
const realceAoPassar = (cor: string) => ({ "&.MuiChip-clickable:hover, &.MuiChip-clickable:focus-visible": { backgroundColor: comAlfa(cor, OPACIDADE_DO_SELO + 0.08) } });

/**
 * O tema é a FONTE ÚNICA do visual da web. Nenhuma tela inventa cor, raio ou espaçamento:
 * o que está aqui vale em todo lugar, e o que falta aqui vira componente do catálogo.
 *
 * <p>As CORES vêm de `./paleta`, que é da web e só dela (ver a nota lá sobre a separação
 * com o aplicativo). As escalas que não são cor (espaço, raio, tamanho de fonte) continuam
 * vindo de `@promomind/design-tokens`, porque ali as duas frentes querem o mesmo ritmo.</p>
 */

/**
 * As cores semânticas como TINTA (texto e ícone), separadas das de PREENCHIMENTO.
 *
 * <p>É a mesma ideia da rampa: `main` preenche, `dark`/`light` escrevem. Estes atalhos
 * existem porque as telas pedem a tinta o tempo todo (um valor em vermelho, um prazo em
 * âmbar) e `palette.error.dark` diria a coisa certa no claro e a errada no escuro.</p>
 */
export interface TintaSemantica {
  warning: string;
  success: string;
  danger: string;
  info: string;
  /** A tinta do gênero (o selo "Masculino" e o "Feminino"): o azul e o rosa da paleta. */
  masculino: string;
  feminino: string;
  /** Mantido pelo nome antigo: hoje é a tinta de atenção, que é o âmbar da rampa. */
  gold: string;
  /**
   * A marca (lilás) e a secundária (índigo) como LETRA e ícone: o passo escuro da rampa no tema claro e o claro no escuro. Vêm por tema (e não de uma conta com `theme.palette.mode`,
   * que com variáveis CSS fica sempre no claro) para o ícone lilás de um indicador não sumir no fundo escuro.
   */
  primary: string;
  secondary: string;
}

/** A cor que diz ONDE VOCÊ ESTÁ (item de menu ativo, destaque de seleção). */
export interface CorDaMarca {
  main: string;
  contrastText: string;
}

declare module "@mui/material/styles" {
  interface Palette {
    tinta: TintaSemantica;
    marca: CorDaMarca;
    masculino: PaletteColor;
    feminino: PaletteColor;
  }
  interface PaletteOptions {
    tinta?: TintaSemantica;
    marca?: CorDaMarca;
    masculino?: PaletteColorOptions;
    feminino?: PaletteColorOptions;
  }
  interface TypeBackground {
    neutro: string;
  }
}

// O selo do gênero: `<Chip color="masculino" />` e `color="feminino"` (ver `MuiChip`, mais abaixo).
declare module "@mui/material/Chip" {
  interface ChipPropsColorOverrides {
    masculino: true;
    feminino: true;
  }
}

const tintaClara: TintaSemantica = {
  warning: papeis.claro.tinta.warning,
  success: papeis.claro.tinta.success,
  danger: papeis.claro.tinta.error,
  info: papeis.claro.tinta.info,
  masculino: papeis.claro.tinta.masculino,
  feminino: papeis.claro.tinta.feminino,
  gold: papeis.claro.tinta.warning,
  primary: primary.dark,
  secondary: secondary.dark,
};

const tintaEscura: TintaSemantica = {
  warning: papeis.escuro.tinta.warning,
  success: papeis.escuro.tinta.success,
  danger: papeis.escuro.tinta.error,
  info: papeis.escuro.tinta.info,
  masculino: papeis.escuro.tinta.masculino,
  feminino: papeis.escuro.tinta.feminino,
  gold: papeis.escuro.tinta.warning,
  primary: primary.light,
  secondary: secondary.light,
};

export const theme = createTheme({
  cssVariables: { colorSchemeSelector: "class" },

  colorSchemes: {
    light: {
      palette: {
        primary,
        secondary,
        info,
        success,
        warning,
        error,
        grey: cinza,
        text: {
          primary: papeis.claro.texto.principal,
          secondary: papeis.claro.texto.secundario,
          disabled: papeis.claro.texto.desabilitado,
        },
        background: {
          default: papeis.claro.fundo.padrao,
          paper: papeis.claro.fundo.papel,
          neutro: papeis.claro.fundo.neutro,
        },
        divider: papeis.claro.divisor,
        masculino,
        feminino,
        tinta: tintaClara,
        marca: { main: primary.main, contrastText: primary.contrastText },
      },
    },
    dark: {
      palette: {
        primary,
        secondary,
        info,
        success,
        warning,
        error,
        grey: cinza,
        text: {
          primary: papeis.escuro.texto.principal,
          secondary: papeis.escuro.texto.secundario,
          disabled: papeis.escuro.texto.desabilitado,
        },
        background: {
          default: papeis.escuro.fundo.padrao,
          paper: papeis.escuro.fundo.papel,
          neutro: papeis.escuro.fundo.neutro,
        },
        divider: papeis.escuro.divisor,
        masculino,
        feminino,
        tinta: tintaEscura,
        // No escuro a cor cheia perde contraste contra o cinza do cartão; quem marca o
        // item ativo é o passo claro da rampa.
        marca: { main: primary.light, contrastText: cinza[900] },
      },
    },
  },

  // Os breakpoints são os padrão do MUI, de propósito: o que muda por faixa está escrito
  // nas telas (tabela vira lista de cartões abaixo de `md`), não em números novos que
  // ninguém lembraria. Ver docs/16-web-gestao-da-arena.md, seção 4.2.
  //   xs 0 | sm 600 | md 900 | lg 1200 | xl 1536

  shape: { borderRadius: radius[3] },

  spacing: space[2], // 8px: theme.spacing(2) = 16 = space[4]

  typography: {
    // A letra que a pessoa escolheu em "Sua conta" (`lib/fonte-do-app.ts`); sem escolha, a Fredoka. Ver `globals.css`.
    fontFamily: "var(--fonte-do-app)",
    h1: { fontSize: rem(fontSize[8]), fontWeight: 700, letterSpacing: -0.5 },
    h2: { fontSize: rem(fontSize[7]), fontWeight: 700, letterSpacing: -0.4 },
    h3: { fontSize: rem(fontSize[6]), fontWeight: 600, letterSpacing: -0.3 },
    h4: { fontSize: rem(fontSize[5]), fontWeight: 600 },
    h5: { fontSize: rem(fontSize[4]), fontWeight: 600 },
    h6: { fontSize: rem(fontSize[3]), fontWeight: 600 },
    subtitle1: { fontSize: rem(fontSize[3]), fontWeight: 500 },
    subtitle2: { fontSize: rem(fontSize[2]), fontWeight: 600 },
    body1: { fontSize: rem(fontSize[3]) },
    body2: { fontSize: rem(fontSize[2]) },
    caption: { fontSize: rem(fontSize[1]) },
    // O texto dos botões (e das abas, que o herdam): 15 e bold 700, um passo acima do corpo secundário (14) para o rótulo de ação se destacar.
    button: { fontSize: rem(15), fontWeight: 700, textTransform: "none" },
  },

  components: {
    MuiCssBaseline: {
      styleOverrides: {
        // A rolagem sempre visível evita o pulo de 15px ao abrir um diálogo.
        body: { scrollbarGutter: "stable" },
      },
    },

    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        // O MUI dá a cada tamanho o próprio `font-size` (13, 14 e 15), sem olhar a tipografia do tema: aqui eles sobem um passo
        // (13, 15 e 16) e o peso é 700, o mesmo em todos.
        root: { borderRadius: radius[2], paddingInline: space[4], fontWeight: 700 },
        sizeSmall: { fontSize: rem(13) },
        sizeMedium: { minHeight: 40, fontSize: rem(15) },
        // Alvo de toque de 44px nas telas pequenas: a mesma pessoa usa isto na quadra.
        sizeLarge: { minHeight: 48, fontSize: rem(16) },
      },
    },

    /**
     * O SELO, em versão suave: fundo da própria cor a 16%, letra no passo legível da rampa.
     *
     * <p>É a peça mais repetida do painel (situação de torneio, de pagamento, de partida), e
     * por isso ela é definida aqui uma vez: quem escrever `<Chip color="success" />` numa
     * tela qualquer recebe o mesmo desenho, nos dois temas, sem escolher cor nenhuma.</p>
     *
     * <p>Cantos de 8px e não pílula: lado a lado numa coluna de tabela, a pílula alonga a
     * palavra e desalinha a leitura da linha.</p>
     */
    MuiChip: {
      defaultProps: { size: "small" },
      styleOverrides: {
        root: ({ theme }: { theme: Theme }) => ({
          borderRadius: radius[2],
          fontWeight: 700,
          backgroundColor: comAlfa(cinza[500], OPACIDADE_DO_SELO),
          color: (theme.vars ?? theme).palette.text.secondary,
          ...realceAoPassar(cinza[500]),
        }),
        sizeSmall: { height: 24, fontSize: rem(fontSize[1]), paddingInline: 2 },
        sizeMedium: { height: 28, fontSize: rem(fontSize[2]), paddingInline: 4 },
        label: { paddingInline: space[2] },
        // Primária e secundária não têm atalho em `tinta` (as telas raramente pedem a
        // marca como letra), então a troca por tema é feita aqui mesmo.
        colorPrimary: ({ theme }: { theme: Theme }) => ({
          backgroundColor: comAlfa(primary.main, OPACIDADE_DO_SELO),
          ...realceAoPassar(primary.main),
          color: primary.dark,
          ...theme.applyStyles("dark", { color: primary.light }),
        }),
        colorSuccess: ({ theme }: { theme: Theme }) => ({
          backgroundColor: comAlfa(success.main, OPACIDADE_DO_SELO),
          ...realceAoPassar(success.main),
          color: (theme.vars ?? theme).palette.tinta.success,
        }),
        colorWarning: ({ theme }: { theme: Theme }) => ({
          backgroundColor: comAlfa(warning.main, OPACIDADE_DO_SELO),
          ...realceAoPassar(warning.main),
          color: (theme.vars ?? theme).palette.tinta.warning,
        }),
        colorError: ({ theme }: { theme: Theme }) => ({
          backgroundColor: comAlfa(error.main, OPACIDADE_DO_SELO),
          ...realceAoPassar(error.main),
          color: (theme.vars ?? theme).palette.tinta.danger,
        }),
        colorInfo: ({ theme }: { theme: Theme }) => ({
          backgroundColor: comAlfa(info.main, OPACIDADE_DO_SELO),
          ...realceAoPassar(info.main),
          color: (theme.vars ?? theme).palette.tinta.info,
        }),
        colorSecondary: ({ theme }: { theme: Theme }) => ({
          backgroundColor: comAlfa(secondary.main, OPACIDADE_DO_SELO),
          ...realceAoPassar(secondary.main),
          color: secondary.dark,
          ...theme.applyStyles("dark", { color: secondary.light }),
        }),
      },
      // O selo do gênero (`color="masculino"` e `"feminino"`, as cores a mais do `ChipPropsColorOverrides`): o mesmo desenho dos outros, com o azul e o rosa da paleta.
      variants: [
        {
          props: { color: "masculino" },
          style: ({ theme }: { theme: Theme }) => ({
            backgroundColor: comAlfa(masculino.main, OPACIDADE_DO_SELO),
            ...realceAoPassar(masculino.main),
            color: (theme.vars ?? theme).palette.tinta.masculino,
          }),
        },
        {
          props: { color: "feminino" },
          style: ({ theme }: { theme: Theme }) => ({
            backgroundColor: comAlfa(feminino.main, OPACIDADE_DO_SELO),
            ...realceAoPassar(feminino.main),
            color: (theme.vars ?? theme).palette.tinta.feminino,
          }),
        },
      ],
    },

    /**
     * A inicial do avatar SEM FOTO.
     *
     * <p>O padrão do MUI pinta o fundo de cinza 400 e a letra com a cor de fundo da página. No escuro isso funciona (letra quase preta sobre cinza claro), mas no CLARO a letra vira
     * branca sobre um cinza claro: contraste de 1,6:1, e a inicial some. No claro o fundo passa a ser o cinza 300 e a letra o cinza 700 (cerca de 7:1); o escuro fica como estava.</p>
     */
    MuiAvatar: {
      styleOverrides: {
        colorDefault: ({ theme }: { theme: Theme }) => ({
          ...theme.applyStyles("light", { backgroundColor: cinza[300], color: cinza[700] }),
        }),
      },
    },

    MuiTextField: {
      // Denso por padrão: estas são telas de cadastro, com muitos campos por vez.
      defaultProps: { size: "small", fullWidth: true },
    },

    /**
     * A letra DE QUEM DIGITA: semibold e um tamanho acima do corpo (18, o `fontSize[4]` do aplicativo, que tem o campo no
     * mesmo peso e tamanho). O que a pessoa escreve ou escolhe é o assunto do campo e tem de se destacar do rótulo e do
     * texto de apoio.
     *
     * <p>Está no TEMA, no `InputBase`, porque ele é a base de tudo que recebe texto ou escolha: o campo de texto, o `Select`,
     * o `Autocomplete` e os campos de data. Cada tela que acertasse o seu deixaria de fora justamente os que ela não
     * escolhe. O marcador (placeholder) fica no peso normal: semibold nele pareceria um valor já preenchido.</p>
     */
    MuiInputBase: {
      styleOverrides: {
        input: {
          fontSize: rem(fontSize[4]),
          fontWeight: 600,
          "&::placeholder": { fontWeight: 400 },
        },
      },
    },

    // O campo de data do MUI X não é um `InputBase`: tem a própria base, e sem isto ficava no corpo normal ao lado dos outros.
    MuiPickersInputBase: {
      styleOverrides: {
        root: { fontSize: rem(fontSize[4]), fontWeight: 600 },
      },
    },

    /**
     * Todo menu suspenso tem um desenho só: o do painel flutuante que a antiga barra lateral usava nos submenus.
     *
     * <p>Ele já era o melhor menu da casa: recuo em volta para o realce do item não vazar
     * até a borda, cantos arredondados no item e altura de linha confortável. O menu padrão
     * do MUI, ao lado, parecia de outro produto — itens colados nas bordas, cantos retos,
     * realce em faixa cheia.</p>
     *
     * <p>Está no TEMA, e não em cada componente, porque "menu" aqui inclui coisas que a
     * tela não escolhe: o de cada `Select` é montado pelo MUI por dentro. Padronizar caso a
     * caso deixaria de fora justamente os que aparecem mais.</p>
     */
    MuiMenu: {
      styleOverrides: {
        paper: { padding: space[1] },
        list: { padding: 0, display: "flex", flexDirection: "column", gap: 2 },
      },
    },

    MuiMenuItem: {
      styleOverrides: {
        root: {
          borderRadius: radius[2],
          minHeight: 40,
          paddingInline: space[3],
        },
      },
    },

    /**
     * O cartão é ELEVADO, não contornado.
     *
     * <p>Era uma borda de 1px. Ela cumpria o papel de separar do fundo e cobrava caro por
     * isso: numa grade de dez cartões, dez retângulos riscados competem entre si e a tela
     * vira uma planilha. A sombra separa pelo mesmo motivo e desaparece quando não se olha
     * para ela, que é o comportamento certo para uma moldura.</p>
     *
     * <p>Duas sombras sobrepostas, e não uma: a primeira, de um pixel e quase preta, é o
     * contato do cartão com o fundo (faz a vez do fio de borda); a segunda, curta e fraca,
     * é a altura. Uma sombra só teria de escolher entre marcar a aresta e sugerir
     * distância.</p>
     *
     * <p><b>Os números são baixos de propósito.</b> A primeira tentativa usou 8px de
     * deslocamento com 16 de borrão, e numa grade de dez cartões aquilo vira um relevo que
     * disputa com o conteúdo: cada cartão parecia pedir para ser clicado. A sombra aqui não
     * é para ser vista, é para separar — dois pixels bastam para a aresta existir.</p>
     *
     * <p>No tema escuro ela é mais forte. Sombra é ausência de luz, e num fundo já escuro
     * a mesma opacidade do tema claro simplesmente não aparece.</p>
     */
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: ({ theme }: { theme: Theme }) => ({
          backgroundImage: "none",
          boxShadow:
            "0 0 1px 0 rgba(20, 26, 33, 0.18), 0 2px 6px -2px rgba(20, 26, 33, 0.08)",
          ...theme.applyStyles("dark", {
            boxShadow:
              "0 0 1px 0 rgba(0, 0, 0, 0.50), 0 3px 8px -2px rgba(0, 0, 0, 0.30)",
          }),
        }),
      },
    },

    MuiCard: {
      styleOverrides: { root: { borderRadius: radius[4] } },
    },

    MuiDialog: {
      defaultProps: { fullWidth: true, maxWidth: "sm" },
      styleOverrides: {
        // Em telas pequenas o diálogo ocupa a largura inteira, colado embaixo: é onde o
        // polegar está. Em telas grandes ele volta a ser uma caixa no centro.
        paper: ({ theme }: { theme: Theme }) => ({
          borderRadius: radius[4],
          [theme.breakpoints.down("sm")]: {
            margin: 0,
            width: "100%",
            maxWidth: "100%",
            maxHeight: "92dvh",
            borderRadius: `${radius[4]}px ${radius[4]}px 0 0`,
            position: "absolute",
            bottom: 0,
          },
        }),
      },
    },

    MuiTableCell: {
      styleOverrides: {
        root: ({ theme }: { theme: Theme }) => ({
          borderColor: (theme.vars ?? theme).palette.divider,
        }),
        head: ({ theme }: { theme: Theme }) => ({
          fontWeight: 600,
          color: (theme.vars ?? theme).palette.text.secondary,
          backgroundColor: (theme.vars ?? theme).palette.background.neutro,
          whiteSpace: "nowrap",
        }),
      },
    },

    MuiTooltip: {
      defaultProps: { arrow: true, enterTouchDelay: 0 },
    },

    MuiSkeleton: {
      defaultProps: { animation: "wave" },
    },

    MuiAlert: {
      defaultProps: { variant: "outlined" },
      styleOverrides: { root: { borderRadius: radius[3] } },
    },

    /*
     * O segmentado (e-mail ou telefone, e o que vier depois dele).
     *
     * O padrão do MUI encosta os dois botões um no outro e os cola na borda do grupo: o
     * resultado parece uma etiqueta dividida ao meio, não um par de botões. Aqui o grupo
     * vira um TRILHO (fundo próprio, borda e um respiro de 4px por dentro) e os botões
     * flutuam nele, cada um com o seu canto arredondado. O marcado ganha o fundo de
     * superfície e uma sombra de um pixel, que é o que faz ele parecer levantado.
     *
     * A altura fecha em 56px de propósito: é a mesma do campo de texto logo abaixo, e as
     * duas peças empilhadas precisam ter o mesmo corpo para a coluna não ficar torta.
     * 46 (botão) + 8 (respiro) + 2 (borda) = 56.
     */
    MuiToggleButtonGroup: {
      styleOverrides: {
        root: ({ theme }: { theme: Theme }) => ({
          padding: space[1],
          gap: space[1],
          borderRadius: radius[3],
          border: `1px solid ${(theme.vars ?? theme).palette.divider}`,
          backgroundColor: (theme.vars ?? theme).palette.background.neutro,
        }),
        grouped: {
          margin: 0,
          border: 0,
          borderRadius: radius[2],
          // O MUI desenha um contorno de 1px em volta do botão DESABILITADO (e deixa a borda esquerda transparente nos que não são o primeiro): aqui o segmentado não tem
          // contorno nenhum, ligado ou desligado, então o desligado também fica sem ele (senão cada opção aparecia com uma borda, e sem a da esquerda).
          "&.Mui-disabled": { border: 0 },
          "&:not(:first-of-type), &:not(:first-of-type).Mui-disabled": { borderLeft: 0 },
        },
        firstButton: { borderRadius: radius[2] },
        middleButton: { borderRadius: radius[2] },
        lastButton: { borderRadius: radius[2] },
      },
    },

    MuiToggleButton: {
      styleOverrides: {
        root: ({ theme }: { theme: Theme }) => ({
          height: 46,
          paddingBlock: 0,
          paddingInline: space[5],
          gap: space[2],
          border: 0,
          "&.Mui-disabled": { border: 0 },
          borderRadius: radius[2],
          textTransform: "none",
          fontWeight: 700,
          fontSize: rem(15),
          lineHeight: 1.2,
          color: (theme.vars ?? theme).palette.text.secondary,
          "&.Mui-selected": {
            backgroundColor: (theme.vars ?? theme).palette.background.paper,
            color: (theme.vars ?? theme).palette.text.primary,
            boxShadow: "0 1px 2px rgba(0, 0, 0, 0.10)",
            "&:hover": {
              backgroundColor: (theme.vars ?? theme).palette.background.paper,
            },
          },
        }),
        // O `small` é a medida de uma linha de ajuste (tema, idioma); os 46px do padrão
        // são a medida do formulário de entrada, onde o segmentado é a primeira decisão
        // da tela e fica ombro a ombro com o campo de texto.
        sizeSmall: { height: 38, paddingInline: space[3], fontSize: rem(fontSize[1]) },
      },
    },

    MuiListItemButton: {
      styleOverrides: { root: { borderRadius: radius[2] } },
    },

    MuiLink: {
      defaultProps: { underline: "hover" },
    },
  },
});
