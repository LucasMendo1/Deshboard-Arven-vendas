# 🚀 Deploy Automático via Git no Portainer

Este guia mostra como fazer deploy direto do repositório Git no Portainer, **sem precisar fazer build manual**.

---

## ✅ Pré-requisitos

1. **Portainer instalado** (ver seção de instalação abaixo)
2. **Repositório Git** com o código (GitHub, GitLab, Bitbucket, etc.)
3. **Credenciais Supabase** prontas

---

## 📦 1. Instalar Portainer (se ainda não tiver)

### No seu servidor VPS:

```bash
# Criar volume
docker volume create portainer_data

# Rodar Portainer
docker run -d \
  -p 9000:9000 \
  -p 8000:8000 \
  --name portainer \
  --restart=unless-stopped \
  -v /var/run/docker.sock:/var/run/docker.sock \
  -v portainer_data:/data \
  portainer/portainer-ce:latest
```

Acesse: `http://SEU_IP_VPS:9000`

---

## 🔧 2. Preparar o Repositório Git

### 2.1 Garantir que os arquivos necessários estão no Git

O repositório **DEVE** conter:
- ✅ `Dockerfile`
- ✅ `docker-compose.portainer.yml` (ou `docker-compose.yml`)
- ✅ Todo o código fonte

### 2.2 Fazer commit e push

```bash
git add .
git commit -m "Preparar para deploy no Portainer"
git push origin main
```

### 2.3 Tornar o repositório público OU gerar token

#### Opção A: Repositório Público (mais fácil)
- No GitHub: Settings → Danger Zone → Change visibility → Public

#### Opção B: Repositório Privado (usar token)

**GitHub:**
1. GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Generate new token (classic)
3. Selecione: `repo` (all)
4. Copie o token gerado

**GitLab:**
1. GitLab → User Settings → Access Tokens
2. Selecione: `read_repository`
3. Copie o token

---

## 🎯 3. Deploy no Portainer via Git

### 3.1 Acessar Portainer

1. Acesse: `http://SEU_IP_VPS:9000`
2. Faça login
3. Vá em **Stacks** → **+ Add stack**

### 3.2 Configurar a Stack

**Nome da Stack:**
```
marketing-dashboard-arven
```

**Build method:** Selecione **🔗 Git Repository**

### 3.3 Configuração do Repositório

#### **Repository URL:**

**Repositório Público:**
```
https://github.com/seu-usuario/seu-repositorio
```

**Repositório Privado (com token):**

**GitHub:**
```
https://SEU_TOKEN@github.com/seu-usuario/seu-repositorio.git
```

**GitLab:**
```
https://oauth2:SEU_TOKEN@gitlab.com/seu-usuario/seu-repositorio.git
```

#### **Repository reference:**
```
refs/heads/main
```
*(ou `refs/heads/master` se usa master)*

#### **Compose path:**
```
docker-compose.portainer.yml
```
*(ou `docker-compose.yml` se renomeou)*

### 3.4 Autenticação (se privado)

Se marcou "Authentication", preencha:
- **Username:** seu usuário do Git
- **Personal Access Token:** o token gerado

### 3.5 Configurar Variáveis de Ambiente

Clique em **Advanced mode** e adicione:

```env
# Supabase Configuration (obrigatório)
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
DATABASE_URL=postgresql://postgres:senha@db.seu-projeto.supabase.co:5432/postgres

# Session Secret (obrigatório - gere um novo)
SESSION_SECRET=cole_aqui_64_caracteres_aleatorios

# White Label - ARVEN (opcional - já tem padrão)
VITE_APP_NAME=Dashboard ARVEN
VITE_APP_DESCRIPTION=Plataforma de Inteligência de Marketing
VITE_COMPANY_NAME=ARVEN Marketing
VITE_LOGO_URL=/arven-logo.png
```

**Gerar SESSION_SECRET:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3.6 Opções Adicionais (Recomendado)

#### ✅ Ativar Auto-update (Opcional)

Marque **Enable GitOps updates** se quiser que o Portainer:
- Verifique updates no Git a cada X minutos
- Faça redeploy automático quando houver mudanças

**Fetch interval:** `5` (minutos)

### 3.7 Deploy!

1. Revise tudo
2. Clique em **Deploy the stack**
3. Aguarde o build (pode levar 5-10 minutos na primeira vez)

---

## 📊 4. Monitorar o Deploy

### 4.1 Ver Logs do Build

No Portainer:
- **Stacks** → `marketing-dashboard-arven` → Clique no container → **Logs**

Ou via CLI no servidor:
```bash
docker logs marketing-dashboard-arven -f
```

### 4.2 Verificar Status

```bash
# Ver containers rodando
docker ps

# Testar health check
curl http://localhost:5000/api/health
```

Resposta esperada:
```json
{
  "status": "ok",
  "timestamp": "2024-11-05T...",
  "uptime": 123.45
}
```

### 4.3 Acessar a Aplicação

- **Local (no servidor):** `http://localhost:5000`
- **Externo:** `http://SEU_IP_VPS:5000`

---

## 🔄 5. Atualizar a Aplicação

### Método 1: Push para Git + Manual Update

```bash
# 1. Fazer alterações no código
git add .
git commit -m "Atualização X"
git push origin main

# 2. No Portainer:
# Stacks → marketing-dashboard-arven → Update the stack → Pull latest version
```

### Método 2: Auto-update (se ativou GitOps)

