#!/usr/bin/env node
/**
 * Gera os ativos da identidade visual do PromoMind (favicon, ícones e logos) a partir das ARTES ORIGINAIS.
 *
 *   pnpm icones
 *
 * As artes originais (geradas por IA e aprovadas) são a FONTE ÚNICA e ficam versionadas em `apps/web/public/marca/origem/`:
 *
 *   simbolo.png           o símbolo (etiqueta de preço com faísca) num quadrado arredondado, fundo transparente
 *   logo-horizontal.png   o símbolo + o nome "PromoMind", fundo transparente, nome em preto e "Mind" em roxo
 *
 * Para trocar a marca, substitua esses dois arquivos (mantendo o fundo TRANSPARENTE) e rode o script de novo: nada aqui é desenhado à mão.
 *
 * Gera (todos versionados; confira o diff):
 *
 *   apps/web/app/icon.png                      512 px, o ícone do site (o Next o liga sozinho no <head>)
 *   apps/web/app/favicon.ico                   16, 32 e 48 px, para navegador antigo e atalhos
 *   apps/web/app/apple-icon.png                180 px, tela de início do iPhone: SEM cantos transparentes (o iOS os pintaria de preto)
 *   apps/web/public/marca/simbolo.png          1024 px, para loja, rede social e apresentações
 *   apps/web/public/marca/icon-192.png         PWA / Android
 *   apps/web/public/marca/icon-512.png         PWA / Android
 *   apps/web/public/marca/logo-horizontal.png            2000 px de largura, para fundo CLARO
 *   apps/web/public/marca/logo-horizontal-claro.png      o mesmo com o nome em BRANCO, para fundo ESCURO
 *
 * Requisito: o `sharp` (devDependency da raiz).
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const app = join(raiz, "apps/web/app");
const marca = join(raiz, "apps/web/public/marca");
const origem = join(marca, "origem");

/** Abaixo disto, um pixel é considerado vazio ao medir a área útil da arte (a borda suavizada tem alfa baixo). */
const LIMIAR_DE_ALFA = 8;

/**
 * Recorta a arte na sua área útil (tirando a margem transparente) e a devolve como PNG em memória.
 *
 * <p>Feito à mão, medindo o alfa, e não com `.trim()`: o `trim` do sharp decide pela cor do canto, e numa arte de borda suavizada ele deixa
 * uma franja de pixels quase transparentes que desalinha o centro do símbolo.</p>
 */
async function recortar(arquivo) {
  const { data, info } = await sharp(arquivo).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let x0 = info.width, y0 = info.height, x1 = -1, y1 = -1;
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      if (data[(y * info.width + x) * 4 + 3] > LIMIAR_DE_ALFA) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) throw new Error(`${arquivo} está vazio (sem nenhum pixel visível). O fundo precisa ser transparente e a arte, visível.`);
  return sharp(arquivo)
    .ensureAlpha()
    .extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 })
    .png()
    .toBuffer();
}

/**
 * O símbolo recortado e colocado, centralizado, num quadrado transparente do tamanho pedido (devolve o PNG).
 *
 * <p>Em DUAS etapas, de propósito: o `sharp` aplica o `resize` ANTES do `extend` quando os dois estão no mesmo pipeline, e a arte (1191 x 1189) saía
 * achatada para o lado pedido e só depois acrescida de 1 ou 2 pixels (um ícone de 48 px virava 48 x 50, que o Next recusa no `.ico`).</p>
 */
