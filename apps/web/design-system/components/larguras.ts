/**
 * Os DOIS padrões de largura da web, e só eles. Nenhuma tela escolhe um número: ela é de CONTEÚDO ou é de FORMULÁRIO.
 *
 * <p><b>Conteúdo</b> (`LARGURA_DO_CONTEUDO`): toda tela que mostra coisas (grupos, torneios, listas, painéis, tabelas, detalhes). É a largura máxima de qualquer tela, e quem a
 * aplica é a CASCA (`CascaDoAplicativo`, na área do jogador e na arena): a página não faz nada, só desenha.</p>
 *
 * <p><b>Formulário</b> (`LARGURA_DO_FORMULARIO`): a tela cuja tarefa é preencher, escolher ou confirmar algo numa coluna só (criar, editar, novo, lançar, excluir, ordenar). Estreita
 * e centralizada: `ColunaDeFormulario`, ou `formulario` nas cascas de organização e do financeiro. Um formulário não tem duas colunas de campos.</p>
 *
 * <p>O mapa de cada rota está em `docs/web-larguras-e-abas.md`, e `larguras.test.ts` falha se alguém reintroduz um número solto.</p>
 */
export const LARGURA_DO_CONTEUDO = 1200;
export const LARGURA_DO_FORMULARIO = 760;
