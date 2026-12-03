/**
 * O usuário e a senha que a tela de entrada já traz preenchidos, SÓ no desenvolvimento.
 *
 * <p>Facilita o dia a dia (abrir a tela e apertar "Entrar"). São os da conta que o `AdminSeeder` cria em `Development`
 * (`apps/api/src/PromoMind.Api/appsettings.Development.json`), que já estão no repositório: este arquivo não expõe nada novo.</p>
 *
 * <p><b>Por que NÃO há nada a remover antes de subir para a AWS.</b> A condição é `process.env.NODE_ENV === "development"` escrita
 * por extenso, e é assim que o Next a troca por um valor fixo no `next build` (que sempre roda com `production`) e o minificador joga fora o ramo
 * que traz a senha: o pacote que vai ao navegador não a contém. Isso foi conferido procurando a senha no build de produção. Se alguém
 * reescrever a condição (por exemplo, guardando `process.env` numa variável), o Next deixa de poder trocá-la, e é a conferência abaixo que denuncia.</p>
 *
 * <p>Para conferir depois de mexer aqui: `pnpm --filter @promomind/web build` e depois, de dentro de `apps/web/.next`,
 * `grep -rl promomind123 static server --include='*.js'` (não deve achar nada). O `.js.map` do servidor guarda o texto-fonte original e
 * pode conter a senha: ele fica no servidor e nunca é entregue ao navegador (`static/` não tem nenhum mapa).</p>
 */
export const ENTRADA_DE_DESENVOLVIMENTO: { usuario: string; senha: string } | null =
  process.env.NODE_ENV === "development" ? { usuario: "admin", senha: "promomind123" } : null;