async function simboloQuadrado(arte, lado) {
  const { width, height } = await sharp(arte).metadata();
  const maior = Math.max(width, height);
  const quadrado = await sharp(arte)
    .extend({
      left: Math.floor((maior - width) / 2),
      right: Math.ceil((maior - width) / 2),
      top: Math.floor((maior - height) / 2),
      bottom: Math.ceil((maior - height) / 2),
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();
  return sharp(quadrado).resize(lado, lado, { kernel: "lanczos3" }).png({ compressionLevel: 9 }).toBuffer();
}

/**
 * O ícone da tela de início do iPhone: o quadrado SEM cantos transparentes.
 *
 * <p>O iOS arredonda o ícone sozinho e pinta de PRETO o que for transparente, então o símbolo (que tem os cantos arredondados) não serve como
 * está. Em vez de pintar os cantos de outra cor (o que deixaria uma emenda visível no degradê), recorta-se o miolo do símbolo, que já é
 * preenchido até a borda: o raio dos cantos da arte cabe com folga fora de uma janela central de 85%.</p>
 */
async function iconeDoIphone(simbolo, lado) {
  const quadrado = await simboloQuadrado(simbolo, 1024);
  const janela = Math.round(1024 * 0.85);
  const folga = Math.round((1024 - janela) / 2);
  return sharp(quadrado)
    .extract({ left: folga, top: folga, width: janela, height: janela })
    .resize(lado, lado, { kernel: "lanczos3" })
    .flatten({ background: "#5538B0" }) // só por segurança: nenhum pixel deve sobrar transparente
    .png({ compressionLevel: 9 })
    .toBuffer();
}

/**
 * A versão do logo para fundo ESCURO: o nome, que é quase preto, vira branco; o "Mind" roxo e o símbolo ficam como estão.
 *
 * <p>Só mexe na parte do nome (à direita do símbolo): o símbolo tem pixels escuros no degradê roxo, que não podem virar branco. O corte é a
 * fração da largura, entre o fim do símbolo (~21%) e o começo do "P" (~25%) na arte aprovada (`FIM_DO_SIMBOLO`).</p>
 */
const FIM_DO_SIMBOLO = 0.23;
const ESCURO = 90;

async function logoParaFundoEscuro(logo) {
  const { data, info } = await sharp(logo).raw().toBuffer({ resolveWithObject: true });
  const corte = Math.round(info.width * FIM_DO_SIMBOLO);
  for (let y = 0; y < info.height; y++) {
    for (let x = corte; x < info.width; x++) {
      const i = (y * info.width + x) * 4;
      if (data[i] <= ESCURO && data[i + 1] <= ESCURO && data[i + 2] <= ESCURO) {
        data[i] = data[i + 1] = data[i + 2] = 255;
      }
    }
  }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
}

/** O logo com uma margem transparente de 4% em volta (para não encostar na borda ao ser colocado) e na largura pedida. Em duas etapas pelo mesmo motivo de `simboloQuadrado`. */
async function logoComMargem(logo, largura) {
  const { width } = await sharp(logo).metadata();
  const m = Math.round(width * 0.04);
  const comBorda = await sharp(logo)
    .extend({ top: m, bottom: m, left: m, right: m, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  return sharp(comBorda).resize({ width: largura, kernel: "lanczos3" }).png({ compressionLevel: 9 }).toBuffer();
}

/**
 * Monta um `.ico` com PNGs dentro (o formato aceito desde o Windows Vista e por todo navegador atual): um cabeçalho, uma entrada de 16 bytes por
 * imagem e, depois, os PNGs.
 */
function ico(imagens) {
  const cabecalho = Buffer.alloc(6);
  cabecalho.writeUInt16LE(0, 0); // reservado
  cabecalho.writeUInt16LE(1, 2); // tipo 1 = ícone
  cabecalho.writeUInt16LE(imagens.length, 4);

  let deslocamento = cabecalho.length + 16 * imagens.length;
  const entradas = imagens.map(({ tamanho, dados }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(tamanho >= 256 ? 0 : tamanho, 0); // largura (0 = 256)
    e.writeUInt8(tamanho >= 256 ? 0 : tamanho, 1); // altura
    e.writeUInt8(0, 2); // sem paleta
    e.writeUInt8(0, 3);
    e.writeUInt16LE(1, 4); // planos
    e.writeUInt16LE(32, 6); // bits por pixel
    e.writeUInt32LE(dados.length, 8);
    e.writeUInt32LE(deslocamento, 12);
    deslocamento += dados.length;
    return e;
  });

  return Buffer.concat([cabecalho, ...entradas, ...imagens.map((i) => i.dados)]);
}

async function gravar(caminho, conteudo) {
  await mkdir(dirname(caminho), { recursive: true });
  await writeFile(caminho, conteudo);
  console.log("  ✓", caminho.replace(raiz + "/", ""));
}

console.log("Gerando a identidade visual do PromoMind a partir das artes originais...");

const simbolo = await recortar(join(origem, "simbolo.png"));
const logo = await recortar(join(origem, "logo-horizontal.png"));

// O ícone do site e o favicon.
await gravar(join(app, "icon.png"), await simboloQuadrado(simbolo, 512));
await gravar(join(app, "apple-icon.png"), await iconeDoIphone(simbolo, 180));
await gravar(
  join(app, "favicon.ico"),
  ico(await Promise.all([16, 32, 48].map(async (tamanho) => ({ tamanho, dados: await simboloQuadrado(simbolo, tamanho) })))),
);

// O símbolo, em tamanhos de uso.
await gravar(join(marca, "simbolo.png"), await simboloQuadrado(simbolo, 1024));
await gravar(join(marca, "icon-192.png"), await simboloQuadrado(simbolo, 192));
await gravar(join(marca, "icon-512.png"), await simboloQuadrado(simbolo, 512));

// O logo horizontal, para fundo claro e para fundo escuro.
await gravar(join(marca, "logo-horizontal.png"), await logoComMargem(logo, 2000));
await gravar(join(marca, "logo-horizontal-claro.png"), await logoComMargem(await logoParaFundoEscuro(logo), 2000));

console.log("Pronto. Confira o diff e abra o site para ver o ícone na aba.");
