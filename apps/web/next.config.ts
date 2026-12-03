import os from "node:os";
import path from "node:path";

import type { NextConfig } from "next";

/**
 * Os IPv4 desta máquina (Wi-Fi, cabo...). Só serve ao `next dev`: ver `allowedDevOrigins` abaixo.
 */
function ipsDaMaquina(): string[] {
  return Object.values(os.networkInterfaces())
    .flat()
    .filter((i): i is os.NetworkInterfaceInfo => i !== undefined && i.family === "IPv4" && !i.internal)
    .map((i) => i.address);
}

const nextConfig: NextConfig = {
  /**
   * SÓ em desenvolvimento: abrir o `next dev` por outro aparelho (`http://<ip-da-máquina>:PORTA`) é um acesso de OUTRA origem para o
   * Next 16, que por padrão recusa (403) as chamadas dele aos recursos de desenvolvimento, como o canal do recarregamento a quente. Os IPs desta
   * máquina entram sozinhos; em `next build` isto não vale.
   */
  allowedDevOrigins: ipsDaMaquina(),

  /**
   * Saída autônoma: o `next build` monta uma pasta que roda com `node server.js` e carrega só os módulos que as telas realmente importam. É o que
   * permite a imagem final não ter pnpm, nem o monorepo, nem as dependências de build dentro dela.
   */
  output: "standalone",

  /**
   * A raiz do rastreamento é o REPOSITÓRIO, não a pasta do app: os pacotes `@promomind/*` são links do workspace que vivem fora de `apps/web`. Com
   * a raiz no app, o Next não os enxerga ao montar a saída autônoma.
   */
  outputFileTracingRoot: path.join(import.meta.dirname, "../.."),

  /**
   * Sem o cache em disco do Turbopack no `next dev`: ele nunca poda, e num servidor que fica dias de pé a pasta chega a dezenas de GB (já
   * aconteceu no Sandora). Sem o cache, reabrir o servidor recompila as rotas sob demanda, um pouco mais devagar.
   */
  experimental: { turbopackFileSystemCacheForDev: false },

  // Pacotes do monorepo distribuem TypeScript cru — o Next precisa transpilá-los.
  transpilePackages: [
    "@promomind/design-tokens",
    "@promomind/i18n",
    "@promomind/schemas",
    "@promomind/api-client",
  ],
};

export default nextConfig;
