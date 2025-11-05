# Marketing Intelligence Platform (White Label)

## Overview

This is a comprehensive white label digital marketing analytics platform designed for performance tracking and campaign analysis. It enables marketers to: track full-funnel metrics, monitor ad spend and ROAS, capture conversion events via n8n webhooks, cross-reference cost data with revenue, and configure custom alerts. The platform is fully configurable for multiple clients through environment variables.

### White Label Configuration
- **Customizable Branding**: Company name, app name, description, and logo via environment variables
- **Configuration File**: `client/src/config/branding.ts` reads from `VITE_APP_NAME`, `VITE_COMPANY_NAME`, `VITE_APP_DESCRIPTION`, `VITE_LOGO_URL`
- **Color Customization**: Manual theme customization via `client/src/index.css` (see `WHITE_LABEL.md`)
- **Documentation**: See `WHITE_LABEL.md` for complete configuration guide
- **No Hardcoded References**: All brand-specific text replaced with configurable variables

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes (November 5, 2025)

- **White Label Transformation**: Converted entire platform to white label solution
  - Created `client/src/config/branding.ts` for centralized brand configuration
  - Added `.env.example` with all white label environment variables
  - Replaced all hardcoded "ARVEN" references with configurable variables
  - Updated Login, Dashboard, DashboardLayout, and AppSidebar components
  - Created neutral default logo (`client/public/default-logo.svg`)
  - Added comprehensive `WHITE_LABEL.md` documentation
- **Complete Deployment Documentation**:
  - Created `DEPLOYMENT.md` - Guia completo de deploy com Docker e Portainer.io
  - Created `SETUP.md` - Guia de configuração rápida local e produção
  - Created `README.md` - Documentação principal do projeto
  - Added `Dockerfile`, `docker-compose.yml`, `.dockerignore` para containerização
  - Added health check endpoint (`/api/health`) para monitoramento
- **Custom Date Range Selection**: Implemented comprehensive custom date range picker across Dashboard and Comparação pages
- **CSV Template with Dynamic Dates**: Updated the CSV template in the Custos page to generate dates dynamically

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript (Vite).
- **UI Components**: shadcn/ui (Radix UI, Tailwind CSS), default dark mode with glassmorphism.
- **Routing**: Wouter for client-side routing with protected routes (Dashboard, Comparação, Custos, Alertas, Criativos, Webhook Logs).
- **State Management**: TanStack Query for server state management, data fetching, caching, and synchronization.
- **Design System**: Modern light theme with a clean white background, vibrant violet/purple primary color, and a palette of violet, blue, emerald, amber, rose for data visualization. Inter font for UI, JetBrains Mono for numerical data.

### Backend Architecture
- **Server Framework**: Express.js with TypeScript, RESTful API design.
- **Authentication & Authorization**: Supabase Auth (email/password, JWT, protected endpoints, row-level security).
- **API Design**: Resource-based REST endpoints for webhook events, funnel analytics, ad spend import, Meta API configuration/sync, and alert management.
- **Request Validation**: Zod schemas for type-safe data validation.

### Data Storage
- **Database**: PostgreSQL via Supabase.
- **Schema Design**: Star schema for analytics, including `fact_orders` (conversion events), `fact_ad_spend` (daily advertising costs), `dim_meta_config` (Meta API credentials), `fact_alert_configs` (alert rules), and `fact_alert_history` (triggered alerts).
- **ORM**: Drizzle ORM for type-safe database operations and migrations.

### Authentication & Authorization
- **Provider**: Supabase Auth for user management and session handling.
- **Security Model**: JWT tokens for API authorization, server-side validation, user-scoped queries, and Express middleware for route protection.
- **Role-Based Access Control**: Implemented with `admin`, `manager`, and `viewer` roles, defined in `dim_users` and `fact_user_permissions` tables. Granular permissions for modules (dashboard, comparacao, custos, alertas, criativos, webhook_logs, admin) with `can_view`, `can_edit`, `can_delete` flags.
- **Admin Dashboard**: New `/admin` page for user and permission management.
- **Security Features**: JWTs, server-side permission validation, RLS, service role key for admin ops, auto-initialization for new users.

### System Features
- **Meta Ads API Integration**: Automatic synchronization of ad campaign data (last 30 days) from Meta Marketing API, replacing manual CSV uploads for Meta campaigns.
- **Analytics Enhancements**: Temporal Trends Analysis with time-series data aggregation, Segmented Funnel Comparison for side-by-side analysis, and a comprehensive Alerts System with CRUD for threshold configurations.
- **UI/UX Redesign**: Transitioned to a light theme, redesigned the ModernFunnel component for visual clarity, simplified the Dashboard with enhanced KPI cards and AI-driven insights.
- **Webhook Logs Enhancements**: Advanced filtering, pagination, and detailed views for order event logs.
- **Visual Funnel Redesign**: ModernFunnel component displays a cone/funnel with stages (Investment to Sales) and side metrics (Frequency, CTR, CPM, CAC, etc.).
- **Color System Refactor**: All hardcoded Tailwind color utilities replaced with semantic shadcn tokens for a fully themeable architecture.
- **Criativos (Creatives) Analysis**: Comprehensive creative performance analysis featuring:
  - **Dual-Table Layout**: Top 10 by CAC highlighting best performers + Complete creatives table with all metrics
  - **Detailed Metrics**: Campaign name, Alcance, Frequência, CTR, CPC, CPM, Conversões, and CAC per creative
  - **CAC-Focused Analysis**: Primary metric is CAC (Customer Acquisition Cost) with color-coded performance indicators
  - **Advanced Filtering**: Search, date range filters (7/30/90 days + custom date picker), status (Active/Paused/Archived), and type (Image/Video/Carousel) filters
  - **Optimized UI**: Compact layout with reduced spacing and font sizes for better data density
- **UI Cleanup**: Removed "Insights" sections from Dashboard and Criativos pages per user request

## External Dependencies

- **Supabase**: PostgreSQL database, Authentication service.
  - Environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`.
- **Multer + PapaParse**: For CSV file upload processing and parsing.
- **Recharts**: For data visualization in analytics dashboards.
- **React Hook Form + Zod**: For type-safe form validation.
- **n8n**: For receiving conversion events via a public webhook endpoint (`/api/webhook/checkout`).
- **Meta Marketing API**: For automatic synchronization of ad campaign data.
- **TypeScript**: For end-to-end type safety.
- **ESBuild**: For production bundling.