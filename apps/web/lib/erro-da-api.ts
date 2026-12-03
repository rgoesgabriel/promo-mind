import { ApiError } from "@promomind/api-client";

import { corpoDeErro, type CodigoDeErro } from "./erro-da-rota";

/**
 * O que dizer quando uma chamada à API falha, e o que registrar no log do servidor.
 *
 * <p>Há duas falhas bem diferentes atrás de um `catch`, e tratá-las com a mesma frase custou
 * meia hora de investigação na primeira vez: <b>a API respondeu recusando</b> (código
 * errado, prazo vencido, limite de tentativas) e <b>a API não respondeu</b> (fora do ar,
 * endereço errado, rede). A primeira tem uma mensagem escrita pelo servidor, que é a que a
 * pessoa precisa ler. A segunda não tem mensagem nenhuma, e dizer "código inválido" ali
 * manda a pessoa conferir um código que nunca chegou a ser comparado.</p>
 *
 * <p>O erro sempre vai para o log do servidor. É o único lugar onde ele pode ser lido sem
 * expor detalhe de infraestrutura a quem está na tela.</p>
 *
 * <p>A recusa do backend NÃO ganha código: a frase dela é escrita lá e chega pronta, em
 * português. Traduzi-la exigiria que ele devolvesse códigos também. A falha de
 * infraestrutura é nossa, e essa vem com código para a página traduzir.</p>
 */
export function erroDaApi(
  e: unknown,
  contexto: string,
  mensagemPadrao: string,
): { erro: string; codigo?: CodigoDeErro; status: number } {
  console.error(`[${contexto}]`, e);

  if (e instanceof ApiError) {
    return { erro: e.message || mensagemPadrao, status: e.status };
  }

  return { ...corpoDeErro("semResposta"), status: 502 };
}
