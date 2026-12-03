# Arquitetura

O PromoMind nasceu da arquitetura do **Sandora WEB** (a web de gestão do Sandora): mesmas bibliotecas, mesmo design system, mesma forma de sessão e de backend. Este documento registra o que foi mantido, o que mudou e por quê.

## Visão geral

```
 apps/web (Next 16)                          apps/api (.NET 10)
 ┌────────────────────────┐   /api/session/*  ┌────────────────────────┐
 │ Route Handlers (login, │ ───────────────▶  │ POST /v1/auth/login    │
 │ refresh, logout)       │   cookie httpOnly │ POST /v1/auth/refresh  │
 │                        │ ◀───────────────  │ POST /v1/auth/logout   │
 │ Páginas + features     │   /v1/* (Bearer)  │ GET  /v1/me            │
 │ (@promomind/api-client)│ ───────────────▶  │ PostgreSQL (EF Core)   │
 └────────────────────────┘                   └────────────────────────┘
           ▲
           │ contrato = OpenAPI (swagger.json) ──▶ packages/api-client (tipos gerados)
```

- O JS só conhece o backend pelo **contrato OpenAPI**. Detalhes internos do .NET evoluem livremente enquanto o contrato se mantém.
- `packages/*` não importam de `apps/*`. `design-tokens` não conhece framework.
- Em produção a web e a API ficam na **mesma origem** (um proxy manda `/v1/*` para a API), então não há CORS. Em dev são origens diferentes (3000 e 5090) e a API libera só as origens de `Cors:Origins`.

## O que mudou em relação ao Sandora

| Tema | Sandora | PromoMind |
|------|---------|-----------|
| Rota base | área do jogador; login em `/login` | **O login é a rota base (`/`)** |
| Menu | barra lateral (desktop) e pílula de abas (celular) | **Menu no cabeçalho**; no celular desce para uma linha rolável |
| Login | OTP por e-mail/SMS + Google/Apple | **Usuário e senha**, só |
| Cadastro | público (cria conta no 1º login) | **Não há**; conta inicial por *seed* |
| Idiomas | pt-BR, en, es | pt-BR e en |
| Domínio | torneios, grupos, arenas... | Links, Deal Finder, Afiliados (a construir) |

## Frontend (`apps/web`)

```
app/                    rotas (App Router). `/` = login; `(painel)/` = telas logadas
  api/session/*         Route Handlers da sessão (login, refresh, logout)
  (painel)/layout.tsx   PortaoDaSessao + CascaDoPainel
design-system/          catálogo: componentes + layout (casca, cabeçalho, navegação)
features/<assunto>/     telas e hooks de cada assunto (auth, deal-finder, links, afiliados, ajustes)
lib/                    utilidades (api, i18n, portão, sessão no servidor...)
proxy.ts                o portão: sem cookie de sessão, tudo cai no login
```

### Rotas

| Rota | Tela |
|------|------|
| `/` | Login. Aceita `?de=/caminho` (para onde voltar depois de entrar; passa por `destinoSeguro`) |
| `/deal-finder` | Página inicial depois do login: filtros + grade de ofertas |
| `/links`, `/afiliados` | Placeholders com o cabeçalho e o estado vazio finais |
| `/configuracoes` | Tema, idioma, cor principal, fonte e tamanho da letra |

### Sessão

1. `POST /api/session/login` valida o corpo (`loginSchema`), chama `POST /v1/auth/login` no servidor e grava o **refresh token** num cookie `httpOnly` (`promomind_refresh`, `SameSite=Lax`, `Secure` em produção, 30 dias). A resposta ao navegador leva só o **access token** (JWT de 15 min), que fica **na memória da aba**.
2. Ao abrir qualquer página, `ProvedorDeSessao` chama `POST /api/session/refresh` e recupera o access token a partir do cookie.
3. O client da API, ao receber 401, renova uma vez e reenvia (`onRefresh`). Renovações simultâneas esperam a mesma promessa.
4. `proxy.ts` só olha a **presença** do cookie (barato, a cada navegação). Cookie presente mas recusado pela API é tratado por `PortaoDaSessao`, que manda para o login.
5. Todo handler de sessão confere a origem (`Sec-Fetch-Site`/`Origin`) antes de agir: o cookie vale para o site inteiro e, sem isso, um site de fora poderia forçar a rotação da sessão (CSRF).
6. Logout revoga o refresh token na API **antes** de apagar o cookie.

