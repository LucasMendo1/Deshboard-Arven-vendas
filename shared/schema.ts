import { z } from 'zod';

// ==================== n8n WEBHOOK SCHEMAS ====================
// These schemas validate conversion events sent from n8n automation workflows

export const webhookItemSchema = z.object({
  sku: z.string(),
  product_name: z.string().optional(),
  category: z.string().optional(),
  qty: z.number(),
  unit_price: z.number(),
});

export const webhookPayloadSchema = z.object({
  event_id: z.string(),
  order_id: z.string(),
  user_id: z.string().optional(),
  event_time: z.string(),
  status: z.enum(['paid', 'pending', 'refunded', 'chargeback']),
  revenue: z.number(),
  discount_value: z.number().optional(),
  currency: z.string().optional(),
  customer: z.object({
    email_hash_sha256: z.string().optional(),
    country: z.string().optional(),
  }).optional(),
  session: z.object({
    client_id: z.string().optional(),
    fbclid: z.string().optional(),
    gclid: z.string().optional(),
    ttclid: z.string().optional(),
  }).optional(),
  utm: z.object({
    source: z.string().optional(),
    medium: z.string().optional(),
    campaign: z.string().optional(),
    content: z.string().optional(),
    term: z.string().optional(),
    id: z.string().optional(),
    placement: z.string().optional(),
    platform: z.string().optional(),
  }).optional(),
  items: z.array(webhookItemSchema).optional(),
});

export type WebhookPayload = z.infer<typeof webhookPayloadSchema>;
export type WebhookItem = z.infer<typeof webhookItemSchema>;

// ==================== FACT ORDERS ====================

export interface FactOrder {
  orderId: string;
  eventId: string;
  userId?: string;
  eventTimeUtc: string;
  eventTimeBrt: string;
  createdAt?: string;
  status: 'paid' | 'pending' | 'refunded' | 'chargeback';
  revenueGross: string | number;
  discountValue?: string | number;
  revenueNet?: string | number;
  currency?: string;
  emailHashSha256?: string;
  clientId?: string;
  country?: string;
  fbclid?: string;
  gclid?: string;
  ttclid?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
  utmId?: string;
  utmPlacement?: string;
  utmPlatform?: string;
}

// ==================== FACT ORDER ITEMS ====================

export interface FactOrderItem {
  id: string;
  orderId: string;
  userId?: string;
  sku: string;
  productName?: string;
  category?: string;
  qty: number;
  unitPrice: string | number;
  totalPrice?: string | number;
  createdAt?: string;
}

// ==================== FACT AD SPEND ====================

export interface FactAdSpend {
  id: string;
  userId?: string;
  date: string;
  platform: 'meta' | 'google' | 'tiktok';
  utmId: string;
  campaign?: string;
  adset?: string;
  spend: string | number;
  impressions?: number;
  clicks?: number;
  reach?: number;
  pageViews?: number;
  checkouts?: number;
  cpc?: string | number;
  ctr?: string | number;
  cpm?: string | number;
  createdAt?: string;
}

// ==================== FACT AD CREATIVES ====================

export interface FactAdCreative {
  id: string;
  userId: string;
  adId: string;
  adName: string;
  adsetId?: string;
  adsetName?: string;
  campaignId?: string;
  campaignName?: string;
  creativeType: 'image' | 'video' | 'carousel';
  status: 'active' | 'paused' | 'archived';
  date: string;
  impressions: number;
  reach: number;
  clicks: number;
  spend: string | number;
  conversions: number;
  createdAt?: string;
}

// ==================== FUNNEL METRICS ====================

export interface FunnelMetrics {
  investimento: number;
  alcance: number;
  impressoes: number;
  frequencia: number;
  cpm: number;
  cliques: number;
  ctr: number;
  cpc: number;
  pageViews: number;
  connectRate: number;
  cplv: number;
  checkouts: number;
  cpCheckout: number;
  vendas: number;
  cac: number;
  convPaginaCheckout: number;
  convVisitaVenda: number;
  convCheckoutVenda: number;
}

// ==================== TRENDS ANALYTICS ====================

export interface TrendDataPoint {
  date: string;
  investimento: number;
  receita: number;
  roas: number;
  vendas: number;
  impressoes: number;
  cliques: number;
  pageViews: number;
  checkouts: number;
  ctr: number;
  conversaoFinal: number;
}

export interface TrendsResponse {
  data: TrendDataPoint[];
  granularity: 'daily' | 'weekly' | 'monthly';
  startDate: string;
  endDate: string;
}

// ==================== SEGMENTED FUNNEL ====================

export interface SegmentedFunnelMetrics extends FunnelMetrics {
  segmentKey: string;
  segmentName: string;
  receita: number;
}

export interface SegmentedFunnelResponse {
  groupBy: 'platform' | 'campaign';
  segments: SegmentedFunnelMetrics[];
}

// ==================== ALERTS CONFIGURATION ====================

export interface AlertConfig {
  id: string;
  userId: string;
  metricName: 'roas' | 'cac' | 'ctr' | 'conversion_rate' | 'revenue' | 'spend';
  thresholdType: 'min' | 'max';
  thresholdValue: number;
  isActive: boolean;
  notificationChannel: 'app' | 'email';
  createdAt?: string;
  updatedAt?: string;
}

