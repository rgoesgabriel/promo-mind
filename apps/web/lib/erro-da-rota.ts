/**
 * O erro que uma rota nossa devolve: um CÓDIGO, e a frase em português junto.
 *
 * <p>As rotas de `/api/session` rodam no servidor, e no servidor não há pessoa nenhuma: não
 * há idioma escolhido para consultar, e a instância de i18next é compartilhada entre
 * requisições simultâneas — trocar o idioma dela por causa de um pedido mudaria o de outro.
 * Então quem traduz é a página, que sabe o idioma de quem está olhando.</p>
 *
 * <p>O `codigo` é o que a página traduz; o `erro` continua indo junto, em português, por
 * dois motivos: ele é o que aparece no log e em qualquer consumidor que não conheça o
 * código, e é também a rede de segurança quando a chave ainda não existe no catálogo.</p>
 *
 * <p>Vale só para as recusas que esta web escreve. A mensagem que vem do BACKEND (código
 * expirado, limite de reenvio) chega pronta em português, e traduzi-la aqui exigiria que ele
 * também devolvesse códigos. Está anotado como pendência no plano.</p>
 */
export type CodigoDeErro =
  | "origem"
  | "semSessao"
  | "sessaoExpirada"
  | "servidorMudo"
  | "dadosInvalidos"
  | "semResposta";

const EM_PORTUGUES: Record<CodigoDeErro, string> = {
  origem: "Origem não permitida.",
  semSessao: "Sem sessão.",
  sessaoExpirada: "Sessão expirada.",
  servidorMudo: "Não conseguimos falar com o servidor agora.",
  dadosInvalidos: "Informe o usuário e a senha.",
  semResposta: "Não conseguimos falar com o servidor agora. Tente de novo em instantes.",
};

export function corpoDeErro(codigo: CodigoDeErro): { erro: string; codigo: CodigoDeErro } {
  return { erro: EM_PORTUGUES[codigo], codigo };
}
