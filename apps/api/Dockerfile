# API PromoMind (.NET 10) — imagem de deploy (VPS via docker-compose).
# Build multi-stage: SDK compila/publica; runtime enxuto só roda o app.
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Restore em camada própria (cacheia enquanto o csproj não muda).
COPY src/PromoMind.Api/PromoMind.Api.csproj src/PromoMind.Api/
RUN dotnet restore src/PromoMind.Api/PromoMind.Api.csproj

COPY src/ src/
RUN dotnet publish src/PromoMind.Api/PromoMind.Api.csproj -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app

# Kerberos: o Npgsql sonda suporte a GSSAPI ao abrir conexão e tenta carregar
# libgssapi_krb5.so.2. Sem ela o boot cospe `Error: libgssapi_krb5.so.2: cannot open shared
# object file` — NÃO é fatal (a conexão segue por senha, que é o que o compose usa), mas um
# `Error:` no boot treina a gente a ignorar o log, e aí o próximo incidente de verdade passa
# despercebido. Apareceu em 22/08/2026, depois de a Microsoft republicar a tag móvel aspnet:10.0
# sem o pacote — antes ele vinha na imagem.
# tzdata: o servidor decide DIA e MÊS no calendário do lugar (ver Common/Calendario.cs), e
# para isso precisa da base de fusos. Ela VEM na imagem hoje — conferido em 13/09/2026, com
# America/Sao_Paulo e Europe/Lisbon presentes —, mas `aspnet:10.0` é tag móvel e foi exatamente
# assim que o pacote do Kerberos sumiu logo acima. Sem a base, o `Fusos` cai num -03:00 fixo:
# certo no Brasil, que não tem horário de verão, e errado meio ano em qualquer país que tenha.
# Uma falha dessas não derruba nada — só devolve o mês errado, em silêncio.
RUN apt-get update \
 && apt-get install -y --no-install-recommends libgssapi-krb5-2 tzdata \
 && rm -rf /var/lib/apt/lists/*

COPY --from=build /app/publish .

# Escuta em 8080 (atrás do Caddy). ASPNETCORE_ENVIRONMENT/segredos vêm do compose.
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080

ENTRYPOINT ["dotnet", "PromoMind.Api.dll"]
