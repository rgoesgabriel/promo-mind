# Deploy na AWS: guia de continuação

Atualizado em 03/12/2026. Este arquivo é **autossuficiente**: quem o ler (você, em outra máquina, ou outra sessão do Claude) consegue continuar o deploy sem o histórico da conversa. O roteiro técnico resumido está em [deploy.md](deploy.md).

## 0. Resumo

- O servidor da AWS está **limpo e preparado**, mas o **PromoMind ainda não está rodando** nele.
- **Falta o domínio** (DNS no Registro.br apontando para `18.231.77.171`) e a **conta inicial** (usuário e senha).
- O acesso ao servidor foi feito com uma **chave SSH que só existe no Mac antigo**. Na máquina nova é preciso gerar outra (seção 2).
- Os **backups do Sandora staging** estão no Mac antigo e no servidor (seção 4).
- **Nada secreto vai para o repositório**: nem a chave privada, nem o `.env`, nem senhas.

## 1. Repositório e ferramentas

| | |
|---|---|
| Repositório | `https://github.com/rgoesgabriel/promo-mind.git`, branch `main` |
| Login no GitHub | por **HTTPS** (Git Credential Manager). O SSH do GitHub **não está configurado** em nenhuma máquina |
| Estrutura | monorepo pnpm + Turborepo: `apps/web` (Next 16), `apps/api` (.NET 10), `packages/*`. Ver [README](../README.md) e [arquitetura](arquitetura.md) |

Na máquina de trabalho precisam estar instalados:

- **Git**, **Node 20+**, **pnpm 10** (`pnpm install` na raiz).
- **Docker com `buildx`**, para buildar as imagens. O servidor é **x86_64**, então as imagens são `linux/amd64`. Num Mac de chip Apple (arm64) o Docker emula, e o build demora bem mais (dezenas de minutos na primeira vez).
- **.NET 10 SDK** (em `~/.dotnet`), só se for mexer na API.

## 2. Acesso ao servidor (a chave SSH)

### 2.1 O que existe hoje

O acesso do Claude ao servidor foi feito com uma chave **gerada no Mac antigo** (`Mac-mini-de-Desenvolvedor`):

| | |
|---|---|
| Chave privada | `~/.ssh/promomind-vps` **no Mac antigo, e em nenhum outro lugar** (sem passphrase) |
| Chave pública | `~/.ssh/promomind-vps.pub` |
| Impressão digital | `SHA256:V4ph3JsF/2U0ft/1whSbh7QbwgMScanrV5Dx6j6YdgU` (ED25519) |
| Autorizada no servidor | em `/home/ubuntu/.ssh/authorized_keys`, com o comentário `promomind-vps@Mac-mini-de-Desenvolvedor` |
| Outra chave autorizada | `LightsailDefaultKeyPair` (a chave padrão que a própria AWS criou para a instância) |

Chave pública, para reconhecer:

```
ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAICWE4RFxDOl0N8xd/wEztVvU2CUKhHDPiY9AEQrRhQ6T promomind-vps@Mac-mini-de-Desenvolvedor
```

> ⛔ **A chave PRIVADA nunca vai para o Git, para o chat, para e-mail ou para qualquer arquivo versionado.** Quem a tem, entra no servidor com `sudo`. Por isso ela **não acompanha o repositório**, e este arquivo só traz a parte pública. A chave `sandora-vps`, citada na documentação antiga do Sandora, é de **outro servidor** (a produção do Sandora): não é para este.

### 2.2 Como entrar a partir de OUTRA máquina

Escolha **uma** das três saídas.

**A. Gerar uma chave nova na máquina nova (recomendado).** Nada secreto trafega.

1. Na máquina nova:

   ```bash
   ssh-keygen -t ed25519 -f ~/.ssh/promomind-vps -C "promomind-vps@$(hostname -s)"
   cat ~/.ssh/promomind-vps.pub
   ```

2. Autorize essa chave pública no servidor. Como a máquina nova ainda não entra, use o **terminal do navegador do Lightsail** (console da AWS, a instância, **Connect using SSH**) e rode, colando a linha do `.pub` no lugar indicado:

   ```bash
   echo 'COLE_AQUI_A_LINHA_DO_.PUB' >> ~/.ssh/authorized_keys
   ```

   Não imprime nada se der certo.

**B. Baixar a chave padrão da AWS (`LightsailDefaultKeyPair`).** No console do Lightsail, pela página da conta, na parte de chaves SSH, dá para baixar o `.pem` padrão da região (São Paulo). Use-o com `ssh -i caminho/da/chave.pem ubuntu@18.231.77.171`. *(Pelo que sei; o caminho exato do console pode variar.)*

