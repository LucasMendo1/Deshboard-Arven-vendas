# Configuração White Label

Este dashboard é totalmente configurável para ser usado com múltiplos clientes. Você pode personalizar nome, logo e cores através de variáveis de ambiente.

## Configuração Rápida

1. **Copie o arquivo de exemplo**:
   ```bash
   cp .env.example .env
   ```

2. **Configure as variáveis de ambiente** no arquivo `.env`:

```env
# Branding White Label
VITE_APP_NAME=Seu Dashboard
VITE_APP_DESCRIPTION=Plataforma de Inteligência de Marketing
VITE_COMPANY_NAME=Sua Empresa
VITE_LOGO_URL=/logo.png
```

## Variáveis de Configuração

### `VITE_APP_NAME`
Nome do aplicativo que aparece no título do dashboard.
- **Padrão**: "Marketing Intelligence"
- **Exemplo**: "Dashboard ClienteX"

### `VITE_APP_DESCRIPTION`
Descrição que aparece abaixo do título principal.
- **Padrão**: "Plataforma de Inteligência de Marketing"
- **Exemplo**: "Acompanhe suas vendas em tempo real"

### `VITE_COMPANY_NAME`
Nome da empresa que aparece no header e login.
- **Padrão**: "Dashboard"
- **Exemplo**: "Empresa XYZ"

### `VITE_LOGO_URL`
URL do logo a ser exibido (sidebar e login).
- **Padrão**: null (usa logo padrão)
- **Exemplo**: "/assets/cliente-logo.png" ou "https://exemplo.com/logo.png"

## Como Adicionar Logo Customizado

### Opção 1: Logo Local
1. Adicione a imagem do logo na pasta `client/public/`
2. Configure a variável no `.env`:
   ```env
   VITE_LOGO_URL=/meu-logo.png
   ```

**Importante**: Arquivos na pasta `client/public/` são servidos na raiz do site. Se você adicionar `client/public/logo.png`, use `VITE_LOGO_URL=/logo.png`.

### Opção 2: Logo Externo (URL Completa)
Use uma URL completa hospedada externamente:
```env
VITE_LOGO_URL=https://exemplo.com/logo.png
```

### Logo Padrão
Se não configurar `VITE_LOGO_URL`, o sistema usa um logo genérico neutro (`/default-logo.svg`).

## Exemplo Completo

```env
# Cliente: Loja ABC
VITE_APP_NAME=Dashboard Loja ABC
VITE_APP_DESCRIPTION=Análise de Vendas e Marketing
VITE_COMPANY_NAME=Loja ABC
VITE_LOGO_URL=https://lojabc.com/logo.png
```

## Customização de Cores

As cores do dashboard são definidas no arquivo `client/src/index.css` usando o sistema de tokens do shadcn/ui e Tailwind CSS. Para personalizar as cores do tema:

1. Edite o arquivo `client/src/index.css`
2. Modifique as variáveis CSS na seção `:root` (modo claro) e `.dark` (modo escuro)
3. As cores principais a modificar incluem:
   - `--primary` - Cor primária (botões, links)
   - `--accent` - Cor de destaque
   - `--chart-1` até `--chart-5` - Cores dos gráficos

**Nota**: A customização de cores via variáveis de ambiente será implementada em versões futuras.

## Deploy para Múltiplos Clientes

Para usar este dashboard com diferentes clientes:

1. **Fork do repositório** para cada cliente
2. **Configure as variáveis de ambiente** específicas do cliente
3. **Deploy** em ambientes separados

Ou use um sistema de multi-tenancy com configuração por domínio/tenant.

## Suporte

Todas as referências hardcoded à marca ARVEN foram removidas. O sistema agora é totalmente white label e configurável.
