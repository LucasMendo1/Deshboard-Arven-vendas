# Guia Completo de Deploy - Dashboard White Label

Este guia explica como configurar, executar e fazer deploy do dashboard em uma VPS usando Docker e Portainer.io.

## 📋 Pré-requisitos

### Requisitos do Sistema
- **VPS/Servidor**: Mínimo 2GB RAM, 2 vCPUs
- **Sistema Operacional**: Ubuntu 20.04+ ou Debian 11+
- **Docker**: Versão 20.10+
- **Docker Compose**: Versão 2.0+
- **Portainer** (opcional): Para gerenciamento visual

### Serviços Externos Necessários
- **Supabase** (ou PostgreSQL próprio)
  - Banco de dados PostgreSQL
  - Supabase Auth configurado
- **Domínio** (opcional, mas recomendado)

---

## 🚀 Parte 1: Configuração Local (Desenvolvimento)

### 1.1 Clone o Repositório
```bash
git clone https://github.com/seu-usuario/seu-repositorio.git
cd seu-repositorio
```

### 1.2 Configure as Variáveis de Ambiente

Copie o arquivo de exemplo:
```bash
cp .env.example .env
```

Edite o arquivo `.env` com seus dados:
```env
# Supabase Configuration
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anon-aqui
SUPABASE_SERVICE_ROLE_KEY=sua-service-role-key-aqui
DATABASE_URL=postgresql://postgres:senha@db.seu-projeto.supabase.co:5432/postgres

# Session Secret (gere um aleatório)
SESSION_SECRET=gere-uma-string-aleatoria-aqui

# White Label Branding
VITE_APP_NAME=Dashboard ClienteX
VITE_APP_DESCRIPTION=Plataforma de Inteligência de Marketing
VITE_COMPANY_NAME=ClienteX Ltda
VITE_LOGO_URL=/logo.png
```

**Como gerar SESSION_SECRET:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 1.3 Instale as Dependências
```bash
npm install
```

### 1.4 Configure o Banco de Dados Supabase

