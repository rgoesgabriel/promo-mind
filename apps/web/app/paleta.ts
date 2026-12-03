/**
 * A paleta da WEB. Ela mora aqui, e não em `@promomind/design-tokens`, de propósito.
 *
 * <p>O pacote de tokens é a fonte da marca no APLICATIVO, e as duas frentes passaram a ter
 * necessidades diferentes: o app é areia e oceano numa tela de palma da mão; a gestão é um
 * painel de trabalho, com muita informação em pouco espaço, e adota o sistema de cores de
 * painel (rampa de cinco passos por cor, cinzas azulados, selos em versão suave).</p>
 *
 * <p><b>A regra combinada é de mão dupla:</b> mexer aqui não muda nada no aplicativo, e
 * mexer no pacote de tokens não muda nada aqui. O que continua compartilhado são as escalas
 * que não são cor (espaço, raio, tamanho de fonte), porque ali as duas frentes querem o
 * mesmo ritmo. A única exceção são as cores do GÊNERO (azul e rosa, mais abaixo), que vêm
 * do pacote porque aparecem iguais nas duas frentes.</p>
 *
 * <p><b>Como a rampa funciona.</b> Cada cor tem cinco passos, e cada passo tem um emprego:
 * `main` é a cor cheia (botão, bolinha, barra); `dark` é a TINTA dela no tema claro; `light`
 * é a tinta no tema escuro; `lighter` e `darker` são os extremos, para fundos e realces.
 * É o que faz o mesmo selo ser legível nos dois temas sem ninguém escolher cor na tela.</p>
 */

import { MARCA, palette as tokensDaMarca, themes as tokensDeTema } from "@promomind/design-tokens";

export type Rampa = {
  lighter: string;
  light: string;
  main: string;
  dark: string;
  darker: string;
  contrastText: string;
};

/**
 * O LILÁS da gestão.
 *
 * <p>A primária era verde, e o verde colidia com o sentido que ele carrega no resto do
 * produto: "deu certo". Um botão de Salvar verde, um selo de Pago verde e uma aba ativa
 * verde ensinam que verde não quer dizer nada — e aí o selo de aprovado perde a força que
 * ele precisa ter num dia de conferir trinta comprovantes. Agora o verde é exclusivo do
 * `success`, e a identidade da gestão é o lilás.</p>
 *
 * <p>Os três passos que carregam texto foram MEDIDOS contra os fundos em que aparecem:
 * branco sobre `main` dá 4,70:1 (botão cheio), `dark` no branco dá 8,14:1 (tinta do tema
 * claro) e `light` sobre o cartão escuro dá 7,24:1. Lilases mais vivos, testados junto,
 * reprovavam justamente no botão cheio, que é onde o texto é menor e mais usado.</p>
 */
export const primary: Rampa = {
  lighter: "#EDE7FB",
  // Os três passos do meio vêm da marca (`MARCA.cores`): o símbolo e o ícone do site usam as mesmas cores.
  light: MARCA.cores.claro,
  main: MARCA.cores.principal,
  dark: MARCA.cores.escuro,
  darker: "#33206E",
  contrastText: "#FFFFFF",
};

/**
 * A secundária, agora em ÍNDIGO.
 *
 * <p>Ela era um roxo vivo (#8E33FF). Com a primária virando lilás, as duas ficariam quase
 * indistinguíveis lado a lado — e o papel de uma secundária é justamente ser outra coisa.
 * O índigo mantém a vizinhança fria da paleta sem se confundir com a cor da marca.</p>
 */
export const secondary: Rampa = {
  lighter: "#D6E4FF",
  light: "#84A9FF",
  main: "#3366FF",
  dark: "#1939B7",
  darker: "#091A7A",
  contrastText: "#FFFFFF",
};

export const info: Rampa = {
  lighter: "#CAFDF5",
  light: "#61F3F3",
  main: "#00B8D9",
  dark: "#006C9C",
  darker: "#003768",
  contrastText: "#FFFFFF",
};

export const success: Rampa = {
  lighter: "#D3FCD2",
  light: "#77ED8B",
  main: "#22C55E",
  dark: "#118D57",
  darker: "#065E49",
  contrastText: "#FFFFFF",
};

export const warning: Rampa = {
  lighter: "#FFF5CC",
  light: "#FFD666",
  main: "#FFAB00",
  dark: "#B76E00",
  darker: "#7A4100",
  // O amarelo cheio pede letra ESCURA por cima; é a única rampa em que isso acontece.
  contrastText: "#1C252E",
};

export const error: Rampa = {
  lighter: "#FFE9D5",
  light: "#FFAC82",
  main: "#FF5630",
  dark: "#B71D18",
  darker: "#7A0916",
  contrastText: "#FFFFFF",
};