`lib/portao.ts` concentra as decisões de redirecionamento em funções puras, com teste (redirecionamento aberto, laço de login).

## Backend (`apps/api`)

- **Minimal APIs em vertical slices**: cada endpoint é um `IEndpoint` autocontido (rota, request, validador, handler, resposta), descoberto por reflection e montado em `/v1`.
- **PostgreSQL + EF Core**; migrations em `Common/Persistence/Migrations`. Em deploy, `PROMOMIND_MIGRATE_ON_START=true` aplica as pendentes no boot.
- **Erros** em Problem Details; `ProblemExceptionHandler` converte erros do cliente do banco (texto longo demais, violação de unicidade...) em 4xx com frase, em vez de 500.

### Login (`POST /v1/auth/login`)

- Senhas com `PasswordHasher` do ASP.NET (PBKDF2, sal por senha); a senha em claro nunca é gravada, e o hash é refeito sozinho se o custo subir.
- **Usuário inexistente, senha errada e conta desligada dão a MESMA resposta** (`401 Usuário ou senha inválidos.`) e gastam o mesmo tempo (`PasswordService.BurnTime`): a resposta não revela quem existe.
- **Bloqueio por tentativas, por conta** (não por IP): 5 erros trancam por 15 min (`Login:MaxFailedAttempts`, `Login:LockoutMinutes`), com `429` e `retryAfterSeconds`. A regra é pura (`LoginLockout`) e tem teste.
- O refresh token é opaco, guardado só como hash (SHA-256), renovado de forma **deslizante** (sem rotação, para uma renovação interrompida não derrubar a sessão) e revogado no logout. Conta desligada deixa de renovar.
- `Jwt:SigningKey` de desenvolvimento é pública (está no repositório): **fora de `Development` a API recusa subir com ela**.

### Conta inicial

Não há cadastro. `AdminSeeder` cria a primeira conta quando a tabela de usuários está vazia, a partir de `Seed:AdminUsername` e `Seed:AdminPassword`. Em dev vêm do `appsettings.Development.json`; em produção, das variáveis de ambiente. Depois da primeira conta, mexer nessas variáveis não faz nada.

## Identidade visual

As artes aprovadas (símbolo e logo horizontal, PNG com fundo transparente) ficam em `apps/web/public/marca/origem/` e são a fonte única. `pnpm icones` gera delas o `favicon.ico`, o `icon.png`, o `apple-icon.png`, os ícones de PWA e as versões do logo para fundo claro e escuro. Para trocar a marca, substitua os dois arquivos de `origem/` e rode o comando. As cores do símbolo estão em `packages/design-tokens/src/marca.ts`.

## Como acrescentar uma funcionalidade

1. **Backend**: um arquivo `Features/<Assunto>/<Acao>Endpoint.cs` (`IEndpoint`). Testes de regra pura em `apps/api/tests`.
2. **Contrato**: `pnpm openapi`.
3. **Client**: `packages/api-client/src/<assunto>.ts` com `createXxxApi`, exportado no `index.ts`; instancie em `apps/web/lib/api.ts`.
4. **Tela**: `features/<assunto>/` (hook com TanStack Query + componentes), rota fina em `app/(painel)/<rota>/page.tsx`, item em `design-system/layout/navegacao.ts` se for do menu.
5. **Textos**: `packages/i18n/src/locales/{pt-BR,en}/gestao.json`.

## Pendências conhecidas

- **Catálogo de ofertas** (backend e grade do Deal Finder), **Links** e **Afiliados** ainda não têm dados.
- **Deploy** (compose, proxy reverso, domínio) não foi montado; há Dockerfile da API e da web.
- O título da aba (`metadata`) fica em pt-BR: o servidor não conhece o idioma escolhido no navegador (mesma limitação do Sandora).
- O nome no logo do app é texto (acompanha tema e fonte); o logo horizontal em imagem (`public/marca/logo-horizontal*.png`) é para uso fora do app.
- Não há *rate limit* por IP na API (só o bloqueio por conta).
