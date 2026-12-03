# Deploy na AWS: onde paramos e o que falta

Atualizado em 03/12/2026. Este arquivo existe para **continuar o deploy de outra máquina**: diz o que já foi feito, o que VOCÊ faz no Registro.br e o que falta rodar. O roteiro técnico completo está em [deploy.md](deploy.md).

## 1. Onde paramos

O servidor ainda **não está rodando o PromoMind**. Está limpo e preparado, esperando o domínio.

| | |
|---|---|
| Servidor | instância do Lightsail `sandora-stg` (o nome não dá para trocar; é só um rótulo), São Paulo, 2 vCPU, 1,9 GB de RAM, 60 GB de disco |
| IP público fixo | `18.231.77.171` |
| Sistema | Ubuntu 24.04, arquitetura **x86_64** (as imagens são buildadas para `linux/amd64`) |
| Usuário SSH | `ubuntu` (com `sudo` sem senha) |
| Docker | instalado, com as imagens `postgres:17` e `caddy:2` já baixadas |
| Pasta do projeto | `/home/ubuntu/promo-mind/deploy` (já tem `docker-compose.yml` e `Caddyfile`; **falta o `.env`**) |
| Firewall da VM | `ufw` inativo; as portas 80 e 443 são controladas pelo firewall do Lightsail (já estavam abertas) |

**O que foi feito no servidor**

- O Sandora staging (que usava esta máquina) foi **removido**: containers, volumes, imagem, cache de build e a pasta. Antes, foi feito backup.
- O backup (dump do banco, 37 usuários e 64 tabelas, mais os 115 arquivos de upload e os `.env`) está em **dois lugares**: no servidor, em `/home/ubuntu/sandora-stg-20261203.*`, e **só no Mac antigo**, em `~/Documents/backup-sandora-staging-20261203/`. Se for apagar o servidor ou trocar de máquina, copie esses arquivos antes.
- A produção do Sandora (`54.207.110.89`) **nunca foi tocada**.

**O que está pronto no repositório:** `deploy/docker-compose.yml`, `deploy/Caddyfile`, `deploy/.env.example` e o [roteiro](deploy.md). O compose, o Caddyfile e a imagem da web foram testados; a imagem da API (amd64) estava sendo buildada e **não foi testada**.

## 2. O que VOCÊ faz no Registro.br (criar o registro A)

O domínio precisa apontar para o servidor **antes** da subida: o Caddy só emite o HTTPS quando o DNS já resolve. Os nomes dos botões do painel podem variar um pouco.

### 2.1 Descubra onde o DNS do domínio está

1. Entre em **registro.br** com o seu login.
2. Abra **Meus domínios** e clique no domínio do PromoMind.
3. Na seção **DNS**, veja os **servidores DNS**:
   - do próprio Registro.br (algo como `a.auto.dns.br`, `b.auto.dns.br`): **caminho A**;
   - de outro provedor (Cloudflare, Route 53, Hostinger e similares): **caminho B**.

### 2.2 Caminho A: o DNS está no Registro.br

1. Na seção DNS, clique em **Editar zona** (às vezes "Configurar zona DNS").
2. Clique em **Nova entrada** e preencha:

| Campo | Valor |
|---|---|
| **Tipo** | `A` |
| **Nome** | o subdomínio escolhido, por exemplo `painel`. Para o domínio raiz, deixe vazio. |
| **Dados / Endereço IP** | `18.231.77.171` |
| **TTL** | o menor disponível (300 ou 600). Se só houver 3600, tudo bem. |

3. Salve ou publique as alterações. O painel costuma ter um botão final de **Salvar** ou **Publicar**; sem ele a entrada não vale.

### 2.3 Caminho B: o DNS está em outro provedor

O registro A se cria no painel **desse provedor**, com os mesmos valores acima. Não mexa nos servidores DNS do Registro.br.

### 2.4 Cuidados