/**
 * O AZUL do gênero masculino e o ROSA do feminino: a cor que o selo do gênero carrega ("Masculino", "Feminino") ao lado de um jogador.
 *
 * <p><b>É a ÚNICA exceção à separação com o aplicativo</b> (ver a nota no topo): o gênero é um dado de PERFIL que aparece igual nas duas frentes (o selo do avatar no
 * ranking de grupo misto do app e o selo da busca de jogador na web), então as duas cores vêm de `@promomind/design-tokens`, e mexer lá muda as duas. O azul é o
 * `info` do app e o rosa é o `pink`; o preenchimento (`main`) é o do selo, a tinta do tema claro é `dark` e a do escuro é `light`. Não são o `info` e a `secondary` da
 * web (ciano e índigo): o gênero não pode se confundir com a situação "informação" nem com a marca.</p>
 *
 * <p>A tinta foi medida contra o selo (a cor a 16% sobre o fundo dos dois temas): azul 4,9:1 no claro e 4,8:1 no escuro; rosa 4,6:1 no claro e 5,7:1 no escuro.</p>
 */
export type RampaDoGenero = Pick<Rampa, "light" | "main" | "dark" | "contrastText">;

export const masculino: RampaDoGenero = {
  light: tokensDeTema.dark.info,
  main: tokensDaMarca.semantic.info,
  dark: tokensDeTema.light.info,
  contrastText: "#FFFFFF",
};

export const feminino: RampaDoGenero = {
  light: tokensDeTema.dark.pink,
  main: tokensDaMarca.pink[500],
  dark: tokensDeTema.light.pink,
  contrastText: "#FFFFFF",
};

/**
 * Os cinzas, levemente azulados.
 *
 * <p>Não são cinzas neutros: puxam para o azul, que é o que faz eles conviverem com as cores
 * de situação sem parecer sujeira ao lado delas. O 800 e o 900 são o cartão e o fundo do
 * tema escuro.</p>
 */
export const cinza = {
  100: "#F9FAFB",
  200: "#F4F6F8",
  300: "#DFE3E8",
  400: "#C4CDD5",
  500: "#919EAB",
  600: "#637381",
  700: "#454F5B",
  800: "#1C252E",
  900: "#141A21",
} as const;

/** Mistura uma cor com transparência. Usada nos fundos suaves dos selos e no divisor. */
export function comAlfa(hex: string, alfa: number): string {
  const n = hex.replace("#", "");
  const r = parseInt(n.slice(0, 2), 16);
  const g = parseInt(n.slice(2, 4), 16);
  const b = parseInt(n.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alfa})`;
}

/**
 * O fundo do selo suave, nos dois temas: a própria cor com 16% de opacidade.
 *
 * <p>Sobre o branco vira um pastel; sobre o cinza-escuro vira um tom fechado da mesma
 * família. É o mesmo número nos dois lugares, e é isso que faz o selo parecer o mesmo
 * componente em temas opostos.</p>
 */
export const OPACIDADE_DO_SELO = 0.16;

export const papeis = {
  claro: {
    texto: {
      principal: cinza[800],
      secundario: cinza[600],
      /**
       * ENFEITE, não conteúdo.
       *
       * <p>No branco ele dá 2,73:1, abaixo dos 3:1 que a WCAG pede até para texto grande e
       * para peça de interface. Serve ao que é de fato decorativo — o ícone do estado
       * vazio, o "x" entre dois nomes que o leitor de tela já ignora. Rótulo de seção,
       * número de colocação e linha de apoio são conteúdo, e vão em `secundario`.</p>
       *
       * <p>O tom não sobe porque a paleta é a do exemplo escolhido: quem conserta o
       * contraste aqui é o uso, não o valor.</p>
       */
      desabilitado: cinza[500],
    },
    fundo: { padrao: "#FFFFFF", papel: "#FFFFFF", neutro: cinza[200] },
    divisor: comAlfa(cinza[500], 0.2),
    /** A TINTA de cada situação no tema claro: o passo `dark` da rampa. */
    tinta: {
      primary: primary.dark,
      secondary: secondary.dark,
      info: info.dark,
      success: success.dark,
      warning: warning.dark,
      error: error.dark,
      masculino: masculino.dark,
      feminino: feminino.dark,
    },
  },
  escuro: {
    texto: {
      principal: "#FFFFFF",
      secundario: cinza[500],
      desabilitado: cinza[600],
    },
    fundo: { padrao: cinza[900], papel: cinza[800], neutro: "#28323D" },
    divisor: comAlfa(cinza[500], 0.2),
    /** No escuro a tinta é o passo `light`: o `dark` sumiria no fundo. */
    tinta: {
      primary: primary.light,
      secondary: secondary.light,
      info: info.light,
      success: success.light,
      warning: warning.light,
      error: error.light,
      masculino: masculino.light,
      feminino: feminino.light,
    },
  },
} as const;
