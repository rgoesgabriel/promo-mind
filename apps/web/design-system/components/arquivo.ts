/**
 * O arquivo que a pessoa escolhe num campo de ARQUIVO (documento, não imagem): o que se aceita, em que tamanho e como o tamanho se escreve. Puro e sem import de execução, para
 * ter teste. O servidor repete tudo e confere o CONTEÚDO (o arquivo precisa começar como um PDF): isto só poupa a ida e a volta.
 */

/** Os tipos de documento que o servidor guarda hoje (ver `UploadDocumentEndpoint`): só PDF, até 10 MB. */
export const TIPOS_DE_DOCUMENTO = ["application/pdf"] as const;
export const TAMANHO_MAXIMO_DE_DOCUMENTO = 10 * 1024 * 1024;

/** O atributo `accept` do seletor de arquivo para PDF (o tipo e a extensão: alguns navegadores só olham um). */
export const ACCEPT_DE_PDF = "application/pdf,.pdf";

export type ProblemaDoDocumento = "vazio" | "tipo" | "grande";

/**
 * O arquivo escolhido serve? Devolve o problema (a chave do texto, em `campoDeArquivo.erro.*`) ou nulo. O tipo vale pelo tipo declarado OU pela extensão: o sistema de alguns
 * computadores não diz o tipo de um PDF, e recusá-lo por isso seria recusar um arquivo certo (quem decide de verdade é o servidor, pelo conteúdo).
 */
export function problemaDoDocumento(
  arquivo: { type: string; size: number; name: string },
  opcoes: { tipos?: readonly string[]; extensoes?: readonly string[]; tamanhoMaximo?: number } = {},
): ProblemaDoDocumento | null {
  const tipos = opcoes.tipos ?? TIPOS_DE_DOCUMENTO;
  const extensoes = opcoes.extensoes ?? [".pdf"];
  const maximo = opcoes.tamanhoMaximo ?? TAMANHO_MAXIMO_DE_DOCUMENTO;
  if (arquivo.size <= 0) return "vazio";
  const tipo = arquivo.type.toLowerCase();
  const nome = arquivo.name.toLowerCase();
  const serve = tipos.includes(tipo) || (tipo === "" && extensoes.some((e) => nome.endsWith(e)));
  if (!serve) return "tipo";
  if (arquivo.size > maximo) return "grande";
  return null;
}

/** "842 KB", "1,2 MB": o tamanho como se lê (decimal com vírgula, pt-BR; o idioma do navegador troca o separador pelo `Intl` de quem chama). */
export function formatarTamanho(bytes: number, separador = ","): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "";
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  const mb = kb / 1024;
  const texto = (Math.round(mb * 10) / 10).toFixed(1).replace(".", separador);
  return `${texto.endsWith(`${separador}0`) ? texto.slice(0, -2) : texto} MB`;
}
