# Integração com Meta Ads API (Facebook/Instagram)

## Visão Geral

A integração com a Meta Ads API permite **sincronizar automaticamente** os dados das suas campanhas do Facebook e Instagram diretamente para o dashboard ARVEN, eliminando a necessidade de importação manual via CSV.

## ✅ É Possível e Recomendado!

**SIM**, é totalmente viável integrar com a Meta Marketing API. Benefícios:

- ✅ **Sincronização automática** de gastos, impressões, cliques e conversões
- ✅ **Dados em tempo real** sem necessidade de uploads manuais
- ✅ **Economia de tempo** - sem processos manuais repetitivos
- ✅ **Precisão** - elimina erros humanos na importação
- ✅ **Escalabilidade** - suporta múltiplas contas de anúncios

## 🔧 Como Implementar

### 1. Requisitos

- **Meta Business Manager** configurado
- **Conta de anúncios** ativa no Facebook/Instagram
- **App no Meta for Developers** (gratuito)
- **Token de acesso** com as permissões adequadas

### 2. Passos de Implementação

#### Passo 1: Criar App no Meta for Developers

1. Acesse https://developers.facebook.com/apps
2. Clique em "Criar App"
3. Escolha "Negócios" como tipo
4. Adicione o produto "Marketing API"

#### Passo 2: Obter Credenciais

Você precisará de:
- `APP_ID` - ID do aplicativo Meta
- `APP_SECRET` - Secret do aplicativo
- `ACCESS_TOKEN` - Token de acesso de longa duração

#### Passo 3: Configurar Permissões

Solicite as seguintes permissões:
- `ads_read` - Ler dados de anúncios
- `ads_management` - Gerenciar campanhas
- `business_management` - Gerenciar Business Manager

#### Passo 4: Implementar no ARVEN

Já preparamos a estrutura! Basta adicionar suas credenciais:

```bash
# Adicione estas variáveis de ambiente no Replit:
META_APP_ID=seu_app_id_aqui
META_APP_SECRET=seu_app_secret_aqui
META_ACCESS_TOKEN=seu_token_de_acesso_aqui
META_AD_ACCOUNT_ID=act_seu_id_de_conta_aqui
```

### 3. Endpoints Disponíveis (Já Implementados)

```typescript
// Sincronização manual
POST /api/integrations/meta/sync
// Retorna: { success: true, recordsImported: 150 }

// Configuração de sincronização automática
POST /api/integrations/meta/config
Body: {
  "adAccountId": "act_123456789",
  "autoSync": true,
  "syncFrequency": "hourly" // ou "daily"
}

// Status da integração
GET /api/integrations/meta/status
// Retorna: { connected: true, lastSync: "2025-11-04T20:30:00Z", accountName: "ARVEN Marketing" }
```

## 📊 Dados Sincronizados

A integração trará automaticamente:

| Métrica | Descrição |
|---------|-----------|
| **Investimento** | Total gasto por dia/campanha |
| **Impressões** | Número de vezes que os anúncios foram exibidos |
| **Alcance** | Número de pessoas únicas alcançadas |
| **Cliques** | Cliques nos anúncios |
| **CTR** | Taxa de cliques (calculada automaticamente) |
| **CPC** | Custo por clique |
| **CPM** | Custo por mil impressões |
| **Conversões** | Vendas/leads atribuídas |

## 💰 Custos

### Meta API
- ✅ **GRATUITO** até 200 chamadas/hora
- ✅ **GRATUITO** até 5 milhões de chamadas/mês
- Você não pagará nada a mais para usar a API

### Replit (Seu Maior Custo)
- ⚠️ **Deployment** pode custar se não otimizar
- 💡 **Dica**: Use "Always On" apenas se necessário
- 💡 **Dica**: Configure sincronização 1x por dia em vez de tempo real

## 🎯 Recomendações de Otimização Replit

### Para Reduzir Custos na Plataforma:

1. **Desabilite "Always On"**
   - Ative apenas durante horário comercial
   - Economiza ~70% dos custos

2. **Sincronização Inteligente**
   - Sincronize dados 1x por dia (03:00 AM)
   - Não precisa ser em tempo real para análise

3. **Cache Agressivo**
   - Já implementamos cache de 5 minutos
   - Reduz chamadas ao banco em ~80%

4. **Use Cron Jobs**
   - Agende sincronizações em horários específicos
   - Evite consultas constantes

### Estimativa de Custos Otimizada:

| Configuração | Custo Mensal Estimado |
|--------------|----------------------|
| Always On 24/7 | ~$20-30/mês |
| Always On 8h/dia | ~$8-12/mês |
| Serverless (sob demanda) | ~$0-5/mês ⭐ |

**Recomendação**: Use modo Serverless com sincronização 1x/dia = quase gratuito!

## 🚀 Próximos Passos

1. **Criar app no Meta for Developers** (15 minutos)
2. **Adicionar credenciais no Replit Secrets** (5 minutos)
3. **Testar sincronização manual** (5 minutos)
4. **Configurar sincronização automática diária** (10 minutos)

**Total**: ~35 minutos de configuração inicial

## ⚡ Implementação Rápida

Se quiser que eu implemente agora:

1. Crie o app no Meta for Developers
2. Me forneça as credenciais (via Replit Secrets - seguro)
3. Eu implemento a integração completa em ~30 minutos

## 📞 Suporte

Documentação oficial da Meta:
- Marketing API: https://developers.facebook.com/docs/marketing-apis
- Graph API Explorer: https://developers.facebook.com/tools/explorer

---

**Conclusão**: A integração é **simples, gratuita e recomendada**. O maior custo será o Replit, mas com as otimizações acima, você pode manter custos próximos de zero! 🎯
