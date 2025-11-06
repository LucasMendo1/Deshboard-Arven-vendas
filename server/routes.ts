import type { Express } from "express";
import { createServer, type Server } from "http";
import { createClient } from '@supabase/supabase-js';
import { supabaseAdmin } from "./supabase";
import { setupDatabase } from "./db-setup";
import { requireAuth } from "./middleware/auth";
import { webhookPayloadSchema, alertConfigInsertSchema, metaApiConfigInsertSchema } from "@shared/schema";
import multer from "multer";
import Papa from "papaparse";

const upload = multer({ storage: multer.memoryStorage() });

// Helper to get user-scoped Supabase client
function getUserSupabase(accessToken: string) {
  return createClient(
    process.env.VITE_SUPABASE_URL!,
    process.env.VITE_SUPABASE_ANON_KEY!,
    {
      global: {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    }
  );
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize database
  await setupDatabase();

  // ============ HEALTH CHECK ENDPOINT (PUBLIC) ============
  app.get('/api/health', (req, res) => {
    res.status(200).json({ 
      status: 'ok', 
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    });
  });

  // ============ n8n WEBHOOK ENDPOINT (PUBLIC - NO AUTH) ============
  // Receives conversion events from n8n automation workflows
  app.post('/api/webhook/checkout', async (req, res) => {
    try {
      const validatedData = webhookPayloadSchema.parse(req.body);
      
      const eventTimeUTC = new Date(validatedData.event_time).toISOString();
      const eventTimeBRT = new Date(validatedData.event_time).toLocaleString("en-US", {
        timeZone: "America/Sao_Paulo",
      });

      // IDEMPOTENT: Upsert order (using event_id for idempotency)
      const { error: orderError } = await supabaseAdmin
        .from('fact_orders')
        .upsert({
          order_id: validatedData.order_id,
          event_id: validatedData.event_id,
          user_id: validatedData.user_id || null,
          event_time_utc: eventTimeUTC,
          event_time_brt: eventTimeBRT,
          status: validatedData.status,
          revenue_gross: validatedData.revenue,
          discount_value: validatedData.discount_value || 0,
          currency: validatedData.currency || 'BRL',
          email_hash_sha256: validatedData.customer?.email_hash_sha256,
          client_id: validatedData.session?.client_id,
          country: validatedData.customer?.country || 'BR',
          fbclid: validatedData.session?.fbclid,
          gclid: validatedData.session?.gclid,
          ttclid: validatedData.session?.ttclid,
          utm_source: validatedData.utm?.source,
          utm_medium: validatedData.utm?.medium,
          utm_campaign: validatedData.utm?.campaign,
          utm_content: validatedData.utm?.content,
          utm_term: validatedData.utm?.term,
          utm_id: validatedData.utm?.id,
          utm_placement: validatedData.utm?.placement,
          utm_platform: validatedData.utm?.platform,
        }, {
          onConflict: 'event_id',
        });

      if (orderError) {
        throw orderError;
      }

      // IDEMPOTENT: Delete existing items and insert new ones
      if (validatedData.items && validatedData.items.length > 0) {
        // Delete existing items for this order
        await supabaseAdmin
          .from('fact_order_items')
          .delete()
          .eq('order_id', validatedData.order_id);

        // Insert fresh items
        const items = validatedData.items.map((item) => ({
          order_id: validatedData.order_id,
          user_id: validatedData.user_id || null,
          sku: item.sku,
          product_name: item.product_name,
          category: item.category,
          qty: item.qty,
          unit_price: item.unit_price,
        }));

        await supabaseAdmin.from('fact_order_items').insert(items);
      }

      res.json({ success: true });
    } catch (error: any) {
      console.error('Webhook error:', error);
      res.status(400).json({ error: error.message || 'Invalid payload' });
    }
  });

  // ============ FUNNEL METRICS API (PROTECTED) ============
  app.get('/api/funnel/metrics', requireAuth, async (req, res) => {
    try {
      // Support both period and custom date range
      let startDate: Date;
      let endDate: Date = new Date();

      if (req.query.startDate && req.query.endDate) {
        // Custom date range - validate dates
        const startDateValue = new Date(req.query.startDate as string);
        const endDateValue = new Date(req.query.endDate as string);
        
        if (isNaN(startDateValue.getTime()) || isNaN(endDateValue.getTime())) {
          return res.status(400).json({ error: 'Invalid date format' });
        }
        
        startDate = startDateValue;
        endDate = endDateValue;
      } else {
        // Period-based (7, 30, 90 days)
        const period = req.query.period as string || '30';
        const daysAgo = parseInt(period);
        
        if (isNaN(daysAgo) || daysAgo <= 0) {
          return res.status(400).json({ error: 'Invalid period value' });
        }
        
        startDate = new Date();
        startDate.setDate(startDate.getDate() - daysAgo);
      }

      const startDateStr = startDate.toISOString().split('T')[0];
      const endDateStr = endDate.toISOString().split('T')[0];

      // Get campaign filter from query params
      const campaigns = req.query.campaigns ? (req.query.campaigns as string).split(',') : [];

      // Get ad spend totals for current user
      let spendQuery = supabaseAdmin
        .from('fact_ad_spend')
        .select('spend, impressions, clicks, reach, page_views, checkouts, campaign')
        .eq('user_id', req.user.id)
        .gte('date', startDateStr)
        .lte('date', endDateStr);

      // Apply campaign filter if provided
      if (campaigns.length > 0) {
        spendQuery = spendQuery.in('campaign', campaigns);
      }

      const { data: spendData } = await spendQuery;

      // Get sales totals for current user
      const { data: salesData } = await supabaseAdmin
        .from('fact_orders')
        .select('revenue_net')
        .eq('user_id', req.user.id)
        .eq('status', 'paid')
        .gte('event_time_brt', startDate.toISOString())
        .lte('event_time_brt', endDate.toISOString());

      const totalSpend = (spendData || []).reduce((sum, row) => sum + parseFloat(row.spend || '0'), 0);
      const totalImpressions = (spendData || []).reduce((sum, row) => sum + (row.impressions || 0), 0);
      const totalClicks = (spendData || []).reduce((sum, row) => sum + (row.clicks || 0), 0);
      const totalReach = (spendData || []).reduce((sum, row) => sum + (row.reach || 0), 0);
      const totalPageViews = (spendData || []).reduce((sum, row) => sum + (row.page_views || 0), 0);
      const totalCheckouts = (spendData || []).reduce((sum, row) => sum + (row.checkouts || 0), 0);

      const totalRevenue = (salesData || []).reduce((sum, row) => sum + parseFloat(row.revenue_net || '0'), 0);
      const totalOrders = (salesData || []).length;

      // Calculate metrics
      const frequencia = totalReach > 0 ? totalImpressions / totalReach : 0;
      const cpm = totalImpressions > 0 ? (totalSpend / totalImpressions) * 1000 : 0;
      const ctr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;
      const cpc = totalClicks > 0 ? totalSpend / totalClicks : 0;
      const connectRate = totalClicks > 0 ? (totalPageViews / totalClicks) * 100 : 0;
      const cplv = totalPageViews > 0 ? totalSpend / totalPageViews : 0;
      const cpCheckout = totalCheckouts > 0 ? totalSpend / totalCheckouts : 0;
      const cac = totalOrders > 0 ? totalSpend / totalOrders : 0;
      const convPaginaCheckout = totalPageViews > 0 ? (totalCheckouts / totalPageViews) * 100 : 0;
      const convVisitaVenda = totalPageViews > 0 ? (totalOrders / totalPageViews) * 100 : 0;
      const convCheckoutVenda = totalCheckouts > 0 ? (totalOrders / totalCheckouts) * 100 : 0;

      const metrics = {
        investimento: totalSpend,
        alcance: totalReach,
        impressoes: totalImpressions,
        frequencia,
        cpm,
        cliques: totalClicks,
        ctr,
        cpc,
        pageViews: totalPageViews,
        connectRate,
        cplv,
        checkouts: totalCheckouts,
        cpCheckout,
        vendas: totalOrders,
        cac,
        convPaginaCheckout,
        convVisitaVenda,
        convCheckoutVenda,
      };

      res.json(metrics);
    } catch (error: any) {
      console.error('Funnel metrics error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // ============ TRENDS ANALYTICS API (PROTECTED) ============
  app.get('/api/analytics/trends', requireAuth, async (req, res) => {
    try {
      const period = req.query.period as string || '30';
      const granularity = (req.query.granularity as 'daily' | 'weekly' | 'monthly') || 'daily';
      const daysAgo = parseInt(period);
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - daysAgo);
      const endDate = new Date();

      // Get all ad spend data for current user
      const { data: spendData } = await supabaseAdmin
        .from('fact_ad_spend')
        .select('date, spend, impressions, clicks, page_views, checkouts')
        .eq('user_id', req.user.id)
        .gte('date', startDate.toISOString().split('T')[0])
        .order('date', { ascending: true });

      // Get all sales data for current user
      const { data: salesData } = await supabaseAdmin
        .from('fact_orders')
        .select('event_time_brt, revenue_net, status')
        .eq('user_id', req.user.id)
        .eq('status', 'paid')
        .gte('event_time_brt', startDate.toISOString())
        .order('event_time_brt', { ascending: true });

      // Group data by date based on granularity
      const dataByDate = new Map<string, any>();

      const formatDateKey = (date: Date, gran: string) => {
        if (gran === 'monthly') {
          return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        } else if (gran === 'weekly') {
          const weekStart = new Date(date);
          weekStart.setDate(date.getDate() - date.getDay());
          return weekStart.toISOString().split('T')[0];
        }
        return date.toISOString().split('T')[0];
      };

      // Aggregate spend data
      (spendData || []).forEach(row => {
        const dateKey = formatDateKey(new Date(row.date), granularity);
        if (!dataByDate.has(dateKey)) {
          dataByDate.set(dateKey, {
            date: dateKey,
            investimento: 0,
            receita: 0,
            vendas: 0,
            impressoes: 0,
            cliques: 0,
            pageViews: 0,
            checkouts: 0,
          });
        }
        const data = dataByDate.get(dateKey)!;
        data.investimento += parseFloat(row.spend || '0');
        data.impressoes += row.impressions || 0;
        data.cliques += row.clicks || 0;
        data.pageViews += row.page_views || 0;
        data.checkouts += row.checkouts || 0;
      });

      // Aggregate sales data
      (salesData || []).forEach(row => {
        const dateKey = formatDateKey(new Date(row.event_time_brt), granularity);
        if (!dataByDate.has(dateKey)) {
          dataByDate.set(dateKey, {
            date: dateKey,
            investimento: 0,
            receita: 0,
            vendas: 0,
            impressoes: 0,
            cliques: 0,
            pageViews: 0,
            checkouts: 0,
          });
        }
        const data = dataByDate.get(dateKey)!;
        data.receita += parseFloat(row.revenue_net || '0');
        data.vendas += 1;
      });

      // Calculate derived metrics for each date
      const trendData = Array.from(dataByDate.values())
        .sort((a, b) => a.date.localeCompare(b.date))
        .map(data => ({
          date: data.date,
          investimento: data.investimento,
          receita: data.receita,
          roas: data.investimento > 0 ? data.receita / data.investimento : 0,
          vendas: data.vendas,
          impressoes: data.impressoes,
          cliques: data.cliques,
          pageViews: data.pageViews,
          checkouts: data.checkouts,
          ctr: data.impressoes > 0 ? (data.cliques / data.impressoes) * 100 : 0,
          conversaoFinal: data.pageViews > 0 ? (data.vendas / data.pageViews) * 100 : 0,
        }));

      res.json({
        data: trendData,
        granularity,
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
      });
    } catch (error: any) {
      console.error('Trends API error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // ============ SEGMENTED FUNNEL API (PROTECTED) ============
  app.get('/api/funnel/segmented', requireAuth, async (req, res) => {
    try {
      // Support both period and custom date range
      let startDate: Date;
      let endDate: Date = new Date();

      if (req.query.startDate && req.query.endDate) {
        // Custom date range - validate dates
        const startDateValue = new Date(req.query.startDate as string);
        const endDateValue = new Date(req.query.endDate as string);
        
        if (isNaN(startDateValue.getTime()) || isNaN(endDateValue.getTime())) {
          return res.status(400).json({ error: 'Invalid date format' });
        }
        
        startDate = startDateValue;
        endDate = endDateValue;
      } else {
        // Period-based (7, 30, 90 days)
        const period = req.query.period as string || '30';
        const daysAgo = parseInt(period);
        
        if (isNaN(daysAgo) || daysAgo <= 0) {
          return res.status(400).json({ error: 'Invalid period value' });
        }
        
        startDate = new Date();
        startDate.setDate(startDate.getDate() - daysAgo);
      }

      const groupBy = (req.query.groupBy as 'platform' | 'campaign') || 'platform';
      const startDateStr = startDate.toISOString().split('T')[0];
      const endDateStr = endDate.toISOString().split('T')[0];

      // Get ad spend data grouped by segment for current user
      const { data: spendData } = await supabaseAdmin
        .from('fact_ad_spend')
        .select('platform, campaign, spend, impressions, clicks, reach, page_views, checkouts')
        .eq('user_id', req.user.id)
        .gte('date', startDateStr)
        .lte('date', endDateStr);

      // Get sales data for current user
      const { data: salesData } = await supabaseAdmin
        .from('fact_orders')
        .select('revenue_net, utm_platform, utm_campaign')
        .eq('user_id', req.user.id)
        .eq('status', 'paid')
        .gte('event_time_brt', startDate.toISOString())
        .lte('event_time_brt', endDate.toISOString());

      // Group data by segment
      const segmentMap = new Map<string, any>();

      (spendData || []).forEach(row => {
        const segmentKey = groupBy === 'platform' ? (row.platform || 'unknown') : (row.campaign || 'unknown');
        
        if (!segmentMap.has(segmentKey)) {
          segmentMap.set(segmentKey, {
            segmentKey,
            segmentName: segmentKey,
            spend: 0,
            impressions: 0,
            clicks: 0,
            reach: 0,
            pageViews: 0,
            checkouts: 0,
            revenue: 0,
            orders: 0,
          });
        }

        const segment = segmentMap.get(segmentKey)!;
        segment.spend += parseFloat(row.spend || '0');
        segment.impressions += row.impressions || 0;
        segment.clicks += row.clicks || 0;
        segment.reach += row.reach || 0;
        segment.pageViews += row.page_views || 0;
        segment.checkouts += row.checkouts || 0;
      });

      // Add sales to segments
      (salesData || []).forEach(row => {
        const segmentKey = groupBy === 'platform' 
          ? (row.utm_platform || 'unknown') 
          : (row.utm_campaign || 'unknown');
        
        if (!segmentMap.has(segmentKey)) {
          segmentMap.set(segmentKey, {
            segmentKey,
            segmentName: segmentKey,
            spend: 0,
            impressions: 0,
            clicks: 0,
            reach: 0,
            pageViews: 0,
            checkouts: 0,
            revenue: 0,
            orders: 0,
          });
        }

        const segment = segmentMap.get(segmentKey)!;
        segment.revenue += parseFloat(row.revenue_net || '0');
        segment.orders += 1;
      });

      // Calculate metrics for each segment
      const segments = Array.from(segmentMap.values()).map(segment => {
        const frequencia = segment.reach > 0 ? segment.impressions / segment.reach : 0;
        const cpm = segment.impressions > 0 ? (segment.spend / segment.impressions) * 1000 : 0;
        const ctr = segment.impressions > 0 ? (segment.clicks / segment.impressions) * 100 : 0;
        const cpc = segment.clicks > 0 ? segment.spend / segment.clicks : 0;
        const connectRate = segment.clicks > 0 ? (segment.pageViews / segment.clicks) * 100 : 0;
        const cplv = segment.pageViews > 0 ? segment.spend / segment.pageViews : 0;
        const cpCheckout = segment.checkouts > 0 ? segment.spend / segment.checkouts : 0;
        const cac = segment.orders > 0 ? segment.spend / segment.orders : 0;
        const convPaginaCheckout = segment.pageViews > 0 ? (segment.checkouts / segment.pageViews) * 100 : 0;
        const convVisitaVenda = segment.pageViews > 0 ? (segment.orders / segment.pageViews) * 100 : 0;
        const convCheckoutVenda = segment.checkouts > 0 ? (segment.orders / segment.checkouts) * 100 : 0;

        return {
          segmentKey: segment.segmentKey,
          segmentName: segment.segmentName,
          investimento: segment.spend,
          receita: segment.revenue,
          alcance: segment.reach,
          impressoes: segment.impressions,
          frequencia,
          cpm,
          cliques: segment.clicks,
          ctr,
          cpc,
          pageViews: segment.pageViews,
          connectRate,
          cplv,
          checkouts: segment.checkouts,
          cpCheckout,
          vendas: segment.orders,
          cac,
          convPaginaCheckout,
          convVisitaVenda,
          convCheckoutVenda,
        };
      });

      res.json({
        groupBy,
        segments: segments.filter(s => s.segmentKey !== 'unknown'), // Filter out unknown segments
      });
    } catch (error: any) {
      console.error('Segmented funnel error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // ============ AD SPEND IMPORT API (PROTECTED) ============
  app.post('/api/ad-spend/import', requireAuth, upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file provided' });
      }

      const csvText = req.file.buffer.toString('utf-8');
      const parsed = Papa.parse(csvText, { header: true, skipEmptyLines: true });

      if (parsed.errors.length > 0) {
        return res.status(400).json({ error: 'CSV parsing error', details: parsed.errors });
      }

      const userId = req.user.id;

      const records = parsed.data.map((row: any) => ({
        user_id: userId,
        date: row.date,
        platform: row.platform,
        utm_id: row.utm_id,
        campaign: row.campaign,
        adset: row.adset,
        spend: parseFloat(row.spend || '0'),
        impressions: parseInt(row.impressions || '0'),
        clicks: parseInt(row.clicks || '0'),
        reach: parseInt(row.reach || '0'),
        page_views: parseInt(row.page_views || '0'),
        checkouts: parseInt(row.checkouts || '0'),
      }));

      const { error } = await supabaseAdmin
        .from('fact_ad_spend')
        .upsert(records, { onConflict: 'date,utm_id,user_id' });

      if (error) throw error;

      res.json({ success: true, imported: records.length });
    } catch (error: any) {
      console.error('CSV import error:', error);
      res.status(400).json({ error: error.message });
    }
  });

  // ============ WEBHOOK LOGS API (PROTECTED) ============
  app.get('/api/webhook/logs', requireAuth, async (req, res) => {
    const token = req.headers.authorization!.substring(7);
    const supabase = getUserSupabase(token);
    
    const { data, error } = await supabase
      .from('fact_orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.json(data);
  });

  // ============ ALERTS CONFIGURATION API (PROTECTED) ============
  
  // Get all alert configs for current user
  app.get('/api/alerts/configs', requireAuth, async (req, res) => {
    const token = req.headers.authorization!.substring(7);
    const supabase = getUserSupabase(token);
    
    const { data, error } = await supabase
      .from('fact_alert_configs')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.json(data || []);
  });

  // Create new alert config
  app.post('/api/alerts/configs', requireAuth, async (req, res) => {
    const token = req.headers.authorization!.substring(7);
    const supabase = getUserSupabase(token);
    const user = (req as any).user;
    
    try {
      const validated = alertConfigInsertSchema.parse(req.body);
      
      const { data, error } = await supabase
        .from('fact_alert_configs')
        .insert({
          user_id: user.id,
          metric_name: validated.metricName,
          threshold_type: validated.thresholdType,
          threshold_value: validated.thresholdValue,
          is_active: validated.isActive,
          notification_channel: validated.notificationChannel,
        })
        .select()
        .single();

      if (error) throw error;

      res.json(data);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  });

  // Update alert config
  app.put('/api/alerts/configs/:id', requireAuth, async (req, res) => {
    const token = req.headers.authorization!.substring(7);
    const supabase = getUserSupabase(token);
    const { id } = req.params;
    
    try {
      const validated = alertConfigInsertSchema.partial().parse(req.body);
      
      const updateData: any = {};
      if (validated.metricName) updateData.metric_name = validated.metricName;
      if (validated.thresholdType) updateData.threshold_type = validated.thresholdType;
      if (validated.thresholdValue) updateData.threshold_value = validated.thresholdValue;
      if (validated.isActive !== undefined) updateData.is_active = validated.isActive;
      if (validated.notificationChannel) updateData.notification_channel = validated.notificationChannel;
      updateData.updated_at = new Date().toISOString();

      const { data, error } = await supabase
        .from('fact_alert_configs')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      res.json(data);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  });

  // Delete alert config
  app.delete('/api/alerts/configs/:id', requireAuth, async (req, res) => {
    const token = req.headers.authorization!.substring(7);
    const supabase = getUserSupabase(token);
    const { id } = req.params;

    const { error } = await supabase
      .from('fact_alert_configs')
      .delete()
      .eq('id', id);

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.json({ success: true });
  });

  // Check alerts - evaluate current metrics against configured thresholds
  app.get('/api/alerts/check', requireAuth, async (req, res) => {
    const token = req.headers.authorization!.substring(7);
    const supabase = getUserSupabase(token);
    const user = (req as any).user;

    try {
      // Get active alert configs
      const { data: configs, error: configError } = await supabase
        .from('fact_alert_configs')
        .select('*')
        .eq('is_active', true);

      if (configError) throw configError;

      if (!configs || configs.length === 0) {
        return res.json({ alerts: [], unseenCount: 0 });
      }

      // Get current metrics (last 7 days)
      const { data: metricsData, error: metricsError } = await supabase.rpc('get_funnel_metrics', {
        p_days: 7
      });

      if (metricsError) throw metricsError;

      const metrics = metricsData[0] || {};

      // Calculate current values
      const currentValues: Record<string, number> = {
        roas: metrics.receita && metrics.investimento ? metrics.receita / metrics.investimento : 0,
        cac: metrics.cac || 0,
        ctr: metrics.ctr || 0,
        conversion_rate: metrics.conv_visita_venda || 0,
        revenue: metrics.receita || 0,
        spend: metrics.investimento || 0,
      };

      // Check each config against current metrics
      const alerts: any[] = [];
      const now = new Date().toISOString();

      for (const config of configs) {
        const currentValue = currentValues[config.metric_name] || 0;
        let isTriggered = false;

        if (config.threshold_type === 'min' && currentValue < config.threshold_value) {
          isTriggered = true;
        } else if (config.threshold_type === 'max' && currentValue > config.threshold_value) {
          isTriggered = true;
        }

        if (isTriggered) {
          // Record in history
          await supabase.from('fact_alert_history').insert({
            user_id: user.id,
            alert_config_id: config.id,
            metric_name: config.metric_name,
            metric_value: currentValue,
            threshold_value: config.threshold_value,
            threshold_type: config.threshold_type,
            triggered_at: now,
          });

          const metricLabels: Record<string, string> = {
            roas: 'ROAS',
            cac: 'CAC',
            ctr: 'CTR',
            conversion_rate: 'Taxa de Conversão',
            revenue: 'Receita',
            spend: 'Investimento',
          };

          const message = config.threshold_type === 'min'
            ? `${metricLabels[config.metric_name]} abaixo do mínimo (${currentValue.toFixed(2)} < ${config.threshold_value})`
            : `${metricLabels[config.metric_name]} acima do máximo (${currentValue.toFixed(2)} > ${config.threshold_value})`;

          alerts.push({
            alertConfigId: config.id,
            metricName: config.metric_name,
            metricValue: currentValue,
            thresholdValue: config.threshold_value,
            thresholdType: config.threshold_type,
            message,
            severity: config.threshold_type === 'min' ? 'warning' : 'error',
          });
        }
      }

      // Get unseen count
      const { count: unseenCount } = await supabase
        .from('fact_alert_history')
        .select('*', { count: 'exact', head: true })
        .eq('was_seen', false);

      res.json({ alerts, unseenCount: unseenCount || 0 });
    } catch (error: any) {
      console.error('Alert check error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Mark alerts as seen
  app.post('/api/alerts/mark-seen', requireAuth, async (req, res) => {
    const token = req.headers.authorization!.substring(7);
    const supabase = getUserSupabase(token);

    const { error } = await supabase
      .from('fact_alert_history')
      .update({ was_seen: true, seen_at: new Date().toISOString() })
      .eq('was_seen', false);

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.json({ success: true });
  });

  // ============ META API CONFIGURATION ============

  // Get Meta API configuration
  app.get('/api/meta-config', requireAuth, async (req, res) => {
    try {
      const user = (req as any).user;
      const token = req.headers.authorization!.substring(7);
      const supabase = getUserSupabase(token);

      const { data, error } = await supabase
        .from('dim_meta_config')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      res.json(data || null);
    } catch (error: any) {
      console.error('Get Meta config error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Save/Update Meta API configuration
  app.post('/api/meta-config', requireAuth, async (req, res) => {
    try {
      const user = (req as any).user;
      const token = req.headers.authorization!.substring(7);
      const supabase = getUserSupabase(token);

      const validatedData = metaApiConfigInsertSchema.parse({
        ...req.body,
        userId: user.id,
      });

      // Deactivate old configs
      await supabase
        .from('dim_meta_config')
        .update({ is_active: false })
        .eq('user_id', user.id);

      // Insert new config
      const { data, error } = await supabase
        .from('dim_meta_config')
        .insert({
          user_id: validatedData.userId,
          access_token: validatedData.accessToken,
          ad_account_id: validatedData.adAccountId,
          is_active: true,
        })
        .select()
        .single();

      if (error) {
        throw error;
      }

      res.json(data);
    } catch (error: any) {
      console.error('Save Meta config error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Sync data from Meta Ads API
  app.post('/api/meta-sync', requireAuth, async (req, res) => {
    try {
      const user = (req as any).user;
      const token = req.headers.authorization!.substring(7);
      const supabase = getUserSupabase(token);

      // Get active Meta config
      const { data: config, error: configError } = await supabase
        .from('dim_meta_config')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .single();

      if (configError || !config) {
        return res.status(400).json({ 
          error: 'Configuração da Meta API não encontrada. Configure primeiro.' 
        });
      }

      // Date range: last 30 days
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 30);

      const dateFrom = startDate.toISOString().split('T')[0];
      const dateTo = endDate.toISOString().split('T')[0];

      // Fetch insights from Meta API
      const apiVersion = 'v21.0';
      const fields = [
        'campaign_id',
        'campaign_name',
        'adset_id',
        'adset_name',
        'date_start',
        'impressions',
        'reach',
        'clicks',
        'spend',
        'cpm',
        'cpc',
        'ctr',
      ].join(',');

      const insightsUrl = `https://graph.facebook.com/${apiVersion}/${config.ad_account_id}/insights`;
      const params = new URLSearchParams({
        access_token: config.access_token,
        fields,
        level: 'adset',
        time_range: JSON.stringify({ since: dateFrom, until: dateTo }),
        time_increment: '1',
      });

      const response = await fetch(`${insightsUrl}?${params}`);
      const result = await response.json();

      // Log API response for debugging
      console.log('Meta API Response:', {
        status: response.status,
        hasData: !!result.data,
        dataCount: result.data?.length || 0,
        error: result.error,
        paging: result.paging
      });

      if (result.error) {
        console.error('Meta API Error Details:', result.error);
        throw new Error(`Meta API Error: ${result.error.message}`);
      }

      // Process and insert data
      let recordsImported = 0;
      const insights = result.data || [];
      
      console.log(`Processing ${insights.length} insights from Meta API...`);

      for (const insight of insights) {
        const record = {
          user_id: user.id,
          date: insight.date_start,
          platform: 'meta',
          utm_id: insight.adset_id,
          campaign: insight.campaign_name,
          adset: insight.adset_name,
          spend: parseFloat(insight.spend || 0),
          impressions: parseInt(insight.impressions || 0),
          clicks: parseInt(insight.clicks || 0),
          reach: parseInt(insight.reach || 0),
        };

        const { error: insertError } = await supabase
          .from('fact_ad_spend')
          .upsert(record, {
            onConflict: 'date,utm_id,user_id',
          });

        if (insertError) {
          console.error('Insert error for insight:', {
            insight,
            error: insertError,
            record
          });
        } else {
          recordsImported++;
        }
      }

      // Fetch creatives (ads) from Meta API
      const adsFields = [
        'id',
        'name',
        'adset_id',
        'adset_name',
        'campaign_id',
        'campaign_name',
        'status',
        'creative{object_type}'
      ].join(',');

      const adsUrl = `https://graph.facebook.com/${apiVersion}/${config.ad_account_id}/ads`;
      const adsParams = new URLSearchParams({
        access_token: config.access_token,
        fields: adsFields,
        limit: '500',
      });

      const adsResponse = await fetch(`${adsUrl}?${adsParams}`);
      const adsResult = await adsResponse.json();

      console.log('Meta Ads API Response:', {
        status: adsResponse.status,
        hasData: !!adsResult.data,
        adsCount: adsResult.data?.length || 0,
        error: adsResult.error
      });

      let creativesImported = 0;
      const ads = adsResult.data || [];

      // For each ad, fetch its insights
      for (const ad of ads) {
        try {
          const adInsightsUrl = `https://graph.facebook.com/${apiVersion}/${ad.id}/insights`;
          const adInsightsParams = new URLSearchParams({
            access_token: config.access_token,
            fields: 'impressions,reach,clicks,spend,actions',
            time_range: JSON.stringify({ since: dateFrom, until: dateTo }),
            time_increment: '1',
          });

          const adInsightsResponse = await fetch(`${adInsightsUrl}?${adInsightsParams}`);
          const adInsightsResult = await adInsightsResponse.json();

          const adInsights = adInsightsResult.data || [];

          for (const adInsight of adInsights) {
            const conversions = adInsight.actions?.find((a: any) => 
              a.action_type === 'purchase' || a.action_type === 'offsite_conversion.fb_pixel_purchase'
            )?.value || 0;

            // Normalize creative type from Meta API
            const rawType = (ad.creative?.object_type || 'IMAGE').toLowerCase();
            let creativeType = 'image'; // default
            
            if (rawType.includes('video')) {
              creativeType = 'video';
            } else if (rawType.includes('carousel')) {
              creativeType = 'carousel';
            } else if (rawType.includes('share')) {
              creativeType = 'share';
            }

            const creativeRecord = {
              user_id: user.id,
              ad_id: ad.id,
              ad_name: ad.name,
              adset_id: ad.adset_id,
              adset_name: ad.adset_name,
              campaign_id: ad.campaign_id,
              campaign_name: ad.campaign_name,
              creative_type: creativeType,
              status: ad.status?.toLowerCase() || 'active',
              date: adInsight.date_start,
              impressions: parseInt(adInsight.impressions || 0),
              reach: parseInt(adInsight.reach || 0),
              clicks: parseInt(adInsight.clicks || 0),
              spend: parseFloat(adInsight.spend || 0),
              conversions: parseInt(conversions),
            };

            const { error: creativeError } = await supabase
              .from('fact_ad_creatives')
              .upsert(creativeRecord, {
                onConflict: 'ad_id,date,user_id',
              });

            if (!creativeError) {
              creativesImported++;
            }
          }
        } catch (adError) {
          console.error(`Error fetching insights for ad ${ad.id}:`, adError);
        }
      }

      // Update last sync timestamp
      await supabase
        .from('dim_meta_config')
        .update({ last_sync_at: new Date().toISOString() })
        .eq('id', config.id);

      res.json({
        success: true,
        recordsImported,
        creativesImported,
        dateRange: { from: dateFrom, to: dateTo },
        message: `${recordsImported} registros de custo e ${creativesImported} criativos importados com sucesso`,
      });
    } catch (error: any) {
      console.error('Meta sync error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // ============ CAMPAIGNS API ============
  
  // Get unique campaigns for current user
  app.get('/api/campaigns', requireAuth, async (req, res) => {
    try {
      const user = (req as any).user;

      const { data: campaigns, error } = await supabaseAdmin
        .from('fact_ad_spend')
        .select('campaign')
        .eq('user_id', user.id)
        .not('campaign', 'is', null);

      if (error) throw error;

      // Get unique campaign names and sort
      const uniqueCampaigns = Array.from(new Set(
        (campaigns || []).map(c => c.campaign)
      )).sort();

      res.json(uniqueCampaigns);
    } catch (error: any) {
      console.error('Get campaigns error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // ============ CREATIVES API ============
  
  // Get creatives with calculated metrics
  app.get('/api/creatives', requireAuth, async (req, res) => {
    try {
      const user = (req as any).user;
      const token = req.headers.authorization!.substring(7);
      const supabase = getUserSupabase(token);

      // Get date range from query params
      const fromDate = req.query.from as string;
      const toDate = req.query.to as string;

      let query = supabase
        .from('fact_ad_creatives')
        .select('*')
        .eq('user_id', user.id);

      // Apply date filters if provided
      if (fromDate) {
        query = query.gte('date', fromDate);
      }
      if (toDate) {
        query = query.lte('date', toDate);
      }

      query = query.order('date', { ascending: false });

      const { data: creatives, error } = await query;

      if (error) throw error;

      // Group by ad_id and aggregate metrics
      const creativesMap = new Map();

      for (const creative of creatives || []) {
        const key = creative.ad_id;
        if (!creativesMap.has(key)) {
          creativesMap.set(key, {
            id: creative.ad_id,
            name: creative.ad_name,
            type: creative.creative_type,
            campaign: creative.campaign_name,
            status: creative.status,
            impressions: 0,
            reach: 0,
            clicks: 0,
            spend: 0,
            conversions: 0,
          });
        }

        const agg = creativesMap.get(key);
        agg.impressions += creative.impressions;
        agg.reach += creative.reach;
        agg.clicks += creative.clicks;
        agg.spend += parseFloat(creative.spend);
        agg.conversions += creative.conversions;
      }

      // Calculate derived metrics
      const creativesWithMetrics = Array.from(creativesMap.values()).map(c => ({
        ...c,
        frequency: c.reach > 0 ? c.impressions / c.reach : 0,
        ctr: c.impressions > 0 ? (c.clicks / c.impressions) * 100 : 0,
        cpc: c.clicks > 0 ? c.spend / c.clicks : 0,
        cpm: c.impressions > 0 ? (c.spend / c.impressions) * 1000 : 0,
        cvr: c.clicks > 0 ? (c.conversions / c.clicks) * 100 : 0,
        cac: c.conversions > 0 ? c.spend / c.conversions : 0,
      }));

      res.json(creativesWithMetrics);
    } catch (error: any) {
      console.error('Get creatives error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // ============ USER MANAGEMENT & PERMISSIONS API (ADMIN ONLY) ============
  
  // Get all users (admin only)
  app.get('/api/admin/users', requireAuth, async (req, res) => {
    try {
      const user = (req as any).user;

      // Check if user is admin using service role (to bypass RLS)
      const { data: currentUser } = await supabaseAdmin
        .from('dim_users')
        .select('role')
        .eq('id', user.id)
        .single();

      if (!currentUser || currentUser.role !== 'admin') {
        return res.status(403).json({ error: 'Acesso negado. Apenas administradores.' });
      }

      // Get all users with their permissions using service role
      const { data: users, error } = await supabaseAdmin
        .from('dim_users')
        .select(`
          id,
          email,
          role,
          is_active,
          created_at,
          last_login_at,
          fact_user_permissions (
            id,
            module,
            can_view,
            can_edit,
            can_delete
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      res.json(users || []);
    } catch (error: any) {
      console.error('Get users error:', error);
      res.status(500).json({ error: error.message });
    }
  });


  // Update user role and status (admin only)
  app.put('/api/admin/users/:userId', requireAuth, async (req, res) => {
    try {
      const user = (req as any).user;
      const supabase = getUserSupabase((req as any).accessToken);
      const { userId } = req.params;
      const { role, isActive } = req.body;

      // Check if user is admin
      const { data: currentUser } = await supabase
        .from('dim_users')
        .select('role')
        .eq('id', user.id)
        .single();

      if (!currentUser || currentUser.role !== 'admin') {
        return res.status(403).json({ error: 'Acesso negado. Apenas administradores.' });
      }

      // Prevent admin from changing their own role
      if (userId === user.id && role && role !== 'admin') {
        return res.status(400).json({ 
          error: 'Você não pode alterar sua própria role de admin.' 
        });
      }

      const updateData: any = { updated_at: new Date().toISOString() };
      if (role) updateData.role = role;
      if (isActive !== undefined) updateData.is_active = isActive;

      const { data, error } = await supabase
        .from('dim_users')
        .update(updateData)
        .eq('id', userId)
        .select()
        .single();

      if (error) throw error;

      res.json(data);
    } catch (error: any) {
      console.error('Update user error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Update user permissions (admin only)
  app.put('/api/admin/users/:userId/permissions', requireAuth, async (req, res) => {
    try {
      const user = (req as any).user;
      const supabase = getUserSupabase((req as any).accessToken);
      const { userId } = req.params;
      const { permissions } = req.body; // Array of { module, canView, canEdit, canDelete }

      // Check if user is admin
      const { data: currentUser } = await supabase
        .from('dim_users')
        .select('role')
        .eq('id', user.id)
        .single();

      if (!currentUser || currentUser.role !== 'admin') {
        return res.status(403).json({ error: 'Acesso negado. Apenas administradores.' });
      }

      // Delete existing permissions
      await supabase
        .from('fact_user_permissions')
        .delete()
        .eq('user_id', userId);

      // Insert new permissions
      const permissionsToInsert = permissions.map((perm: any) => ({
        user_id: userId,
        module: perm.module,
        can_view: perm.canView,
        can_edit: perm.canEdit,
        can_delete: perm.canDelete,
      }));

      const { data, error } = await supabase
        .from('fact_user_permissions')
        .insert(permissionsToInsert)
        .select();

      if (error) throw error;

      res.json(data);
    } catch (error: any) {
      console.error('Update permissions error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Get current user info with permissions
  app.get('/api/users/me', requireAuth, async (req, res) => {
    try {
      const user = (req as any).user;
      
      const { data, error } = await supabaseAdmin
        .from('dim_users')
        .select(`
          id,
          email,
          role,
          is_active,
          last_login_at,
          fact_user_permissions (
            module,
            can_view,
            can_edit,
            can_delete
          )
        `)
        .eq('id', user.id)
        .single();

      if (error) throw error;

      // Convert permissions to camelCase
      const permissions = (data.fact_user_permissions as any[])?.map(p => ({
        module: p.module,
        canView: p.can_view,
        canEdit: p.can_edit,
        canDelete: p.can_delete,
      })) || [];

      res.json({
        id: data.id,
        email: data.email,
        role: data.role,
        isActive: data.is_active,
        lastLoginAt: data.last_login_at,
        permissions,
      });
    } catch (error: any) {
      console.error('Get user error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Initialize user in dim_users on first login
  app.post('/api/users/init', requireAuth, async (req, res) => {
    try {
      const user = (req as any).user;
      
      // Check if user already exists
      const { data: existingUser } = await supabaseAdmin
        .from('dim_users')
        .select('id')
        .eq('id', user.id)
        .single();

      if (existingUser) {
        // Update last login
        await supabaseAdmin
          .from('dim_users')
          .update({ last_login_at: new Date().toISOString() })
          .eq('id', user.id);
        
        return res.json({ message: 'User already exists' });
      }

      // Create new user (first user becomes admin automatically via trigger)
      const { data: newUser, error } = await supabaseAdmin
        .from('dim_users')
        .insert({
          id: user.id,
          email: user.email,
          role: 'viewer', // Will be changed to 'admin' by trigger if first user
          is_active: true,
          last_login_at: new Date().toISOString(),
        })
        .select('role')
        .single();

      if (error) throw error;

      // Create default permissions based on role
      const role = newUser.role;
      const modules: string[] = ['dashboard', 'comparacao', 'custos', 'alertas', 'webhook_logs', 'admin'];
      
      // Default permissions per role
      const defaultPermissions: Record<string, { canView: boolean; canEdit: boolean; canDelete: boolean }> = {
        admin: { canView: true, canEdit: true, canDelete: true },
        manager: { canView: true, canEdit: true, canDelete: false },
        viewer: { canView: true, canEdit: false, canDelete: false },
      };

      const userPermissions = modules.map(module => ({
        user_id: user.id,
        module,
        can_view: defaultPermissions[role].canView,
        can_edit: defaultPermissions[role].canEdit,
        can_delete: defaultPermissions[role].canDelete,
      }));

      await supabaseAdmin
        .from('fact_user_permissions')
        .insert(userPermissions);

      res.json({ message: 'User initialized' });
    } catch (error: any) {
      console.error('Init user error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Sync all Supabase Auth users to dim_users (admin only)
  app.post('/api/admin/sync-users', requireAuth, async (req, res) => {
    try {
      const user = (req as any).user;
      const supabase = getUserSupabase((req as any).accessToken);

      // Check if user is admin
      const { data: currentUser } = await supabase
        .from('dim_users')
        .select('role')
        .eq('id', user.id)
        .single();

      if (!currentUser || currentUser.role !== 'admin') {
        return res.status(403).json({ error: 'Acesso negado. Apenas administradores.' });
      }

      // Get all users from Supabase Auth using service role
      const { data: authUsers, error: authError } = await supabaseAdmin.auth.admin.listUsers();
      
      if (authError) throw authError;

      const syncResults = {
        total: authUsers.users.length,
        created: 0,
        updated: 0,
        errors: 0,
      };

      // Sync each user
      for (const authUser of authUsers.users) {
        try {
          // Check if user exists in dim_users
          const { data: existingUser } = await supabaseAdmin
            .from('dim_users')
            .select('id')
            .eq('id', authUser.id)
            .single();

          if (existingUser) {
            // Update existing user
            await supabaseAdmin
              .from('dim_users')
              .update({ 
                email: authUser.email || '',
                updated_at: new Date().toISOString(),
              })
              .eq('id', authUser.id);
            
            syncResults.updated++;
          } else {
            // Insert new user
            const { data: newUser } = await supabaseAdmin
              .from('dim_users')
              .insert({
                id: authUser.id,
                email: authUser.email || '',
                role: 'viewer',
                is_active: true,
              })
              .select('role')
              .single();
            
            // Create default permissions for new user
            if (newUser) {
              const role = newUser.role;
              const modules: string[] = ['dashboard', 'comparacao', 'custos', 'alertas', 'webhook_logs', 'admin'];
              
              const defaultPermissions: Record<string, { canView: boolean; canEdit: boolean; canDelete: boolean }> = {
                admin: { canView: true, canEdit: true, canDelete: true },
                manager: { canView: true, canEdit: true, canDelete: false },
                viewer: { canView: true, canEdit: false, canDelete: false },
              };

              const userPermissions = modules.map(module => ({
                user_id: authUser.id,
                module,
                can_view: defaultPermissions[role].canView,
                can_edit: defaultPermissions[role].canEdit,
                can_delete: defaultPermissions[role].canDelete,
              }));

              await supabaseAdmin
                .from('fact_user_permissions')
                .insert(userPermissions);
            }
            
            syncResults.created++;
          }
        } catch (error) {
          console.error(`Error syncing user ${authUser.id}:`, error);
          syncResults.errors++;
        }
      }

      res.json({
        message: 'Sincronização concluída',
        results: syncResults,
      });
    } catch (error: any) {
      console.error('Sync users error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
