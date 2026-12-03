#!/usr/bin/env bash
# Exporta o OpenAPI do backend para packages/api-client/openapi/swagger.json.
# Depois rode:  pnpm --filter @promomind/api-client generate   (ou `pnpm openapi`, que faz os dois)
#
# Assume o .NET instalado em ~/.dotnet (ajuste se estiver noutro lugar).
set -euo pipefail

export PATH="$HOME/.dotnet:$HOME/.dotnet/tools:$PATH"
export DOTNET_ROOT="$HOME/.dotnet"
export DOTNET_ROLL_FORWARD=LatestMajor
export DOTNET_CLI_TELEMETRY_OPTOUT=1
export DOTNET_NOLOGO=1
# O CLI sobe a aplicação só para ler o contrato; em Production a trava da chave JWT recusaria a chave de dev.
export ASPNETCORE_ENVIRONMENT=Development

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
API_DIR="$ROOT/apps/api/src/PromoMind.Api"
SPEC="$ROOT/packages/api-client/openapi/swagger.json"

mkdir -p "$(dirname "$SPEC")"
dotnet build "$ROOT/apps/api/src/PromoMind.Api" >/dev/null
cd "$API_DIR"
swagger tofile --output "$SPEC" bin/Debug/net10.0/PromoMind.Api.dll v1 >/dev/null

echo "OpenAPI exportado para $SPEC"
