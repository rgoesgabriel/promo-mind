# PromoMind

Painel de trabalho (backoffice) para encontrar ofertas, criar links curtos e compartilhá-los. Aplicação **web**, em monorepo fullstack:

| Pasta | O que é | Tecnologia |
|-------|---------|------------|
| `apps/web` | A interface | Next 16 (App Router) + MUI 9 + TanStack Query + Zustand + React Hook Form/Zod + i18next |
| `apps/api` | O backend | .NET 10, Minimal APIs em *vertical slices*, EF Core + PostgreSQL, JWT |
| `packages/api-client` | Client tipado da API | Gerado do OpenAPI (`openapi-typescript` + `openapi-fetch`) |
| `packages/design-tokens` | Escalas (espaço, raio, fonte) e cores da marca | TypeScript puro |
| `packages/i18n` | Textos em pt-BR e en | JSON + i18next |
| `packages/schemas` | Schemas Zod compartilhados | Zod |

A base (tema, design system, sessão, arquitetura do backend) vem do **Sandora WEB**. Decisões e convenções em [docs/arquitetura.md](docs/arquitetura.md).

## Como é

- A **rota base (`/`) é o login**: usuário e senha, e nada mais (sem código por e-mail/SMS, sem login social). Quem já tem sessão é mandado para a página inicial.
- Depois do login, o **menu fica no cabeçalho**: Links · Deal Finder · Afiliados · Configurações (e a conta, no avatar).
- Não há cadastro público. A primeira conta nasce do *seed* (ver abaixo).

## Rodando localmente

Pré-requisitos: Node 20+, pnpm 10, .NET 10 SDK (em `~/.dotnet`) e Docker.

```bash
pnpm install

# 1. Postgres (porta 5433 no host)
docker compose -f apps/api/docker-compose.yml up -d db

# 2. API em http://localhost:5090 (aplica as migrations e cria a conta inicial)
pnpm api

# 3. Web em http://localhost:3000 (em outro terminal)
pnpm web
```

Conta de desenvolvimento (criada pelo seed, só em `Development`): usuário `admin`, senha `promomind123`.
Em desenvolvimento a tela de login **já vem com esse usuário e essa senha preenchidos** (`apps/web/lib/entrada-de-desenvolvimento.ts`). O preenchimento só existe com `NODE_ENV=development`: o build de produção não leva a senha, então não há nada a remover antes de subir para a AWS.
Em produção a conta inicial vem das variáveis `Seed__AdminUsername` e `Seed__AdminPassword`, e a API **recusa subir** sem um `Jwt__SigningKey` próprio.

Swagger (só em dev): http://localhost:5090/swagger

## Comandos

```bash
pnpm typecheck      # tsc em todos os pacotes
pnpm lint           # ESLint
pnpm test           # testes do web (node --test)
pnpm build          # build de produção
dotnet test apps/api/PromoMind.slnx   # testes do backend (use ~/.dotnet no PATH)
pnpm openapi        # re-exporta o contrato da API e regenera o client TypeScript
```

## Portas

| Serviço | Porta |
|---------|-------|
| Web (Next) | 3000 |
| API (.NET) | 5090 |
| Postgres | 5433 |
