# 🚀 Deploy Automático - Portainer + Git

Guia completo para fazer deploy do Dashboard ARVEN diretamente do Git usando Portainer.io.

---

## 📋 Pré-requisitos

- VPS/Servidor com Docker instalado
- Portainer instalado e rodando
- Código no Git (GitHub, GitLab, Bitbucket)
- Credenciais do Supabase

---

## 🐳 1. Instalar Portainer

Se ainda não tem o Portainer instalado:

```bash
# Criar volume para dados
docker volume create portainer_data

# Instalar Portainer
docker run -d \
  -p 9000:9000 \
  -p 8000:8000 \
  --name portainer \
  --restart=unless-stopped \
  -v /var/run/docker.sock:/var/run/docker.sock \
  -v portainer_data:/data \
  portainer/portainer-ce:latest
```

Acesse: `http://SEU_IP:9000`

---

## 📦 2. Preparar o Repositório Git

### 2.1 Fazer commit dos arquivos necessários

Certifique-se que seu repositório tem:
- ✅ `Dockerfile`
- ✅ `docker-compose.portainer.yml`
- ✅ Todo código fonte

```bash
git add .
git commit -m "Deploy ready"
git push origin main
```

### 2.2 Configurar acesso ao repositório

**Repositório Público:**
- Nenhuma configuração extra necessária

**Repositório Privado:**
1. GitHub → Settings → Developer settings → Personal access tokens → Generate new token
2. Permissões: `repo` (todas)
3. Copie o token gerado

---

## 🎯 3. Deploy no Portainer

### 3.1 Criar a Stack

1. Acesse Portainer: `http://SEU_IP:9000`
2. Navegue: **Stacks** → **+ Add stack**
3. Nome da stack: `marketing-dashboard-arven`
4. Build method: Selecione **Git Repository**

### 3.2 Configurar o Repositório

**Repository URL:**
```
https://github.com/seu-usuario/seu-repositorio
```

Se privado, use:
```
https://SEU_TOKEN@github.com/seu-usuario/seu-repositorio.git
```

**Repository reference:**
```
refs/heads/main
```
(ou `refs/heads/master` se usa master)

**Compose path:**
```
docker-compose.portainer.yml
```

### 3.3 Configurar Variáveis de Ambiente

Clique em **Advanced mode** e adicione:

```env
# Supabase (obrigatório)
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
DATABASE_URL=postgresql://postgres:senha@db.seu-projeto.supabase.co:5432/postgres

# Session Secret (obrigatório - gere um novo)
SESSION_SECRET=seu_secret_aleatorio_64_caracteres

# White Label ARVEN (opcional - já tem valores padrão)
VITE_APP_NAME=Dashboard ARVEN
VITE_COMPANY_NAME=ARVEN Marketing
VITE_APP_DESCRIPTION=Plataforma de Inteligência de Marketing
VITE_LOGO_URL=/arven-logo.png
```

**Gerar SESSION_SECRET:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3.4 Auto-Update (Opcional)

Para atualizar automaticamente quando houver mudanças no Git:

1. Marque: **☑ Enable GitOps updates**
2. **Fetch interval:** `5` minutos

### 3.5 Deploy!

1. Revise todas as configurações
2. Clique em **Deploy the stack**
3. Aguarde o build (5-10 minutos na primeira vez)

---

## ✅ 4. Verificar o Deploy

### 4.1 Monitorar Logs

No Portainer:
- **Stacks** → `marketing-dashboard-arven` → Ver container → **Logs**

Ou no servidor:
```bash
docker logs marketing-dashboard-arven -f
```

### 4.2 Testar Aplicação

```bash
# Health check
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

### 4.3 Acessar

- **Servidor:** `http://localhost:5000`
- **Externo:** `http://SEU_IP:5000`

---

## 🔄 5. Atualizar a Aplicação

### Método Automático (com GitOps ativado)

```bash
# Faça suas alterações
git add .
git commit -m "Atualização"
git push origin main

# Aguarde 5 minutos - Portainer atualiza sozinho!
```

### Método Manual

```bash
# 1. Push para Git
git push origin main

# 2. No Portainer:
# Stacks → marketing-dashboard-arven → Pull and redeploy
```

### Webhook (CI/CD Avançado)

1. **Portainer:** Stacks → `marketing-dashboard-arven` → Webhooks → Create webhook
2. Copie a URL gerada
3. **GitHub:** Settings → Webhooks → Add webhook
   - Payload URL: Cole a URL do Portainer
   - Content type: `application/json`
   - Events: Just the push event

Agora cada `git push` faz deploy automático! 🚀

---

## 🌐 6. Domínio e SSL (Opcional)

### 6.1 Instalar Nginx

```bash
sudo apt update
sudo apt install nginx certbot python3-certbot-nginx -y
```

### 6.2 Configurar Nginx

Crie `/etc/nginx/sites-available/dashboard`:

```nginx
server {
    listen 80;
    server_name seu-dominio.com www.seu-dominio.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Ativar
sudo ln -s /etc/nginx/sites-available/dashboard /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 6.3 SSL com Certbot

```bash
sudo certbot --nginx -d seu-dominio.com -d www.seu-dominio.com
```

Acesse: `https://seu-dominio.com` ✅

---

## 🐛 Troubleshooting

### Container não inicia

```bash
# Ver logs completos
docker logs marketing-dashboard-arven --tail 200

# Verificar status
docker ps -a
```

### Erro de autenticação Git

- Verifique se o token tem permissão `repo`
- Use: `https://TOKEN@github.com/user/repo.git`
- Para público, não use token

### Erro de conexão com banco

```bash
# Testar conexão
docker exec -it marketing-dashboard-arven node -e "require('@neondatabase/serverless').neon(process.env.DATABASE_URL)('SELECT 1').then(() => console.log('✅ DB OK')).catch(e => console.log('❌ Error:', e.message))"
```

### Build falha

```bash
# Ver logs do build
docker logs marketing-dashboard-arven -f

# Testar build localmente
git clone seu-repo
cd seu-repo
docker build -t teste .
```

---

## 📋 Checklist Final

Antes de fazer deploy:
- [ ] Código commitado no Git
- [ ] `Dockerfile` no repositório
- [ ] `docker-compose.portainer.yml` no repositório
- [ ] Portainer instalado
- [ ] Credenciais Supabase prontas
- [ ] SESSION_SECRET gerado

Durante deploy:
- [ ] Repository URL correto
- [ ] Branch correto (main/master)
- [ ] Compose path: `docker-compose.portainer.yml`
- [ ] Variáveis de ambiente configuradas
- [ ] Deploy iniciado

Após deploy:
- [ ] Container running (`docker ps`)
- [ ] Health check OK
- [ ] Aplicação acessível

---

## 🎉 Pronto!

Seu Dashboard ARVEN está no ar com deploy automático do Git!

**Para atualizar:** Apenas faça `git push` 🚀