export interface AlertHistory {
  id: string;
  userId: string;
  alertConfigId: string;
  triggeredAt: string;
  metricName: string;
  metricValue: number;
  thresholdValue: number;
  thresholdType: string;
  wasSeen: boolean;
  seenAt?: string;
}

export interface ActiveAlert {
  alertConfigId: string;
  metricName: string;
  metricValue: number;
  thresholdValue: number;
  thresholdType: 'min' | 'max';
  message: string;
  severity: 'warning' | 'error';
}

export interface AlertCheckResponse {
  alerts: ActiveAlert[];
  unseenCount: number;
}

export const alertConfigInsertSchema = z.object({
  metricName: z.enum(['roas', 'cac', 'ctr', 'conversion_rate', 'revenue', 'spend']),
  thresholdType: z.enum(['min', 'max']),
  thresholdValue: z.number().positive(),
  isActive: z.boolean().default(true),
  notificationChannel: z.enum(['app', 'email']).default('app'),
});

export type AlertConfigInsert = z.infer<typeof alertConfigInsertSchema>;

// ==================== META API CONFIGURATION ====================

export interface MetaApiConfig {
  id: string;
  userId: string;
  accessToken: string;
  adAccountId: string;
  isActive: boolean;
  lastSyncAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const metaApiConfigInsertSchema = z.object({
  userId: z.string(),
  accessToken: z.string().min(1, 'Access token é obrigatório'),
  adAccountId: z.string().regex(/^act_\d+$/, 'Ad Account ID deve começar com act_'),
  isActive: z.boolean().default(true),
});

export type MetaApiConfigInsert = z.infer<typeof metaApiConfigInsertSchema>;

// ==================== META SYNC RESPONSE ====================

export interface MetaSyncResponse {
  success: boolean;
  recordsImported: number;
  dateRange: {
    from: string;
    to: string;
  };
  message: string;
}

// ==================== USER MANAGEMENT & PERMISSIONS ====================

export type UserRole = 'admin' | 'manager' | 'viewer';
export type PermissionModule = 'dashboard' | 'comparacao' | 'custos' | 'alertas' | 'criativos' | 'webhook_logs' | 'admin';

export interface DimUser {
  id: string; // Supabase Auth user ID
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  lastLoginAt?: string;
}

export interface FactUserPermission {
  id: string;
  userId: string;
  module: PermissionModule;
  canView: boolean;
  canEdit: boolean;
  canDelete: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export const userRoleSchema = z.enum(['admin', 'manager', 'viewer']);
export const permissionModuleSchema = z.enum(['dashboard', 'comparacao', 'custos', 'alertas', 'criativos', 'webhook_logs', 'admin']);

export const userInsertSchema = z.object({
  email: z.string().email(),
  role: userRoleSchema.default('viewer'),
  isActive: z.boolean().default(true),
});

export type UserInsert = z.infer<typeof userInsertSchema>;

export const userPermissionInsertSchema = z.object({
  userId: z.string(),
  module: permissionModuleSchema,
  canView: z.boolean().default(true),
  canEdit: z.boolean().default(false),
  canDelete: z.boolean().default(false),
});

export type UserPermissionInsert = z.infer<typeof userPermissionInsertSchema>;

export interface UserWithPermissions extends DimUser {
  permissions: FactUserPermission[];
}

// Default permissions by role
export const defaultPermissionsByRole: Record<UserRole, Record<PermissionModule, { canView: boolean; canEdit: boolean; canDelete: boolean }>> = {
  admin: {
    dashboard: { canView: true, canEdit: true, canDelete: true },
    comparacao: { canView: true, canEdit: true, canDelete: true },
    custos: { canView: true, canEdit: true, canDelete: true },
    alertas: { canView: true, canEdit: true, canDelete: true },
    criativos: { canView: true, canEdit: true, canDelete: true },
    webhook_logs: { canView: true, canEdit: true, canDelete: true },
    admin: { canView: true, canEdit: true, canDelete: true },
  },
  manager: {
    dashboard: { canView: true, canEdit: true, canDelete: false },
    comparacao: { canView: true, canEdit: true, canDelete: false },
    custos: { canView: true, canEdit: true, canDelete: false },
    alertas: { canView: true, canEdit: true, canDelete: false },
    criativos: { canView: true, canEdit: true, canDelete: false },
    webhook_logs: { canView: true, canEdit: false, canDelete: false },
    admin: { canView: false, canEdit: false, canDelete: false },
  },
  viewer: {
    dashboard: { canView: true, canEdit: false, canDelete: false },
    comparacao: { canView: true, canEdit: false, canDelete: false },
    custos: { canView: false, canEdit: false, canDelete: false },
    alertas: { canView: false, canEdit: false, canDelete: false },
    criativos: { canView: false, canEdit: false, canDelete: false },
    webhook_logs: { canView: false, canEdit: false, canDelete: false },
    admin: { canView: false, canEdit: false, canDelete: false },
  },
};
