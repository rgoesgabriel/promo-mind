#!/usr/bin/env bash
# Sobe a API .NET em http://[::]:5090 (porta canônica do projeto), aplicando as migrations antes.
# Uso: bash apps/api/run.sh   (ou `pnpm api` na raiz)
# O .NET não está no PATH — vive em ~/.dotnet; este script cuida disso.
set -euo pipefail

export PATH="$HOME/.dotnet:$HOME/.dotnet/tools:$PATH"
export DOTNET_ROOT="$HOME/.dotnet"
export DOTNET_CLI_TELEMETRY_OPTOUT=1
export DOTNET_NOLOGO=1

cd "$(dirname "$0")"

# Migrations pendentes (idempotente). Precisa do banco de pé: `docker compose up -d db`.
dotnet ef database update --project src/PromoMind.Api

# `[::]` e não `0.0.0.0`: o Kestrel abre o socket em modo dual, então atende IPv4 e IPv6.
exec dotnet run --project src/PromoMind.Api --urls "http://[::]:5090"