**C. Copiar a chave privada do Mac antigo.** Só por meio seguro (AirDrop direto entre os seus aparelhos, pendrive). Nunca por e-mail ou mensageiro. Na máquina nova: `chmod 600 ~/.ssh/promomind-vps`. Depois, apague a cópia intermediária.

### 2.3 Atalho de conexão (recomendado)

Crie (ou acrescente) em `~/.ssh/config` da máquina de trabalho:

```
Host promomind
    HostName 18.231.77.171
    User ubuntu
    IdentityFile ~/.ssh/promomind-vps
    IdentitiesOnly yes
```

Assim, todos os comandos abaixo viram `ssh promomind ...`. Evita também uma armadilha do `zsh`: guardar as opções do `ssh` numa variável (`SSH="ssh -i ..."`) **não funciona** nele, porque o `zsh` não separa a variável em palavras.

### 2.4 Teste

```bash
ssh promomind 'hostname; sudo docker ps'
```

Na primeira conexão, o SSH pergunta se confia no servidor. Confira a impressão digital que ele mostra com uma destas:

```
ED25519 SHA256:LsutWf6XiZVifE3o87Q0oMaCCRH+e/ZKuUaGFvgJ9Ws
RSA     SHA256:PSqcB2/fM7iyKNvLRKThCjMOylrIS2K7ghPQ+3x/UbU
ECDSA   SHA256:6oQiGHDHx/Fof2z9nNx1pO+TEDIbHPS9cS3TmdY6nQE
```

### 2.5 Revogar uma chave

Para tirar o acesso de uma chave (por exemplo a do Mac antigo, quando não for mais usar), no servidor apague a linha dela de `~/.ssh/authorized_keys` (identifique pelo comentário):

```bash
cp ~/.ssh/authorized_keys ~/.ssh/authorized_keys.bak
grep -v 'promomind-vps@Mac-mini-de-Desenvolvedor' ~/.ssh/authorized_keys.bak > ~/.ssh/authorized_keys
```

Nunca apague a `LightsailDefaultKeyPair` sem ter outra chave funcionando.

## 3. O servidor

| | |
|---|---|
| Instância | Lightsail `sandora-stg` (o Lightsail **não permite renomear** uma instância; é só um rótulo e nada depende dele) |
| Região | São Paulo (zona A) |
| IP público fixo | `18.231.77.171` |
| Hardware | 2 vCPU, 1,9 GB de RAM (+ 2 GB de swap), 60 GB de disco (≈ 50 GB livres) |
| Sistema | Ubuntu 24.04, **x86_64** |
| Usuário | `ubuntu`, com `sudo` sem senha |
| Docker | 29.x com Compose v5. **O usuário `ubuntu` não está no grupo `docker`: todo comando Docker lá leva `sudo`** |
| Firewall | `ufw` inativo; as portas 22, 80 e 443 são do **firewall do Lightsail** (aba Networking da instância). 80 e 443 já estão abertas |
| Pasta do projeto | `/home/ubuntu/promo-mind/deploy` (tem `docker-compose.yml`, `Caddyfile` e `.env.example`; **falta o `.env`**) |
| Imagens já no servidor | `postgres:17` e `caddy:2` |

**Não construa imagens no servidor**: 1,9 GB de RAM não aguenta o build do Next nem o do .NET. Builda-se na máquina de trabalho e envia-se (seção 6).

## 4. O que já foi feito

- O **Sandora staging**, que usava esta máquina, foi **removido**: containers, volumes, imagem, cache de build (9 GB) e a pasta do projeto. Antes disso foi feito backup.
- **Backups do Sandora staging** (dump do banco com 37 usuários e 64 tabelas, 115 arquivos de upload, e os `.env`):
  - **No servidor**, em `/home/ubuntu/`: `sandora-stg-20261203.sql.gz` (o banco) e `sandora-stg-uploads-20261203.tar.gz` (os uploads).
  - **No Mac antigo**, em `~/Documents/backup-sandora-staging-20261203/`: os dois arquivos acima **e** os `.env` do Sandora (`sandora-stg-deploy.env`, `sandora-stg-home.env`, com permissão 600). Os `.env` **só existem lá**: se for desligar o Mac antigo, copie essa pasta.
