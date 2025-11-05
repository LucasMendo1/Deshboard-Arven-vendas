import { Card } from '@/components/ui/card';
import type { FunnelMetrics } from '@shared/schema';
import { TrendingUp, ArrowDown } from 'lucide-react';

interface FunnelVisualizationProps {
  metrics: FunnelMetrics;
}

export function FunnelVisualization({ metrics }: FunnelVisualizationProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('pt-BR').format(value);
  };

  const formatPercent = (value: number) => {
    return `${value.toFixed(2)}%`;
  };

  return (
    <div className="space-y-8">
      {/* Funil Visual */}
      <Card className="p-8">
        <div className="relative">
          {/* TOPO DO FUNIL */}
          <div className="mb-6">
            <div 
              className="relative p-8 rounded-lg bg-primary"
              style={{
                clipPath: 'polygon(0 0, 100% 0, 95% 100%, 5% 100%)',
              }}
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-primary-foreground">
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-wider opacity-90 font-medium">Investimento</p>
                  <p className="text-3xl font-bold tabular-nums">{formatCurrency(metrics.investimento)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-wider opacity-90 font-medium">Alcance</p>
                  <p className="text-3xl font-bold tabular-nums">{formatNumber(metrics.alcance)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-wider opacity-90 font-medium">Impressões</p>
                  <p className="text-3xl font-bold tabular-nums">{formatNumber(metrics.impressoes)}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 text-primary-foreground/90">
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-wider opacity-80 font-medium">Frequência</p>
                  <p className="text-xl font-semibold tabular-nums">{metrics.frequencia.toFixed(2)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-wider opacity-80 font-medium">CPM</p>
                  <p className="text-xl font-semibold tabular-nums">{formatCurrency(metrics.cpm)}</p>
                </div>
              </div>
            </div>

            {/* Seta de transição */}
            <div className="flex justify-center my-4">
              <ArrowDown className="w-6 h-6 text-primary animate-pulse" />
            </div>
          </div>

          {/* MEIO DO FUNIL */}
          <div className="mb-6">
            <div 
              className="relative p-8 rounded-lg bg-secondary opacity-85"
              style={{
                clipPath: 'polygon(5% 0, 95% 0, 90% 100%, 10% 100%)',
              }}
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-secondary-foreground">
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-wider opacity-90 font-medium">Cliques</p>
                  <p className="text-3xl font-bold tabular-nums">{formatNumber(metrics.cliques)}</p>
                  <p className="text-xs opacity-75">CTR: {formatPercent(metrics.ctr)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-wider opacity-90 font-medium">CPC</p>
                  <p className="text-3xl font-bold tabular-nums">{formatCurrency(metrics.cpc)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-wider opacity-90 font-medium">Page Views</p>
                  <p className="text-3xl font-bold tabular-nums">{formatNumber(metrics.pageViews)}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 text-secondary-foreground/90">
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-wider opacity-80 font-medium">Connect Rate</p>
                  <p className="text-xl font-semibold tabular-nums">{formatPercent(metrics.connectRate)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-wider opacity-80 font-medium">CPLV</p>
                  <p className="text-xl font-semibold tabular-nums">{formatCurrency(metrics.cplv)}</p>
                </div>
              </div>
            </div>

            {/* Seta de transição */}
            <div className="flex justify-center my-4">
              <ArrowDown className="w-6 h-6 text-secondary animate-pulse" />
            </div>
          </div>

          {/* FUNDO DO FUNIL */}
          <div>
            <div 
              className="relative p-8 rounded-lg bg-accent opacity-70"
              style={{
                clipPath: 'polygon(10% 0, 90% 0, 85% 100%, 15% 100%)',
              }}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-accent-foreground">
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-wider opacity-90 font-medium">Checkouts</p>
                  <p className="text-3xl font-bold tabular-nums">{formatNumber(metrics.checkouts)}</p>
                  <p className="text-xs opacity-75">CP Checkout: {formatCurrency(metrics.cpCheckout)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-wider opacity-90 font-medium">Vendas</p>
                  <p className="text-3xl font-bold tabular-nums">{formatNumber(metrics.vendas)}</p>
                  <p className="text-xs opacity-75">CAC: {formatCurrency(metrics.cac)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Conversões */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 bg-secondary/10">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground font-medium">Conv. Página → Checkout</p>
              <p className="text-4xl font-bold tabular-nums text-secondary mt-2">{formatPercent(metrics.convPaginaCheckout)}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-secondary/50" />
          </div>
          <p className="text-xs text-muted-foreground">Quantos visitantes iniciam checkout</p>
        </Card>

        <Card className="p-6 bg-accent/10">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground font-medium">Conv. Visita → Venda</p>
              <p className="text-4xl font-bold tabular-nums text-accent mt-2">{formatPercent(metrics.convVisitaVenda)}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-accent/50" />
          </div>
          <p className="text-xs text-muted-foreground">Taxa de conversão final do funil</p>
        </Card>

        <Card className="p-6 bg-primary/10">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground font-medium">Conv. Checkout → Venda</p>
              <p className="text-4xl font-bold tabular-nums text-primary mt-2">{formatPercent(metrics.convCheckoutVenda)}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-primary/50" />
          </div>
          <p className="text-xs text-muted-foreground">Taxa de conclusão do checkout</p>
        </Card>
      </div>
    </div>
  );
}
