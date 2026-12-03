# Deploy (AWS)

> **Estado atual da subida e o que falta:** veja [deploy-proximos-passos.md](deploy-proximos-passos.md).

O PromoMind sobe num único servidor (VPS), com Docker Compose. A base vem do que já funcionou para o Sandora (compose + Caddy, imagens buildadas no Mac), simplificada: **um domínio só**, sem OTP, sem e-mail, sem mídia.

```
                     80/443
 navegador ───────────────▶  Caddy  ──/v1/*──▶  api  (.NET, :8080) ──▶ db (Postgres 17)
                              (TLS)  ──resto──▶  web  (Next,  :3000)
```

- `deploy/docker-compose.yml`: db, api, web e caddy. Só o Caddy publica porta (80 e 443); o resto fala pela rede interna do Docker.
- `deploy/Caddyfile`: HTTPS automático (Let's Encrypt), cabeçalhos de segurança e o roteamento por caminho.
- `deploy/.env.example`: as variáveis. O `.env` real mora só no servidor e nunca vai ao repositório.

## O que o servidor precisa

- Ubuntu com Docker e o plugin `docker compose`.
- O firewall liberando 22 (SSH, de preferência só do seu IP), 80 e 443. No Lightsail: aba **Networking → IPv4 Firewall**.
- O **IP público fixo** (no Lightsail, um *static IP* anexado à instância), para o registro DNS não mudar.
- Sem build no servidor: um VPS de 2 GB não aguenta o build do Next nem o do .NET. As imagens são buildadas no Mac e enviadas.

## DNS (registro.br)

O IP fixo da AWS **serve para qualquer domínio**: o GoDaddy era só onde estava o DNS do Sandora. Para o PromoMind basta um registro **A** apontando o domínio (ou um subdomínio, ex.: `painel`) para o IP do servidor.

- Se o domínio usa o **DNS do próprio Registro.br**: no painel do Registro.br, abra o domínio, **Editar zona**, e adicione uma entrada do tipo **A** com o nome (vazio para o domínio raiz, ou `painel`) e o IP do servidor.
- Se o domínio aponta para **outro DNS** (servidores de nomes de um provedor como Cloudflare ou Route 53), o registro A se cria lá, e não no Registro.br.

O DNS precisa resolver **antes** do primeiro `up`: o Caddy só emite o certificado quando o domínio já aponta para o servidor. Conferir com `dig +short SEU.DOMINIO` (deve devolver o IP).

## Primeira subida

> Os comandos abaixo só foram executados quando a seção "Registro das subidas" tiver a data. Cada comando vai separado, e a saída de um é lida antes do próximo.

1. **No servidor**, uma vez: criar a pasta do projeto, copiar `deploy/` para ela e criar o `.env` a partir do `.env.example`. Os segredos se geram no próprio servidor:

   ```bash
   openssl rand -hex 24      # POSTGRES_PASSWORD
   openssl rand -base64 48   # JWT_SIGNING_KEY
   ```

2. **No Mac**, buildar as imagens para a arquitetura do servidor (`uname -m` lá: `x86_64` = `linux/amd64`; `aarch64` = `linux/arm64`). O Mac é arm64, então para amd64 o Docker emula e demora mais:

   ```bash
   docker buildx build --platform linux/amd64 -f apps/api/Dockerfile -t promomind-api:TAG --load apps/api
   docker buildx build --platform linux/amd64 -f apps/web/Dockerfile -t promomind-web:TAG --build-arg NEXT_PUBLIC_WEB_URL=https://SEU.DOMINIO --load .
   ```

3. **Enviar** as imagens (num `tmux` destacado, para uma queda da conexão não matar a cópia):

   ```bash
   docker save promomind-api:TAG promomind-web:TAG | gzip | ssh USUARIO@SERVIDOR 'gunzip | sudo docker load'
   ```

4. **No servidor**, subir sem buildar:

   ```bash
   sudo docker compose --env-file .env up -d --no-build
   ```

   A `TAG` é lida do `.env`. O primeiro boot da API aplica as migrations e cria a conta inicial.

   No servidor o usuário `ubuntu` não está no grupo `docker`: todo comando Docker lá leva `sudo`.

5. **Conferir**: `https://SEU.DOMINIO` abre o login; entrar com o `SEED_ADMIN_USERNAME` e a senha do `.env`; `sudo docker compose ps` com tudo `running`/`healthy`.

## Atualizar

Mesmos passos 2 a 4, com uma `TAG` nova. Antes de uma versão que traga migration, um dump do banco:

```bash
sudo docker compose exec -T db pg_dump -U promomind -d promomind | gzip > ~/promomind-ANTES-AAAAMMDD.sql.gz
```

Voltar atrás: subir de novo com a `TAG` anterior (as imagens antigas continuam no servidor até serem apagadas).

## Pendências

- Backup automático do banco (hoje só o dump manual acima) e snapshot da instância no console da AWS.
- Rate limit por IP na API (hoje só o bloqueio por conta).
- Monitoramento e alerta de queda.