1. Faça push para o Git
2. Aguarde o intervalo configurado (5 minutos)
3. Portainer atualiza automaticamente

### Método 3: Webhook (Mais avançado)

Configure webhook no Portainer para deploy via CI/CD:

1. **Portainer:** Stacks → `marketing-dashboard-arven` → Webhooks → Create
2. Copie a URL gerada
3. **GitHub:** Settings → Webhooks → Add webhook
   - **Payload URL:** Cole a URL do Portainer
   - **Content type:** `application/json`
   - **Events:** Just the push event
4. Salve

Agora cada push faz deploy automático! 🚀

---

## 🌐 6. Configurar Domínio e SSL (Opcional)

### 6.1 Instalar Nginx

```bash
sudo apt update
sudo apt install nginx certbot python3-certbot-nginx -y
```

### 6.2 Configurar Nginx

Crie `/etc/nginx/sites-available/dashboard-arven`:

```nginx
server {
    listen 80;
    server_name seu-dominio.com www.seu-dominio.com;

    # Logs
    access_log /var/log/nginx/dashboard-arven-access.log;
    error_log /var/log/nginx/dashboard-arven-error.log;

    # Proxy para o Docker container
    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        
        # Headers importantes
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
        
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Ativar o site
sudo ln -s /etc/nginx/sites-available/dashboard-arven /etc/nginx/sites-enabled/

# Testar configuração
sudo nginx -t

# Recarregar Nginx
sudo systemctl reload nginx
```

### 6.3 Configurar SSL (HTTPS)

```bash
sudo certbot --nginx -d seu-dominio.com -d www.seu-dominio.com
```

Siga as instruções e pronto! ✅

**Acesse:** `https://seu-dominio.com`

---

## 🐛 7. Troubleshooting

### ❌ Erro: "Failed to build"

**Causas comuns:**
- Arquivo Dockerfile não encontrado
- Erros de sintaxe no código
- Falta de dependências

**Solução:**
```bash
# Ver logs completos do build
docker logs marketing-dashboard-arven -f

# Testar build localmente
docker build -t teste .
```

### ❌ Erro: "Authentication failed"

**Solução:**
- Verifique se o token tem permissão `repo`
- Use formato correto: `https://TOKEN@github.com/user/repo.git`
- Para repositórios públicos, remova autenticação

### ❌ Container inicia mas não responde

**Solução:**
```bash
# Verificar se está rodando
docker ps

# Ver logs
docker logs marketing-dashboard-arven --tail 100

# Verificar variáveis de ambiente
docker exec marketing-dashboard-arven env | grep VITE
```

### ❌ Erro de conexão com banco

**Solução:**
1. Verifique `DATABASE_URL` está correto
2. Teste a conexão:
```bash
docker exec -it marketing-dashboard-arven node -e "console.log('Testing DB connection...'); const db = require('@neondatabase/serverless').neon(process.env.DATABASE_URL); db('SELECT 1').then(() => console.log('✅ Connected')).catch(e => console.log('❌ Error:', e.message))"
```

### 🔍 Verificar saúde do container

```bash
# Status geral
docker inspect marketing-dashboard-arven | grep -A 10 Health

# Health check manual
curl http://localhost:5000/api/health
```

---

## 📋 Checklist Completo

Antes de fazer deploy, confirme:

- [ ] Código commitado e pushed para Git
- [ ] `Dockerfile` presente no repositório
- [ ] `docker-compose.portainer.yml` presente
- [ ] Portainer instalado e acessível
- [ ] Credenciais Supabase prontas
- [ ] `SESSION_SECRET` gerado
- [ ] Variáveis de ambiente configuradas no Portainer

Durante deploy:
- [ ] Repository URL correto
- [ ] Branch correto (main/master)
- [ ] Compose path correto
- [ ] Variáveis de ambiente preenchidas
- [ ] Deploy iniciado

Após deploy:
- [ ] Container rodando (`docker ps`)
- [ ] Health check OK (`/api/health`)
- [ ] Aplicação acessível (`http://ip:5000`)
- [ ] Logs sem erros

---

## 🎯 Resumo Ultra Rápido

```bash
# 1. Instalar Portainer
docker run -d -p 9000:9000 --name portainer --restart=unless-stopped \
  -v /var/run/docker.sock:/var/run/docker.sock \
  -v portainer_data:/data portainer/portainer-ce:latest

# 2. No Portainer (http://seu-ip:9000):
#    Stacks → Add stack → Git Repository
#    
#    URL: https://github.com/seu-usuario/seu-repo
#    Compose path: docker-compose.portainer.yml
#    
#    Environment variables:
#    - VITE_SUPABASE_URL=...
#    - VITE_SUPABASE_ANON_KEY=...
#    - SUPABASE_SERVICE_ROLE_KEY=...
#    - DATABASE_URL=...
#    - SESSION_SECRET=...
#    
#    Deploy!

# 3. Acessar
curl http://seu-ip:5000/api/health
# Abrir: http://seu-ip:5000
```

---

## 🎉 Pronto!

Seu dashboard ARVEN está rodando automaticamente do Git!

**Vantagens deste método:**
- ✅ Deploy em 1 clique
- ✅ Atualização automática (se ativar GitOps)
- ✅ Sem build manual
- ✅ Histórico completo no Git
- ✅ Fácil rollback (mudar branch/tag)

**Para atualizar:** Apenas faça `git push` e o Portainer atualiza!