- **Não apague** entradas existentes, principalmente `MX` e `TXT` (e-mail). Só acrescente.
- Um nome não pode ter **A e CNAME ao mesmo tempo**. Se já houver um CNAME com o nome escolhido, ele precisa sair antes.
- **Não crie registro AAAA** (IPv6): não é necessário, e um AAAA errado quebra o acesso de quem usa IPv6.

### 2.5 Como conferir

Leva de alguns minutos até uma hora. No terminal:

```bash
dig +short painel.seudominio.com.br
```

Deve devolver `18.231.77.171`.

## 3. O que falta fazer (depois que o DNS resolver)

Detalhes e comandos em [deploy.md](deploy.md), seção "Primeira subida". Em resumo:

1. **Definir o domínio** (o completo, por exemplo `painel.seudominio.com.br`) e a **conta inicial** (usuário e senha forte e própria; a senha de desenvolvimento do README **nunca** vale em produção).
2. **Buildar as imagens para `linux/amd64`** na máquina de trabalho. A da web leva o domínio: `--build-arg NEXT_PUBLIC_WEB_URL=https://SEU.DOMINIO`. As imagens buildadas no Mac antigo não vão junto: **rebuilde** na máquina nova.
3. **Enviar as imagens** ao servidor (`docker save | gzip | ssh ... 'gunzip | docker load'`).
4. **Criar o `.env` no servidor** (`/home/ubuntu/promo-mind/deploy/.env`, a partir do `.env.example`), gerando os segredos lá mesmo: `openssl rand -hex 24` (senha do banco) e `openssl rand -base64 48` (chave JWT). O `.env` nunca vai ao repositório.
5. **Subir** com `docker compose --env-file .env up -d --no-build` e **conferir**: `https://SEU.DOMINIO` abre o login, e a conta inicial entra.

Depois: apagar o registro `api-stg` do Sandora no GoDaddy (ainda aponta para este IP; é inofensivo, mas é lixo) e, se quiser, trocar o nome da instância (snapshot, nova instância com o nome novo e mover o IP fixo).

## 4. Continuar de OUTRA máquina

### 4.1 Acesso ao servidor

O acesso foi feito com uma chave SSH **gerada no Mac antigo** (`~/.ssh/promomind-vps`, sem passphrase). A chave **privada não está no repositório nem no servidor**, e a outra máquina não a tem. Duas saídas:

- **Gerar uma chave nova na máquina nova** (recomendado) e autorizá-la no servidor. Na máquina nova:

  ```bash
  ssh-keygen -t ed25519 -f ~/.ssh/promomind-vps -C "promomind-vps@$(hostname -s)"
  cat ~/.ssh/promomind-vps.pub
  ```

  Depois, no console do Lightsail (**Connect using SSH**), acrescente a linha `.pub` ao servidor:

  ```bash
  echo 'COLE_AQUI_A_CHAVE_PUBLICA' >> ~/.ssh/authorized_keys
  ```

- **Copiar a chave do Mac antigo** por um meio seguro (por exemplo AirDrop ou um pendrive) para `~/.ssh/promomind-vps` na máquina nova, com `chmod 600`.

Teste do acesso:

```bash
ssh -o IdentitiesOnly=yes -i ~/.ssh/promomind-vps ubuntu@18.231.77.171 'hostname; docker ps'
```

### 4.2 Ferramentas necessárias na máquina nova

Git, Node 20+ e pnpm 10, Docker com `buildx` (para buildar `linux/amd64` num Mac de chip Apple o Docker emula, e o build é mais demorado), e o .NET 10 SDK se for mexer na API. Veja o [README](../README.md).

### 4.3 O que NÃO vai junto

- A chave SSH privada e os backups do Sandora (só no Mac antigo, e os dumps também no servidor).
- As imagens Docker buildadas (precisam ser refeitas).
- O `.env` do servidor (ainda nem existe).
