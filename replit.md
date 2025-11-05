# ARVEN Marketing Intelligence Platform

## Overview

ARVEN Marketing Intelligence is a comprehensive digital marketing analytics platform designed for performance tracking and campaign analysis. It enables marketers to: track full-funnel metrics, monitor ad spend and ROAS, capture conversion events via n8n webhooks, cross-reference cost data with revenue, and configure custom alerts. The platform's core purpose is to empower the ARVEN marketing team with data-driven insights for campaign optimization and performance enhancement.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Fixes (November 5, 2025)

- **Custom Date Range Selection**: Implemented comprehensive custom date range picker across Dashboard and Comparação pages with:
  - DateRangePicker component supporting both presets (7/30/90 days) and custom date selection via calendar
  - SSR-safe localStorage persistence for date selections across sessions
  - Proper controlled component synchronization between parent props and internal state
  - Structured TanStack Query keys using objects (e.g., `{ period: '30' }` or `{ startDate: '2025-01-01', endDate: '2025-01-31' }`)
  - Backend date validation with proper ISO conversion and error handling
  - Full preset-to-custom transition support with onChange('custom') propagation
- **CSV Template with Dynamic Dates**: Updated the CSV template in the Custos (Costs) page to generate dates dynamically (last 2 days) instead of using fixed dates from January 2025. This ensures that imported data appears in queries that search for the last 30 days.
- **Fixed React Hook Warnings**: Corrected useEffect in Custos.tsx to prevent controlled input warnings and potential infinite loops by depending only on `metaConfig?.id`.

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