1. Acesse seu projeto no [Supabase Dashboard](https://supabase.com/dashboard)
2. Vá em **SQL Editor**
3. Execute o SQL que aparece no console ao rodar `npm run dev` (veja logs do servidor)
4. Ou copie o SQL do arquivo de inicialização do servidor em `server/index.ts`

### 1.5 Teste Localmente
```bash
npm run dev
```

Acesse: `http://localhost:5000`

---

## 🐳 Parte 2: Preparar para Docker

### 2.1 Criar Dockerfile

Crie o arquivo `Dockerfile` na raiz do projeto:

```dockerfile
# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Production stage
FROM node:20-alpine

WORKDIR /app

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

# Copy built app and node_modules from builder
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# Change ownership
RUN chown -R nodejs:nodejs /app

# Switch to non-root user
USER nodejs

# Expose port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s \
  CMD node -e "require('http').get('http://localhost:5000/api/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]

# Start the application
CMD ["node", "dist/index.js"]
```

### 2.2 Criar .dockerignore

Crie o arquivo `.dockerignore`:

```
node_modules
npm-debug.log
.env
.env.local
.git
.gitignore
*.md
dist
coverage
.vscode
.idea
```

### 2.3 Criar docker-compose.yml

Crie o arquivo `docker-compose.yml`:

```yaml
version: '3.8'

services:
  dashboard:
    build: .
    container_name: marketing-dashboard
    restart: unless-stopped
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - VITE_SUPABASE_URL=${VITE_SUPABASE_URL}
      - VITE_SUPABASE_ANON_KEY=${VITE_SUPABASE_ANON_KEY}
      - SUPABASE_SERVICE_ROLE_KEY=${SUPABASE_SERVICE_ROLE_KEY}
      - DATABASE_URL=${DATABASE_URL}
      - SESSION_SECRET=${SESSION_SECRET}
      - VITE_APP_NAME=${VITE_APP_NAME}
      - VITE_APP_DESCRIPTION=${VITE_APP_DESCRIPTION}
      - VITE_COMPANY_NAME=${VITE_COMPANY_NAME}
      - VITE_LOGO_URL=${VITE_LOGO_URL}
    networks:
      - dashboard-network
    volumes:
      - ./logs:/app/logs
    healthcheck:
      test: ["CMD", "node", "-e", "require('http').get('http://localhost:5000/api/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"]
      interval: 30s
      timeout: 3s
      retries: 3
      start_period: 40s

networks:
  dashboard-network:
    driver: bridge

volumes:
  logs:
```

### 2.4 Adicionar Health Check no Servidor

Adicione este endpoint no arquivo `server/routes.ts`:

```typescript
// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});
```

### 2.5 Testar Docker Localmente

```bash
# Build da imagem
docker-compose build

# Rodar o container
docker-compose up -d

# Ver logs
docker-compose logs -f

# Parar
docker-compose down
```

---

## 🖥️ Parte 3: Configurar VPS

### 3.1 Conectar na VPS via SSH

```bash
ssh root@seu-ip-vps
```

### 3.2 Instalar Docker

```bash
# Atualizar pacotes
apt update && apt upgrade -y

# Instalar dependências
apt install -y apt-transport-https ca-certificates curl software-properties-common

# Adicionar chave GPG do Docker
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg

# Adicionar repositório Docker
echo "deb [arch=amd64 signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null

# Instalar Docker
apt update
apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Verificar instalação
docker --version
docker compose version
```

### 3.3 Instalar Portainer.io

```bash
# Criar volume para dados do Portainer
docker volume create portainer_data

# Instalar Portainer
docker run -d \
  -p 9000:9000 \
  -p 9443:9443 \
  --name portainer \
  --restart=always \
  -v /var/run/docker.sock:/var/run/docker.sock \
  -v portainer_data:/data \
  portainer/portainer-ce:latest

# Verificar se está rodando
docker ps
```

**Acesse o Portainer:**
- HTTP: `http://seu-ip-vps:9000`
- HTTPS: `https://seu-ip-vps:9443`

**Configure a senha de admin** na primeira vez.

### 3.4 Configurar Firewall

```bash
# Instalar UFW (se não tiver)
apt install -y ufw

# Permitir SSH (IMPORTANTE!)
ufw allow 22/tcp

# Permitir HTTP e HTTPS
ufw allow 80/tcp
ufw allow 443/tcp

# Permitir porta do dashboard
ufw allow 5000/tcp

# Permitir Portainer
ufw allow 9000/tcp
ufw allow 9443/tcp

# Ativar firewall
ufw enable

# Verificar status
ufw status
```

---

## 📦 Parte 4: Deploy via Portainer.io

### 4.1 Fazer Upload do Projeto

**Opção A: Via Git (Recomendado)**

1. No Portainer, vá em **Stacks** → **Add Stack**
2. Nome: `marketing-dashboard`
3. Build method: **Repository**
4. Repository URL: `https://github.com/seu-usuario/seu-repositorio`
5. Repository reference: `main` (ou sua branch)
6. Compose path: `docker-compose.yml`

**Opção B: Via Upload Manual**

1. Comprima seu projeto (excluindo node_modules):
   ```bash
   tar -czf dashboard.tar.gz --exclude=node_modules --exclude=.git .
   ```
2. No Portainer, vá em **Stacks** → **Add Stack**
3. Build method: **Upload**
4. Faça upload do arquivo `dashboard.tar.gz`

### 4.2 Configurar Variáveis de Ambiente no Portainer

Na seção **Environment variables**, adicione:

```
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anon
SUPABASE_SERVICE_ROLE_KEY=sua-service-role-key
DATABASE_URL=postgresql://postgres:senha@db.seu-projeto.supabase.co:5432/postgres
SESSION_SECRET=sua-session-secret-gerada
VITE_APP_NAME=Dashboard Cliente
VITE_APP_DESCRIPTION=Plataforma de Marketing
VITE_COMPANY_NAME=Empresa Cliente
VITE_LOGO_URL=/logo.png
```

### 4.3 Deploy da Stack

1. Clique em **Deploy the stack**
2. Aguarde o build e deploy
3. Verifique os logs em **Containers** → `marketing-dashboard` → **Logs**

### 4.4 Verificar se Está Rodando

```bash
# Via SSH
docker ps

# Ver logs
docker logs marketing-dashboard -f
```

Acesse: `http://seu-ip-vps:5000`

---

## 🌐 Parte 5: Configurar Domínio e SSL (Nginx + Let's Encrypt)

### 5.1 Instalar Nginx

```bash
apt install -y nginx
```

### 5.2 Configurar Nginx como Reverse Proxy

Crie o arquivo `/etc/nginx/sites-available/dashboard`:

```nginx
server {
    listen 80;
    server_name dashboard.seudominio.com;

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

Ative o site:
```bash
ln -s /etc/nginx/sites-available/dashboard /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

### 5.3 Instalar Certbot (SSL Grátis)

```bash
# Instalar Certbot
apt install -y certbot python3-certbot-nginx

# Gerar certificado SSL
certbot --nginx -d dashboard.seudominio.com

# Renovação automática (já configurado)
certbot renew --dry-run
```

**Acesse:** `https://dashboard.seudominio.com`

---

## 🔄 Parte 6: Atualizações e Manutenção

### 6.1 Atualizar a Aplicação via Portainer

1. Vá em **Stacks** → `marketing-dashboard`
2. Clique em **Editor**
3. Clique em **Pull and redeploy**
4. Ou faça git pull se conectado ao repositório

### 6.2 Atualizar via SSH

```bash
# Navegar até o diretório
cd /caminho/do/projeto

# Pull das mudanças
git pull origin main

# Rebuild e restart
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

### 6.3 Backup do Banco de Dados

```bash
# Backup manual
pg_dump $DATABASE_URL > backup-$(date +%Y%m%d).sql

# Backup automático (cron)
crontab -e

# Adicionar linha (backup diário às 3h)
0 3 * * * pg_dump $DATABASE_URL > /backups/db-$(date +\%Y\%m\%d).sql
```

### 6.4 Ver Logs

```bash
# Logs do container
docker logs marketing-dashboard -f

# Logs do Nginx
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

---

## 🛡️ Parte 7: Segurança

### 7.1 Configurar SSL/HTTPS Obrigatório

No Nginx, adicione redirect:
```nginx
server {
    listen 80;
    server_name dashboard.seudominio.com;
    return 301 https://$server_name$request_uri;
}
```

### 7.2 Proteger Portainer com Senha Forte

1. Acesse Portainer
2. **Settings** → **Authentication**
3. Configure senha forte de admin
4. Habilite 2FA se disponível

### 7.3 Restringir Acesso ao Portainer por IP (Opcional)

```bash
# No firewall, permitir apenas seu IP
ufw delete allow 9000/tcp
ufw allow from SEU_IP to any port 9000
```

---

## 📊 Parte 8: Monitoramento

### 8.1 Health Checks

O Docker já monitora via health check configurado. Veja status:
```bash
docker ps
# Coluna STATUS mostrará "healthy" ou "unhealthy"
```

### 8.2 Monitoramento de Recursos no Portainer

1. Acesse **Containers** → `marketing-dashboard`
2. Veja gráficos de CPU, Memória, Rede
3. Configure alertas em **Notifications**

---

## 🎯 Checklist Final

- [ ] VPS configurada com Docker e Portainer
- [ ] Variáveis de ambiente configuradas
- [ ] Banco de dados Supabase criado e tabelas configuradas
- [ ] Container rodando sem erros
- [ ] Health check passando
- [ ] Domínio apontando para VPS
- [ ] SSL/HTTPS configurado
- [ ] Firewall configurado
- [ ] Backup automático configurado
- [ ] Dashboard acessível via HTTPS

---

## 🆘 Troubleshooting

### Container não inicia
```bash
# Ver logs detalhados
docker logs marketing-dashboard

# Verificar variáveis de ambiente
docker exec marketing-dashboard env
```

### Erro de conexão com banco
- Verifique `DATABASE_URL` no `.env`
- Teste conexão: `psql $DATABASE_URL`
- Verifique firewall do Supabase

### Porta 5000 já em uso
```bash
# Ver o que está usando a porta
lsof -i :5000
# ou
netstat -tulpn | grep 5000

# Matar processo
kill -9 PID
```

### SSL não funciona
```bash
# Renovar certificado
certbot renew --force-renewal

# Verificar configuração Nginx
nginx -t
```

---

## 📞 Suporte

Para problemas ou dúvidas:
- Documentação Docker: https://docs.docker.com
- Documentação Portainer: https://docs.portainer.io
- Supabase: https://supabase.com/docs

---

**Última atualização:** Novembro 2025
