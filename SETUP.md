# Guia de Configuração Rápida - Dashboard White Label

Este guia mostra como configurar e rodar o dashboard rapidamente, seja localmente ou em produção.

## 📋 Índice

1. [Configuração Local (Desenvolvimento)](#1-configuração-local-desenvolvimento)
2. [Configuração do Supabase](#2-configuração-do-supabase)
3. [Customização White Label](#3-customização-white-label)
4. [Deploy em Produção](#4-deploy-em-produção)

---

## 1. Configuração Local (Desenvolvimento)

### Passo 1: Clone o Repositório

```bash
git clone https://github.com/seu-usuario/seu-repositorio.git
cd seu-repositorio
```

### Passo 2: Instale as Dependências

```bash
npm install
```

### Passo 3: Configure as Variáveis de Ambiente

Copie o arquivo de exemplo:
```bash
cp .env.example .env
```

Edite o arquivo `.env` e preencha com suas credenciais:

```env
# Supabase Configuration
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
DATABASE_URL=postgresql://postgres:sua-senha@db.seu-projeto.supabase.co:5432/postgres

# Session Secret (gere uma string aleatória)
SESSION_SECRET=cole-aqui-uma-string-aleatoria-de-32-caracteres

# White Label Branding
VITE_APP_NAME=Dashboard Marketing
VITE_APP_DESCRIPTION=Plataforma de Inteligência de Marketing
VITE_COMPANY_NAME=Sua Empresa
VITE_LOGO_URL=/logo.png
```

**Dica:** Para gerar um SESSION_SECRET:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Passo 4: Inicie o Servidor de Desenvolvimento

```bash
npm run dev
```

O dashboard estará disponível em: **http://localhost:5000**

---

## 2. Configuração do Supabase

### Passo 1: Criar Projeto no Supabase

1. Acesse [supabase.com](https://supabase.com)
2. Clique em "New Project"
3. Preencha os dados:
   - Nome do projeto
   - Senha do banco de dados (guarde!)
   - Região (escolha a mais próxima)

### Passo 2: Obter as Credenciais

1. No painel do Supabase, vá em **Settings** → **API**
2. Copie:
   - **URL** → `VITE_SUPABASE_URL`
   - **anon public** → `VITE_SUPABASE_ANON_KEY`
   - **service_role** (secret) → `SUPABASE_SERVICE_ROLE_KEY`

3. Para o `DATABASE_URL`:
   - Vá em **Settings** → **Database**
   - Copie a **Connection string** (formato URI)
   - Substitua `[YOUR-PASSWORD]` pela senha que você criou

### Passo 3: Criar as Tabelas do Banco de Dados

Ao rodar `npm run dev` pela primeira vez, o console exibirá um SQL completo. 

1. Copie todo o SQL do console
2. No Supabase, vá em **SQL Editor**
3. Clique em **New Query**
4. Cole o SQL completo
5. Clique em **Run**

**Ou execute manualmente:** Veja o SQL completo no arquivo `server/index.ts` nos logs iniciais.

### Passo 4: Criar Primeiro Usuário (Admin)

1. No Supabase, vá em **Authentication** → **Users**
2. Clique em **Add user** → **Create new user**
3. Preencha:
   - Email: seu@email.com
   - Password: sua senha
   - Auto Confirm User: ✅ **SIM**
4. O primeiro usuário automaticamente será **admin**

---

## 3. Customização White Label

### Personalizar Textos

Edite o arquivo `.env`:

```env
VITE_APP_NAME=Dashboard ClienteX
VITE_APP_DESCRIPTION=Análise de Vendas e Marketing Digital
VITE_COMPANY_NAME=ClienteX Marketing
```

### Adicionar Logo Personalizado

**Opção 1: Logo Local**

1. Coloque a imagem na pasta `client/public/`
   ```
   client/public/logo-cliente.png
   ```

2. Configure no `.env`:
   ```env
   VITE_LOGO_URL=/logo-cliente.png
   ```

**Opção 2: Logo Externo**

```env
VITE_LOGO_URL=https://seusite.com/logo.png
```

### Customizar Cores

Edite o arquivo `client/src/index.css`:

```css
:root {
  /* Cor primária */
  --primary: 262 83% 58%;  /* Violeta padrão */
  
  /* Cores dos gráficos */
  --chart-1: 220 70% 50%;  /* Azul */
  --chart-2: 340 75% 55%;  /* Rosa */
  --chart-3: 162 76% 47%;  /* Verde */
  --chart-4: 38 92% 50%;   /* Laranja */
  --chart-5: 280 70% 50%;  /* Roxo */
}
```

**Formato das cores:** `H S% L%` (Hue, Saturation, Lightness)

---

## 4. Deploy em Produção

### Opção A: Deploy Simples (Sem Docker)

**Replit Deploy:**
- Já está configurado para deploy automático no Replit
- Basta fazer push para o repositório

**Vercel/Netlify:**
```bash
npm run build
# Suba a pasta dist/
```

### Opção B: Deploy com Docker na VPS

👉 **Veja o guia completo:** [DEPLOYMENT.md](./DEPLOYMENT.md)

Resumo rápido:

1. **Criar Dockerfile** (já incluído no guia)
2. **Instalar Docker na VPS**
3. **Usar Portainer.io para gerenciar**
4. **Configurar SSL com Let's Encrypt**

---

## 🔐 Segurança

### Variáveis Sensíveis

⚠️ **NUNCA** commit o arquivo `.env` no Git!

O arquivo `.gitignore` já está configurado para ignorar:
```
.env
.env.local
.env.production
```

### Gerar Secrets Fortes

```bash
# SESSION_SECRET
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Outro exemplo
openssl rand -hex 32
```

---

## 📊 Testando o Sistema

### 1. Verificar Health Check

```bash
curl http://localhost:5000/api/health
```

Resposta esperada:
```json
{
  "status": "ok",
  "timestamp": "2025-11-05T14:30:00.000Z",
  "uptime": 123.45
}
```

### 2. Testar Webhook (Conversão)

```bash
curl -X POST http://localhost:5000/api/webhook/checkout \
  -H "Content-Type: application/json" \
  -d '{
    "event_id": "evt_001",
    "order_id": "ORD-001",
    "event_time": "2025-11-05T14:30:00Z",
    "status": "paid",
    "revenue_gross": 289.90,
    "items": [{
      "sku": "PROD-001",
      "product_name": "Produto Teste",
      "qty": 1,
      "unit_price": 289.90
    }]
  }'
```

### 3. Verificar Logs

```bash
# Durante desenvolvimento
# Os logs aparecem automaticamente no console
```

---

## 🆘 Problemas Comuns

### Erro: "Cannot connect to database"

**Solução:**
1. Verifique se o `DATABASE_URL` está correto
2. Teste a conexão:
   ```bash
   psql "postgresql://postgres:senha@db.projeto.supabase.co:5432/postgres"
   ```
3. Verifique se as tabelas foram criadas

### Erro: "Invalid Supabase credentials"

**Solução:**
1. Verifique `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`
2. Recopie as chaves do painel do Supabase
3. Reinicie o servidor

### Página em branco / Logo não aparece

**Solução:**
1. Verifique se o logo existe em `client/public/`
2. Limpe o cache do navegador
3. Verifique se o `VITE_LOGO_URL` está correto

### Dashboard mostra zeros em tudo

**Normal!** O sistema começa vazio. Para popular dados:
1. Envie eventos via webhook (veja teste acima)
2. Ou importe custos via CSV na página **Custos**

---

## 📚 Próximos Passos

1. ✅ **Configurar n8n** para enviar eventos de conversão
2. ✅ **Configurar Meta Ads API** na página Custos
3. ✅ **Criar alertas** personalizados
4. ✅ **Adicionar usuários** e configurar permissões
5. ✅ **Fazer backup** do banco regularmente

---

## 📞 Documentação Adicional

- **White Label:** [WHITE_LABEL.md](./WHITE_LABEL.md)
- **Deploy Completo:** [DEPLOYMENT.md](./DEPLOYMENT.md)
- **Supabase Docs:** https://supabase.com/docs
- **Docker Docs:** https://docs.docker.com

---

**Última atualização:** Novembro 2025
