/**
 * O catálogo da web. Toda tela monta a partir daqui.
 *
 * <p>A regra: componente visual novo nasce aqui antes de ser usado numa tela, e nenhuma tela usa `sx`
 * para inventar um padrão que caberia no tema ou num componente deste arquivo.</p>
 */
export { ABA_DO_CARTAO, ABAS_DO_CARTAO, ALTURA_DA_FAIXA_DE_ABAS } from "./components/abas-do-cartao";
export { AlternadorDeOpcoes, type OpcaoDoAlternador } from "./components/alternador-de-opcoes";
export { BotaoComApoio, ParDeBotoesComApoio } from "./components/botao-com-apoio";
export { BotaoDeInformacao } from "./components/botao-de-informacao";
export { ajudaDaTela, CabecalhoDaPagina, Migalhas, type Migalha } from "./components/cabecalho-da-pagina";
export { CabecalhoDeFileira } from "./components/cabecalho-de-fileira";
export { CarregarMais } from "./components/carregar-mais";
export { ColunaDeFormulario } from "./components/coluna-de-formulario";
export { LARGURA_DO_CONTEUDO, LARGURA_DO_FORMULARIO } from "./components/larguras";
export { FaixaDeAbas, type AbaDaFaixa } from "./components/faixa-de-abas";
export { FileiraQueRola } from "./components/fileira-que-rola";
export { CampoDeArquivo } from "./components/campo-de-arquivo";
export { ACCEPT_DE_PDF, formatarTamanho, problemaDoDocumento, TAMANHO_MAXIMO_DE_DOCUMENTO, type ProblemaDoDocumento } from "./components/arquivo";
export { CampoDeData } from "./components/campo-de-data";
export { CampoDeNumero } from "./components/campo-de-numero";
export { CampoDeSelecao } from "./components/campo-de-selecao";
export { CampoDeTexto } from "./components/campo-de-texto";
export { ALTURA_DO_CAMPO } from "./components/tamanho-do-campo";
export type { TamanhoDoCampo } from "./components/tamanho-do-campo";
export { SX_DA_ACAO_SOBRE_O_LINK, SX_DO_CARTAO_CLICAVEL, SX_DO_LINK_ESTICADO } from "./components/cartao-clicavel";
export { BolhaDeIcone, CartaoDeIndicador, tintaDoTom, type TomDoIndicador } from "./components/cartao-de-indicador";
export { CartaoDeChamada } from "./components/cartao-de-chamada";
export { CartaoDeSecao } from "./components/cartao-de-secao";
export {
  DialogoDeConfirmacao,
  DialogoDeEscolha,
  DialogoDeFormulario,
  DialogoInformativo,
} from "./components/dialogos";
export { ProvedorDeAvisos, useAviso } from "./components/avisos";
export {
  EsqueletoDeCartoes,
  EsqueletoDeLista,
  EstadoDeErro,
  EstadoVazio,
  SemPermissao,
} from "./components/estados";
export { SecaoRecolhivel } from "./components/secao-recolhivel";
export { Selo, type TomDoSelo } from "./components/selo";
export { Tabela, type Coluna, type PapelNoCartao } from "./components/tabela";
export { VisualizadorDeImagem } from "./components/visualizador-de-imagem";
export { BOTAO_DO_CABECALHO, TAMANHO_DO_ICONE_DO_CABECALHO } from "./layout/botao-do-cabecalho";
export { AlternarTema } from "./layout/alternar-tema";
export { CascaDoPainel } from "./layout/casca-do-painel";
export { LogoPromoMind } from "./layout/logo-promomind";

// A navegação (`./layout/navegacao`) NÃO é exportada aqui, de propósito: ela importa ícones do Phosphor (que usam `createContext`), e este arquivo
// é importado por layouts de SERVIDOR. Só a casca a usa, e importa direto do arquivo.
