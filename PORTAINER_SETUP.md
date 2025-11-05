# 🐳 Guia de Deploy no Portainer.io

## 📋 Passo a Passo Completo

### 1️⃣ Preparar a Imagem Docker

Primeiro, você precisa fazer o build e push da imagem Docker para um registry (Docker Hub ou GitHub Container Registry).

#### Opção A: Docker Hub

```bash
# 1. Fazer login
docker login

# 2. Build da imagem
docker build -t seu-usuario/marketing-dashboard:latest .

# 3. Push para o Docker Hub
docker push seu-usuario/marketing-dashboard:latest
```

#### Opção B: GitHub Container Registry (Recomendado)

```bash
# 1. Criar Personal Access Token no GitHub
# GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
# Permissões: write:packages, read:packages

# 2. Login
echo "SEU_TOKEN_AQUI" | docker login ghcr.io -u SEU_USUARIO --password-stdin

# 3. Build da imagem
docker build -t ghcr.io/seu-usuario/marketing-dashboard:latest .

# 4. Push
docker push ghcr.io/seu-usuario/marketing-dashboard:latest
```

---

### 2️⃣ Configurar Portainer

#### 2.1 Instalar Portainer (se ainda não tiver)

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

Acesse: `http://seu-servidor:9000`

#### 2.2 Criar Stack no Portainer

1. **Acesse o Portainer** (`http://seu-servidor:9000`)

2. **Navegue para Stacks**
   - Menu lateral → **Stacks** → **+ Add stack**

3. **Configure a Stack**
   - **Name**: `marketing-dashboard-arven`
   - **Build method**: Selecione **Web editor**

4. **Cole o conteúdo do `portainer-stack.yml`**

5. **Configure as Variáveis de Ambiente**
   
   Clique em **Advanced mode** e adicione:

   ```env
   VITE_SUPABASE_URL=https://seu-projeto.supabase.co
   VITE_SUPABASE_ANON_KEY=sua-chave-anon-aqui
   SUPABASE_SERVICE_ROLE_KEY=sua-service-role-key-aqui
   DATABASE_URL=postgresql://postgres:senha@db.seu-projeto.supabase.co:5432/postgres
   SESSION_SECRET=cole-aqui-string-aleatoria-64-caracteres
   ```

   **Gerar SESSION_SECRET:**
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

6. **Atualizar a Imagem no YAML**
   
   No Web editor, substitua:
   ```yaml
   image: ghcr.io/seu-usuario/marketing-dashboard:latest
   ```
   
   Pelo seu registry real:
   ```yaml
   image: seu-usuario/marketing-dashboard:latest  # Docker Hub
   # OU
   image: ghcr.io/seu-usuario/marketing-dashboard:latest  # GitHub
   ```

7. **Deploy**
   - Clique em **Deploy the stack**
   - Aguarde o container iniciar

---

### 3️⃣ Verificar o Deploy

#### 3.1 Checar Logs

No Portainer:
- **Stacks** → `marketing-dashboard-arven` → **Logs**

Ou via CLI:
```bash
docker logs marketing-dashboard-arven -f
```

#### 3.2 Testar Health Check

```bash
curl http://localhost:5000/api/health
```

Resposta esperada:
```json
{
  "status": "ok",
  "timestamp": "2024-11-05T...",
  "uptime": 123.456
}
```

#### 3.3 Acessar a Aplicação

- **Local**: `http://localhost:5000`
- **VPS**: `http://seu-ip:5000`

---

### 4️⃣ Configurar SSL com Nginx (Opcional, mas Recomendado)

#### 4.1 Instalar Nginx e Certbot

```bash
sudo apt update
sudo apt install nginx certbot python3-certbot-nginx -y
```

#### 4.2 Configurar Nginx

Crie `/etc/nginx/sites-available/dashboard`:

```nginx
server {
    listen 80;
    server_name seu-dominio.com;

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
# Ativar site
sudo ln -s /etc/nginx/sites-available/dashboard /etc/nginx/sites-enabled/

# Testar configuração
sudo nginx -t

# Recarregar Nginx
sudo systemctl reload nginx
```

#### 4.3 Configurar SSL (HTTPS)

```bash
sudo certbot --nginx -d seu-dominio.com
```

Acesse: `https://seu-dominio.com` ✅

---

## 🔄 Atualizar a Aplicação

### Método 1: Via Portainer UI

1. Vá em **Stacks** → `marketing-dashboard-arven`
2. Clique em **Editor**
3. Clique em **Pull and redeploy**
4. Confirme

### Método 2: Via Webhook (Automático)

1. No Portainer, vá em **Stacks** → `marketing-dashboard-arven`
2. Clique em **Webhooks**
3. Copie a URL gerada
4. Configure no GitHub Actions ou GitLab CI para chamar após build

Exemplo GitHub Actions:
```yaml
- name: Trigger Portainer Deploy
  run: |
    curl -X POST https://portainer.seuservidor.com/api/webhooks/WEBHOOK_ID
```

---

## 📊 Monitoramento

### Health Check Automático

O Portainer mostra o status de saúde:
- 🟢 **Healthy**: Tudo OK
- 🟡 **Starting**: Iniciando
- 🔴 **Unhealthy**: Problemas

### Logs em Tempo Real

```bash
docker logs marketing-dashboard-arven -f --tail 100
```

### Métricas de Recursos

No Portainer:
- **Containers** → `marketing-dashboard-arven` → **Stats**

---

## 🐛 Troubleshooting

### Container não inicia
```bash
# Ver logs detalhados
docker logs marketing-dashboard-arven --tail 200

# Verificar variáveis de ambiente
docker inspect marketing-dashboard-arven | grep -A 20 Env
```

### Erro de conexão com banco
- Verifique se `DATABASE_URL` está correto
- Teste conexão manualmente:
  ```bash
  docker exec -it marketing-dashboard-arven node -e "require('@neondatabase/serverless').neon(process.env.DATABASE_URL)('SELECT 1').then(console.log)"
  ```

### Porta já em uso
```bash
# Ver o que está usando a porta 5000
sudo lsof -i :5000

# Mudar porta no stack YAML:
ports:
  - "8080:5000"  # Mapeia porta 8080 externa para 5000 interna
```

---

## 🎯 Resumo Rápido

```bash
# 1. Build e push da imagem
docker build -t seu-usuario/marketing-dashboard:latest .
docker push seu-usuario/marketing-dashboard:latest

# 2. No Portainer:
#    - Stacks → Add stack
#    - Cole portainer-stack.yml
#    - Adicione variáveis de ambiente
#    - Deploy

# 3. Verificar
curl http://localhost:5000/api/health

# 4. Acessar
# http://seu-ip:5000
```

✅ **Pronto! Seu dashboard está rodando no Portainer.io**
