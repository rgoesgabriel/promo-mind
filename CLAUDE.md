# Instruções do repositório

PromoMind: web de backoffice em monorepo (Next 16 + .NET 10). Visão geral em `README.md`; decisões em `docs/arquitetura.md`.

## Next.js

<!-- BEGIN:nextjs-agent-rules -->
Esta versão do Next (16) tem mudanças que quebram APIs, convenções e estrutura de arquivos em relação ao que você conhece (por exemplo, `middleware.ts` virou `proxy.ts`). Leia o guia relevante em `apps/web/node_modules/next/dist/docs/` antes de escrever código e preste atenção aos avisos de depreciação.
<!-- END:nextjs-agent-rules -->

## Convenções (herdadas do Sandora)

- **Nomes e comentários em português** (`CascaDoPainel`, `useMe`, `decidirPortao`). Comentários explicam o PORQUÊ, com o motivo concreto.
- **Nenhuma tela inventa cor, raio, espaçamento ou tamanho de letra.** Tudo vem do tema (`apps/web/app/theme.ts`, `paleta.ts`), dos tokens (`@promomind/design-tokens`) ou de um componente do catálogo (`apps/web/design-system`). Tamanho de letra em `sx` passa por `rem()`.
- **Componente visual novo nasce no `design-system/`** e é exportado pelo `index.ts`. Exceção: `layout/navegacao.ts` importa ícones e fica FORA do barrel (o barrel é importado por layouts de servidor).
- **Nenhum texto solto nas telas.** Todo rótulo vai para `packages/i18n` (`gestao.json`), nos DOIS idiomas (pt-BR e en), e é lido por `useT()`.
- **Estado de servidor ≠ estado de cliente.** Dados da API: TanStack Query. Sessão, tema e preferências: Zustand/`localStorage`. Formulários: React Hook Form + Zod (o schema mora em `@promomind/schemas` quando o backend também valida).
- **Todo recurso da API passa por `@promomind/api-client`** (`createXxxApi`), instanciado em `apps/web/lib/api.ts`. Ninguém monta `fetch` para a API por conta própria; as únicas exceções são as rotas de sessão (`app/api/session/*`).

## Sessão

O **refresh token** vive num cookie `httpOnly` (`promomind_refresh`), gravado só pelos Route Handlers em `app/api/session/*`. O **access token** vive só na memória da aba (`features/auth/sessao-store.ts`). O `proxy.ts` barra quem não tem cookie; quem decide se o token vale é a API. Todo handler de sessão confere a origem (`mesmaOrigem`) antes de agir.

## Backend

- Cada endpoint é uma fatia (`IEndpoint`) em `apps/api/src/PromoMind.Api/Features/<Assunto>/`, descoberta por reflection: criar o arquivo basta, sem tocar no `Program.cs`.
- Validação com FluentValidation (`ValidationFilter<Request>`), erros em Problem Details (RFC 7807). A frase de erro que a pessoa lê é escrita no backend.
- Mudou o contrato? `pnpm openapi` (exporta o `swagger.json` e regenera `packages/api-client/src/generated/schema.d.ts`) e ajuste a camada `createXxxApi`.
- Migration: `dotnet ef migrations add <Nome> --project src/PromoMind.Api --output-dir Common/Persistence/Migrations` (de dentro de `apps/api`, com `~/.dotnet` no PATH).

## Antes de dar algo por pronto

`pnpm typecheck && pnpm lint && pnpm test` e `dotnet test apps/api/PromoMind.slnx`. Para mudança visível, abra a tela de verdade (web em 3000, API em 5090) nos dois temas e em tela de celular.
