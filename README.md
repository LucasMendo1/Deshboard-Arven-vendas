# 📊 Marketing Intelligence Dashboard - White Label

Plataforma completa de inteligência de marketing para análise de campanhas, funil de conversão, custos de anúncios e performance de criativos. **Totalmente configurável para múltiplos clientes.**

![Dashboard Preview](https://img.shields.io/badge/status-production-green)
![License](https://img.shields.io/badge/license-MIT-blue)
![Node](https://img.shields.io/badge/node-20+-green)
![Docker](https://img.shields.io/badge/docker-ready-blue)

## ✨ Principais Funcionalidades

### 📈 Analytics Completo
- **Dashboard Principal** - Métricas em tempo real (ROAS, CAC, Ticket Médio, Conversões)
- **Funil Visual** - Visualização do funil completo de conversão
- **Análise Comparativa** - Compare períodos e campanhas lado a lado
- **Análise de Criativos** - Performance detalhada por criativo (CAC, CTR, CPM)

### 💰 Gestão de Custos
- **Importação CSV** - Upload manual de custos de anúncios
- **Meta Ads API** - Sincronização automática do Facebook/Instagram Ads
- **Multi-plataforma** - Suporte para Facebook, Google, TikTok, etc.

### 🔔 Sistema de Alertas
- **Alertas Inteligentes** - Configure limites para CAC, ROAS, conversões
- **Notificações** - Receba alertas quando métricas ultrapassarem limites
- **Histórico** - Rastreamento completo de alertas disparados

### 🔐 Gestão de Usuários
- **Autenticação** - Sistema completo com Supabase Auth
- **Roles e Permissões** - Admin, Manager, Viewer
- **Controle Granular** - Permissões por módulo (visualizar, editar, deletar)

### 🎨 White Label
- **100% Personalizável** - Nome, logo, descrição configuráveis
- **Multi-Cliente** - Use com quantos clientes quiser
- **Zero Código** - Configure tudo via variáveis de ambiente

## 🚀 Início Rápido

### Opção 1: Desenvolvimento Local (5 minutos)

```bash
# 1. Clone o repositório
git clone https://github.com/seu-usuario/seu-repo.git
cd seu-repo

# 2. Instale as dependências
npm install

# 3. Configure as variáveis de ambiente
cp .env.example .env
# Edite o .env com suas credenciais do Supabase

# 4. Inicie o servidor
npm run dev

# ✅ Acesse http://localhost:5000
```

### Opção 2: Deploy Automático com Portainer + Git (Produção)

```bash
# No Portainer:
# 1. Stacks → Add stack → Git Repository
# 2. URL: https://github.com/seu-usuario/seu-repo
# 3. Compose path: docker-compose.portainer.yml
# 4. Configure variáveis de ambiente
# 5. Deploy!

# ✅ Build automático do Git 🚀
```

👉 **Guia completo de deploy:** [DEPLOYMENT.md](./DEPLOYMENT.md)

## 📖 Documentação

- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Deploy automático via Git + Portainer
- **[WHITE_LABEL.md](./WHITE_LABEL.md)** - Guia de customização white label
- **[docker-compose.portainer.yml](./docker-compose.portainer.yml)** - Stack para Portainer

## 🎨 Configuração White Label

Configure seu cliente em **menos de 1 minuto**:

```env
# .env
VITE_APP_NAME=Dashboard ClienteX
VITE_APP_DESCRIPTION=Análise de Marketing Digital
VITE_COMPANY_NAME=ClienteX Ltda
VITE_LOGO_URL=/logo-cliente.png
```

Coloque o logo em `client/public/logo-cliente.png` e pronto! 🎉

## 🛠️ Stack Tecnológica

### Frontend
- **React 18** + **TypeScript**
- **Vite** - Build ultra-rápido
- **TailwindCSS** + **shadcn/ui** - Design system moderno
- **TanStack Query** - Gerenciamento de estado do servidor
- **Recharts** - Gráficos e visualizações

### Backend
- **Node.js 20** + **Express**
- **TypeScript** - Type safety completo
- **Supabase** - PostgreSQL + Auth
- **Zod** - Validação de schemas

### Infraestrutura
- **Docker** - Containerização
- **Portainer.io** - Gerenciamento visual
- **Nginx** - Reverse proxy
- **Let's Encrypt** - SSL gratuito

## 📊 Estrutura do Projeto

```
.
├── client/                 # Frontend React
│   ├── src/
│   │   ├── components/     # Componentes reutilizáveis
│   │   ├── pages/          # Páginas da aplicação
│   │   ├── config/         # Configurações (branding, etc)
│   │   └── lib/            # Utilidades
│   └── public/             # Assets estáticos
│
├── server/                 # Backend Express
│   ├── routes.ts           # Rotas da API
│   ├── middleware/         # Auth, validações
│   └── db-setup.ts         # Setup do banco
│
├── shared/                 # Código compartilhado
│   └── schema.ts           # Schemas Zod + tipos
│
├── Dockerfile              # Imagem Docker
├── docker-compose.yml      # Orquestração
└── .env.example            # Exemplo de variáveis
```

## 🔌 Integrações

### Webhook n8n (Conversões)
Endpoint público para receber eventos de conversão:

```bash
POST /api/webhook/checkout
Content-Type: application/json

{
  "event_id": "evt_001",
  "order_id": "ORD-001",
  "event_time": "2025-11-05T14:30:00Z",
  "status": "paid",
  "revenue_gross": 289.90,
  "items": [...]
}
```

### Meta Ads API
Sincronização automática de campanhas do Facebook/Instagram Ads.

## 🔒 Segurança

- ✅ **Autenticação JWT** via Supabase Auth
- ✅ **Row Level Security** no PostgreSQL
- ✅ **HTTPS obrigatório** em produção
- ✅ **Secrets gerenciados** via variáveis de ambiente
- ✅ **Health checks** automáticos
- ✅ **Rate limiting** (configurável)

## 🧪 Testando

### Health Check
```bash
curl http://localhost:5000/api/health
```

### Webhook de Conversão
```bash
curl -X POST http://localhost:5000/api/webhook/checkout \
  -H "Content-Type: application/json" \
  -d @webhook-test.json
```

## 📝 Licença

MIT License - Veja [LICENSE](./LICENSE) para detalhes.

## 🆘 Suporte

- **Documentação:** Veja os arquivos `.md` na raiz
- **Issues:** Abra uma issue no GitHub
- **Email:** seu-email@exemplo.com

## 🙏 Agradecimentos

Construído com:
- [Supabase](https://supabase.com)
- [shadcn/ui](https://ui.shadcn.com)
- [TailwindCSS](https://tailwindcss.com)
- [Recharts](https://recharts.org)

---

**Feito com ❤️ para análise de marketing eficiente**
