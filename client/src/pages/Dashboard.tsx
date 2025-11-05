import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { KPICards } from '@/components/dashboard/KPICards';
import { ModernFunnel } from '@/components/funnel/ModernFunnel';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { Download, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { FunnelMetrics } from '@shared/schema';

const STORAGE_KEY = 'dashboard-date-filter';

export default function Dashboard() {
  // Initialize with default values (SSR-safe)
  const [period, setPeriod] = useState('30');
  const [customDateRange, setCustomDateRange] = useState<{ from: Date; to: Date } | undefined>();
  const [isHydrated, setIsHydrated] = useState(false);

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

  // Build query params based on period type
  const queryParams = customDateRange && period === 'custom'
    ? { startDate: customDateRange.from.toISOString().split('T')[0], endDate: customDateRange.to.toISOString().split('T')[0] }
    : { period };

  const { data: funnelData, isLoading, refetch, isRefetching, error } = useQuery<FunnelMetrics>({
    queryKey: ['/api/funnel/metrics', queryParams],
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
  });

  // Debug logs
  if (typeof window !== 'undefined') {
    console.log('Dashboard - isLoading:', isLoading);
    console.log('Dashboard - funnelData:', funnelData);
    console.log('Dashboard - error:', error);
    console.log('Dashboard - queryParams:', queryParams);
  }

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

  const revenueTotal = (defaultMetrics.vendas || 0) * 289.90;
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
            Dashboard ARVEN
          </h1>
          <p className="text-lg text-muted-foreground">
            Acompanhe a performance das suas campanhas em tempo real
          </p>
        </div>
        <div className="flex items-center gap-3">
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
        </div>
      </div>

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

function cn(...args: any[]) {
  return args.filter(Boolean).join(' ');
}