- A **produção do Sandora** (`54.207.110.89`) **nunca foi tocada**, e não deve ser.
- No repositório, ficaram prontos: `deploy/docker-compose.yml`, `deploy/Caddyfile`, `deploy/.env.example`. O compose, o Caddyfile e a **imagem da web** foram testados. A **imagem da API para amd64 não foi testada** (o build estava em andamento).
- Uma correção que o build da imagem revelou: `NEXT_PUBLIC_WEB_URL` vazia derrubava o `next build` (`new URL("")`). Já corrigida em `apps/web/app/layout.tsx`.

## 5. O que VOCÊ faz no Registro.br (criar o registro A)

O domínio precisa apontar para o servidor **antes** da subida: o Caddy só emite o HTTPS quando o DNS já resolve. Os nomes dos botões do painel podem variar um pouco.

### 5.1 Descubra onde o DNS do domínio está

1. Entre em **registro.br** com o seu login.
2. Abra **Meus domínios** e clique no domínio do PromoMind.
3. Na seção **DNS**, veja os **servidores DNS**:
   - do próprio Registro.br (algo como `a.auto.dns.br`, `b.auto.dns.br`): **caminho A**;
   - de outro provedor (Cloudflare, Route 53, Hostinger e similares): **caminho B**.

### 5.2 Caminho A: o DNS está no Registro.br

1. Na seção DNS, clique em **Editar zona** (às vezes "Configurar zona DNS").
2. Clique em **Nova entrada** e preencha:

| Campo | Valor |
|---|---|
| **Tipo** | `A` |
| **Nome** | o subdomínio escolhido, por exemplo `painel`. Para o domínio raiz, deixe vazio. |
| **Dados / Endereço IP** | `18.231.77.171` |
| **TTL** | o menor disponível (300 ou 600). Se só houver 3600, tudo bem. |

3. Salve ou publique as alterações. O painel costuma ter um botão final de **Salvar** ou **Publicar**; sem ele a entrada não vale.

### 5.3 Caminho B: o DNS está em outro provedor

O registro A se cria no painel **desse provedor**, com os mesmos valores acima. Não mexa nos servidores DNS do Registro.br.

### 5.4 Cuidados

- **Não apague** entradas existentes, principalmente `MX` e `TXT` (e-mail). Só acrescente.
- Um nome não pode ter **A e CNAME ao mesmo tempo**. Se já houver um CNAME com o nome escolhido, ele precisa sair antes.
- **Não crie registro AAAA** (IPv6): não é necessário, e um AAAA errado quebra o acesso de quem usa IPv6.

### 5.5 Como conferir

Leva de alguns minutos até uma hora:

```bash
dig +short painel.seudominio.com.br
```

Deve devolver `18.231.77.171`.

## 6. Subida passo a passo

Pré-requisitos: o DNS resolvendo (seção 5), o acesso funcionando (seção 2) e o repositório atualizado (`git pull` na `main`). Rode **um comando por vez** e leia a saída antes do próximo.

Defina, na máquina de trabalho, o domínio e a etiqueta da versão (use a data):

```bash
export DOMINIO=painel.seudominio.com.br
export TAG=2026-12-04
```

### 6.1 Buildar as imagens (na raiz do repositório)

```bash
docker buildx build --platform linux/amd64 -f apps/api/Dockerfile -t promomind-api:$TAG --load apps/api
```

```bash
docker buildx build --platform linux/amd64 -f apps/web/Dockerfile -t promomind-web:$TAG --build-arg NEXT_PUBLIC_WEB_URL=https://$DOMINIO --load .
```

`NEXT_PUBLIC_WEB_URL` é assada no pacote do navegador no build: mudar o domínio exige **rebuildar a imagem da web**.

### 6.2 Enviar as imagens ao servidor

```bash
docker save promomind-api:$TAG promomind-web:$TAG | gzip | ssh promomind 'gunzip | sudo docker load'
```

Se a conexão cair no meio, rode de novo (é idempotente). Para um envio longo, rode dentro de `tmux` ou com `nohup`.

### 6.3 Criar o `.env` no servidor

Os segredos são gerados **no servidor**, e não passam pelo seu terminal, pelo chat nem pelo repositório:

```bash
ssh promomind
```

Já dentro do servidor:

```bash
cd ~/promo-mind/deploy && cp .env.example .env && chmod 600 .env
```

```bash
sed -i "s|^POSTGRES_PASSWORD=.*|POSTGRES_PASSWORD=$(openssl rand -hex 24)|" .env
```

