# Imagem da web (Next 16, saída autônoma).
#
# O CONTEXTO É A RAIZ DO REPOSITÓRIO, e não esta pasta: a web depende dos pacotes
# `@promomind/*`, que moram em `packages/`:
#   docker build -f apps/web/Dockerfile .

# ─── Build ────────────────────────────────────────────────────────────────────────────
# O repositório inteiro entra aqui porque o pnpm precisa do workspace montado para ligar
# os pacotes locais. O que NÃO entra está no .dockerignore da raiz.
FROM node:22-alpine AS build
RUN corepack enable
WORKDIR /repo

COPY . .

# `--frozen-lockfile`: instala EXATAMENTE o que está no lockfile commitado.
# `--filter @promomind/web...` (com as reticências) traz a web e os pacotes de que ela depende, e só.
RUN pnpm install --frozen-lockfile --filter @promomind/web...

# As variáveis `NEXT_PUBLIC_*` são assadas no pacote que o navegador baixa, então precisam existir
# no BUILD, não no boot.
#
# `NEXT_PUBLIC_API_URL` fica VAZIA de propósito: em produção a web mora na mesma origem da API e as
# chamadas saem relativas (o proxy manda `/v1/*` para a API). Preenchê-la criaria requisição
# cross-origin, que é justamente o que este desenho existe para evitar.
ARG NEXT_PUBLIC_WEB_URL=""
ENV NEXT_PUBLIC_WEB_URL=${NEXT_PUBLIC_WEB_URL}

RUN pnpm --filter @promomind/web build

# ─── Runtime ──────────────────────────────────────────────────────────────────────────
# Só a saída autônoma: sem pnpm, sem o monorepo, sem as dependências de build.
FROM node:22-alpine AS runtime
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# A saída autônoma preserva a forma do monorepo: o servidor nasce em apps/web/.
COPY --from=build /repo/apps/web/.next/standalone ./
# Estáticos e `public/` ficam de fora da saída autônoma de propósito (o Next espera que um CDN os
# sirva). Sem estas duas linhas a página abre sem CSS nenhum.
COPY --from=build /repo/apps/web/.next/static ./apps/web/.next/static
COPY --from=build /repo/apps/web/public ./apps/web/public

# Não roda como root: um processo que serve a internet não precisa poder escrever na imagem.
USER node

EXPOSE 3000
CMD ["node", "apps/web/server.js"]
