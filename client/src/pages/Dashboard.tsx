import { useState, useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { KPICards } from '@/components/dashboard/KPICards';
import { ModernFunnel } from '@/components/funnel/ModernFunnel';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { Download, RefreshCw, Filter, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import type { FunnelMetrics } from '@shared/schema';
import { branding } from '@/config/branding';
import { useToast } from '@/hooks/use-toast';

const STORAGE_KEY = 'dashboard-date-filter';

export default function Dashboard() {
  // Initialize with default values (SSR-safe)
  const [period, setPeriod] = useState('30');
  const [customDateRange, setCustomDateRange] = useState<{ from: Date; to: Date } | undefined>();
  const [isHydrated, setIsHydrated] = useState(false);
  const [selectedCampaigns, setSelectedCampaigns] = useState<string[]>([]);

  // Load from localStorage after mount (client-only)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          const { period: storedPeriod, customDateRange: storedRange } = JSON.parse(stored);
          if (storedPeriod) setPeriod(storedPeriod);
          if (storedRange?.from && storedRange?.to) {
            setCustomDateRange({
              from: new Date(storedRange.from),
              to: new Date(storedRange.to),
            });
          }
        } catch {
          // Ignore parsing errors
        }
      }
      setIsHydrated(true);
    }
  }, []);

  // Persist to localStorage whenever period or customDateRange changes (client-only)
  useEffect(() => {
    if (isHydrated && typeof window !== 'undefined') {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          period,
          customDateRange: customDateRange
            ? { from: customDateRange.from.toISOString(), to: customDateRange.to.toISOString() }
            : undefined,
        })
      );
    }
  }, [period, customDateRange, isHydrated]);

  const handlePeriodChange = (value: string, customRange?: { from: Date; to: Date }) => {
    setPeriod(value);
    setCustomDateRange(customRange);
  };

  // Build query params based on period type (memoized to avoid refetchs/cache misses)
  const queryParams = useMemo(() => {
    const params: Record<string, string> = {};
    if (period === 'custom' && customDateRange) {
      params.startDate = customDateRange.from.toISOString().split('T')[0];
      params.endDate = customDateRange.to.toISOString().split('T')[0];
    } else {
      params.period = period;
    }

    if (selectedCampaigns.length > 0) {
      params.campaigns = selectedCampaigns.join(',');
    }

    return params;
  }, [period, customDateRange?.from, customDateRange?.to, selectedCampaigns.join(',')]);

  const { data: funnelData, isLoading, refetch, isRefetching } = useQuery<FunnelMetrics>({
    queryKey: ['/api/funnel/metrics', queryParams],
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
  });

  // Fetch available campaigns (support both string[] and object[] shapes)
  const { data: rawCampaigns = [] } = useQuery<any[]>({
    queryKey: ['/api/campaigns'],
    staleTime: 1000 * 60 * 10,
  });

  // Normalize campaigns to objects with `id` and `name` to avoid relying on raw shape
  const campaigns = useMemo(() => {
    return (rawCampaigns || []).map((c: any) => {
      if (typeof c === 'string') return { id: c, name: c };
      return {
        id: String(c.id ?? c.value ?? c.name ?? JSON.stringify(c)),
        name: String(c.name ?? c.label ?? c.id ?? JSON.stringify(c)),
      };
    });
  }, [rawCampaigns]);

  // Toggle campaign selection (enforce max 3 selections)
  const toggleCampaign = (campaign: string) => {
    setSelectedCampaigns(prev => {
      if (prev.includes(campaign)) return prev.filter(c => c !== campaign);
      if (prev.length >= 3) return prev; // ignore further additions
      return [...prev, campaign];
    });
  };

  // Clear all campaign filters
  const clearCampaigns = () => {
    setSelectedCampaigns([]);
  };

  const defaultMetrics: FunnelMetrics = {
    investimento: funnelData?.investimento || 0,
    alcance: funnelData?.alcance || 0,
    impressoes: funnelData?.impressoes || 0,
    frequencia: funnelData?.frequencia || 0,
    cpm: funnelData?.cpm || 0,
    cliques: funnelData?.cliques || 0,
    ctr: funnelData?.ctr || 0,
    cpc: funnelData?.cpc || 0,
    pageViews: funnelData?.pageViews || 0,
    connectRate: funnelData?.connectRate || 0,
    cplv: funnelData?.cplv || 0,
    checkouts: funnelData?.checkouts || 0,
    cpCheckout: funnelData?.cpCheckout || 0,
    vendas: funnelData?.vendas || 0,
    cac: funnelData?.cac || 0,
    convPaginaCheckout: funnelData?.convPaginaCheckout || 0,
    convVisitaVenda: funnelData?.convVisitaVenda || 0,
    convCheckoutVenda: funnelData?.convCheckoutVenda || 0,
  };

  const revenueTotal = (defaultMetrics.vendas || 0) * branding.unitPrice;
  const roas = defaultMetrics.investimento > 0 ? revenueTotal / defaultMetrics.investimento : 0;
  const ticketMedio = defaultMetrics.vendas > 0 ? revenueTotal / defaultMetrics.vendas : 0;

  if (isLoading) {
    return (
      <div className="space-y-6 p-6 bg-background min-h-screen">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-4 w-80" />
          </div>
          <Skeleton className="h-10 w-[200px]" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-[600px]" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 bg-background min-h-screen">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold tracking-tight text-foreground">
            {branding.appName}
          </h1>
          <p className="text-lg text-muted-foreground">
            {branding.appDescription}
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isRefetching}
            className="gap-2"
          >
            <RefreshCw className={cn("w-4 h-4", isRefetching && "animate-spin")} />
            Atualizar
          </Button>
          <DateRangePicker value={period} onChange={handlePeriodChange} customRange={customDateRange} />
          
          <Popover>
            <PopoverTrigger asChild>
              <Button 
                variant={selectedCampaigns.length > 0 ? "default" : "outline"} 
                size="sm"
                className="gap-2" 
                data-testid="button-campaign-filter"
              >
                <Filter className="w-4 h-4" />
                {selectedCampaigns.length > 0 
                  ? `${selectedCampaigns.length} Campanha${selectedCampaigns.length > 1 ? 's' : ''}`
                  : 'Campanhas'
                }
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="end">
              <div className="p-3 border-b">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">Filtrar por Campanhas</p>
                  {selectedCampaigns.length > 0 && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={clearCampaigns}
                      className="h-6 text-xs"
                      data-testid="button-clear-campaigns"
                    >
                      Limpar
                    </Button>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {selectedCampaigns.length === 0 
                    ? 'Selecione até 3 campanhas para comparar'
                    : `${selectedCampaigns.length} de 3 selecionadas`
                  }
                </p>
              </div>
              <div className="max-h-64 overflow-y-auto p-2">
                {campaigns.length === 0 ? (
                  <p className="text-sm text-muted-foreground p-4 text-center">
                    Nenhuma campanha disponível
                  </p>
                ) : (
                  campaigns.map(campaign => (
                    <div
                      key={campaign.id}
                      className="flex items-center space-x-2 p-2 rounded-md hover-elevate cursor-pointer"
                      onClick={() => selectedCampaigns.length < 3 || selectedCampaigns.includes(campaign.id) ? toggleCampaign(campaign.id) : null}
                      data-testid={`campaign-option-${campaign.id}`}
                    >
                      <Checkbox
                        checked={selectedCampaigns.includes(campaign.id)}
                        onCheckedChange={() => selectedCampaigns.length < 3 || selectedCampaigns.includes(campaign.id) ? toggleCampaign(campaign.id) : null}
                        disabled={selectedCampaigns.length >= 3 && !selectedCampaigns.includes(campaign.id)}
                      />
                      <label className="text-sm flex-1 cursor-pointer">
                        {campaign.name}
                      </label>
                    </div>
                  ))
                )}
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Selected campaigns badges */}
      {selectedCampaigns.length > 0 && (
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-sm text-muted-foreground">Campanhas selecionadas:</span>
          {selectedCampaigns.map(campaignId => {
            const campaignName = campaigns.find(c => c.id === campaignId)?.name ?? campaignId;
            return (
              <Badge
                key={campaignId}
                variant="secondary"
                className="text-xs gap-1"
                data-testid={`badge-campaign-${campaignId}`}
              >
                {campaignName}
                <X
                  className="w-3 h-3 cursor-pointer hover:text-destructive"
                  onClick={() => toggleCampaign(campaignId)}
                />
              </Badge>
            );
          })}
        </div>
      )}

      {/* KPI Cards */}
      <KPICards
        revenueTotal={revenueTotal}
        roas={roas}
        orders={defaultMetrics.vendas}
        ticketMedio={ticketMedio}
        cac={defaultMetrics.cac}
        convRate={defaultMetrics.convVisitaVenda}
      />

      {/* Funil de Conversão */}
      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">Funil de Conversão</CardTitle>
              <CardDescription className="text-base mt-1">
                Acompanhe a jornada do cliente desde o primeiro contato até a venda
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" className="gap-2">
              <Download className="w-4 h-4" />
              Exportar
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <ModernFunnel metrics={defaultMetrics} />
        </CardContent>
      </Card>

    </div>
  );
}