```bash
sed -i "s|^JWT_SIGNING_KEY=.*|JWT_SIGNING_KEY=$(openssl rand -base64 48 | tr -d '\n')|" .env
```

Preencha o resto à mão (`nano .env`): `DOMAIN`, `NEXT_PUBLIC_WEB_URL` (com `https://`), `SEED_ADMIN_USERNAME`, `SEED_ADMIN_PASSWORD`, `SEED_ADMIN_NAME` e `TAG` (a mesma do build).

Cuidados com os valores do `.env`: **não use `$`, `#`, aspas nem espaços** na senha da conta inicial (o Compose os interpreta). Use letras, números e `-_.@`. A senha precisa ser **forte e própria**: a senha de desenvolvimento do README (`promomind123`) **nunca** vale aqui.

### 6.4 Subir

```bash
cd ~/promo-mind/deploy && sudo docker compose --env-file .env up -d --no-build
```

Se faltar variável obrigatória, o Compose para com a mensagem dizendo qual. No primeiro boot a API aplica as migrations e cria a conta inicial.

### 6.5 Conferir

```bash
sudo docker compose ps
```

Tudo deve estar `running` (e o `db` `healthy`).

```bash
sudo docker compose logs --tail=50 api
```

Deve mostrar "Conta inicial '...' criada" e a API escutando.

```bash
curl -sI https://painel.seudominio.com.br | head -3
```

Deve responder `200` com HTTPS válido. Depois, abra o domínio no navegador e entre com a conta inicial. Rota protegida sem sessão (`/links`) deve redirecionar para o login, e `https://SEU.DOMINIO/v1/me` deve responder `401`.

**Se o HTTPS não sai:** quase sempre é o DNS ainda não resolvendo. Veja `sudo docker compose logs --tail=50 caddy`; o Caddy tenta de novo sozinho depois que o DNS resolve.

## 7. Depois da primeira subida

### Atualizar (nova versão)

Repita 6.1 e 6.2 com uma `TAG` nova, ajuste a `TAG` no `.env` do servidor e rode o 6.4. Antes de uma versão que traga migration, faça um dump:

```bash
sudo docker compose exec -T db pg_dump -U promomind -d promomind | gzip > ~/promomind-ANTES-AAAAMMDD.sql.gz
```

### Voltar atrás

Ponha no `.env` a `TAG` anterior e rode o 6.4 (as imagens antigas continuam no servidor até serem apagadas).

### Destrancar uma conta

O login tranca a conta por 15 minutos depois de 5 senhas erradas. Para destrancar na hora:

```bash
sudo docker compose exec -T db psql -U promomind -d promomind -c 'update "Users" set "LockedUntil"=null,"FailedLoginAttempts"=0;'
```

## 8. Armadilhas já conhecidas

- **`zsh`**: opções do `ssh` em variável não funcionam; use o `~/.ssh/config` (seção 2.3) ou uma função.
- **macOS não tem `timeout`.** Use `GIT_TERMINAL_PROMPT=0` para o `git` não ficar esperando senha.
- **`sudo` em todo Docker no servidor** (o `ubuntu` não está no grupo `docker`).
- **A API recusa subir** fora do desenvolvimento com a chave JWT de desenvolvimento ou com menos de 32 caracteres.
- **A conta inicial só é criada com a tabela de usuários vazia.** Mudar `SEED_ADMIN_*` depois não faz nada. **Ainda não existe troca de senha** na aplicação (ver pendências).
- **O preenchimento do login (`admin` / senha de dev) só existe em desenvolvimento** e não vai no build de produção. Conferido.
- **Só o Caddy publica porta** (80 e 443). A API (8080) e a web (3000) ficam na rede interna do Docker.
- **Registro `api-stg` do Sandora no GoDaddy** ainda aponta para este IP. É inofensivo, mas dá para apagar.

## 9. Pendências e decisões em aberto

1. **O domínio** do PromoMind e o registro A (seção 5).
2. **A conta inicial** (usuário e senha forte e própria).
3. **Troca de senha na aplicação**: não existe. Hoje só dá para mudar mexendo no banco.
4. **Backup automático do banco** e snapshot da instância (console da AWS). Hoje só o dump manual.
5. **Rate limit por IP** na API (hoje só o bloqueio por conta).
6. **Monitoramento e alerta de queda.**
7. **Nome da instância** `sandora-stg`: opcional. Para mudar, snapshot, nova instância com o nome novo e mover o IP fixo para ela.
8. **Imagem da API para amd64**: ainda não testada num servidor.
