import { memo } from 'react';
import type { FunnelMetrics } from '@shared/schema';

interface ModernFunnelProps {
  metrics: FunnelMetrics;
}

export const ModernFunnel = memo(function ModernFunnel({ metrics }: ModernFunnelProps) {
  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('pt-BR').format(Math.round(num));
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
    }).format(value);
  };

  const formatPercent = (value: number) => {
    return `${value.toFixed(2)}%`;
  };

  // Calcula métricas adicionais
  const connectRate = metrics.cliques > 0 && metrics.pageViews > 0
    ? (metrics.pageViews / metrics.cliques) * 100
    : 0;

  const cpCheckout = metrics.checkouts > 0
    ? metrics.investimento / metrics.checkouts
    : 0;

  const cplv = metrics.pageViews > 0
    ? metrics.investimento / metrics.pageViews
    : 0;

  const convCheckoutVenda = metrics.checkouts > 0
    ? (metrics.vendas / metrics.checkouts) * 100
    : 0;

  // Estágios do funil com larguras progressivamente menores (cone)
  const stages = [
    { label: 'Investimento', value: formatCurrency(metrics.investimento), width: 100 },
    { label: 'Alcance', value: formatNumber(metrics.alcance), width: 88 },
    { label: 'Impressões', value: formatNumber(metrics.impressoes), width: 76 },
    { label: 'Cliques', value: formatNumber(metrics.cliques), width: 64 },
    { label: 'Page Views', value: formatNumber(metrics.pageViews), width: 52 },
    { label: 'Checkouts', value: formatNumber(metrics.checkouts), width: 40 },
  ];

  return (
    <div className="py-8">
      {/* Container principal do funil */}
      <div className="relative max-w-6xl mx-auto">
        {/* Grid com 3 colunas: métricas esquerda | funil | métricas direita */}
        <div className="grid grid-cols-[1.2fr_2fr_1.2fr] gap-12 items-start">
          
          {/* Métricas Lado Esquerdo */}
          <div className="space-y-12 pt-16">
            <div className="text-center" data-testid="metric-frequencia">
              <div className="text-sm font-medium text-muted-foreground mb-2">Frequência</div>
              <div className="text-3xl font-bold text-foreground">{metrics.frequencia.toFixed(2)}</div>
            </div>
            
            <div className="text-center" data-testid="metric-ctr">
              <div className="text-sm font-medium text-muted-foreground mb-2">CTR</div>
              <div className="text-3xl font-bold text-foreground">{formatPercent(metrics.ctr)}</div>
            </div>
            
            <div className="text-center" data-testid="metric-connect-rate">
              <div className="text-sm font-medium text-muted-foreground mb-2">Connect Rate</div>
              <div className="text-3xl font-bold text-foreground">{formatPercent(connectRate)}</div>
            </div>
            
            <div className="text-center" data-testid="metric-conv-checkout">
              <div className="text-sm font-medium text-muted-foreground mb-2">Conv. Pág x Checkout</div>
              <div className="text-3xl font-bold text-foreground">{formatPercent(metrics.convPaginaCheckout)}</div>
            </div>
          </div>

          {/* Funil Central - Formato Cone */}
          <div className="flex flex-col items-center gap-0.5">
            {stages.map((stage, index) => {
              // Calcula o ângulo para criar efeito de cone
              const prevWidth = index > 0 ? stages[index - 1].width : 100;
              const widthDiff = prevWidth - stage.width;
              const sideAngle = widthDiff / 2;
              
              return (
                <div
                  key={stage.label}
                  className="relative w-full flex justify-center"
                  data-testid={`funnel-stage-${stage.label.toLowerCase().replace(/\s/g, '-')}`}
                >
                  <div
                    className="relative"
                    style={{
                      width: `${stage.width}%`,
                      clipPath: `polygon(${sideAngle}% 0%, ${100 - sideAngle}% 0%, 100% 100%, 0% 100%)`,
                    }}
                  >
                    <div 
                      className="py-8 px-6 text-center border-2 border-white/20"
                      style={{ 
                        backgroundColor: '#7c3aed',
                      }}
                    >
                      <div className="text-sm font-semibold text-white/90 mb-2 uppercase tracking-wide">
                        {stage.label}
                      </div>
                      <div className="text-2xl font-bold tabular-nums text-white">
                        {stage.value}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Métricas Lado Direito */}
          <div className="space-y-12 pt-16">
            <div className="text-center" data-testid="metric-cpm">
              <div className="text-sm font-medium text-muted-foreground mb-2">CPM</div>
              <div className="text-3xl font-bold text-foreground">{formatCurrency(metrics.cpm)}</div>
            </div>
            
            <div className="text-center" data-testid="metric-cpc">
              <div className="text-sm font-medium text-muted-foreground mb-2">CPC</div>
              <div className="text-3xl font-bold text-foreground">{formatCurrency(metrics.cpc)}</div>
            </div>
            
            <div className="text-center" data-testid="metric-cplv">
              <div className="text-sm font-medium text-muted-foreground mb-2">CPLV</div>
              <div className="text-3xl font-bold text-foreground">{formatCurrency(cplv)}</div>
            </div>
            
            <div className="text-center" data-testid="metric-cp-checkout">
              <div className="text-sm font-medium text-muted-foreground mb-2">CP Checkout</div>
              <div className="text-3xl font-bold text-foreground">{formatCurrency(cpCheckout)}</div>
            </div>
          </div>
        </div>

        {/* Métricas Inferiores */}
        <div className="mt-12 grid grid-cols-4 gap-8 max-w-5xl mx-auto">
          <div className="text-center" data-testid="metric-conv-visita-venda">
            <div className="text-sm font-medium text-muted-foreground mb-2">Conv. Vis. x Venda</div>
            <div className="text-3xl font-bold text-foreground">{formatPercent(metrics.convVisitaVenda)}</div>
          </div>
          
          <div className="text-center" data-testid="metric-conv-checkout-venda">
            <div className="text-sm font-medium text-muted-foreground mb-2">Conv. Check. x Venda</div>
            <div className="text-3xl font-bold text-foreground">{formatPercent(convCheckoutVenda)}</div>
          </div>
          
          <div className="text-center" data-testid="metric-vendas">
            <div className="text-sm font-medium text-muted-foreground mb-2">Vendas</div>
            <div className="text-3xl font-bold text-foreground">{formatNumber(metrics.vendas)}</div>
          </div>
          
          <div className="text-center" data-testid="metric-cac">
            <div className="text-sm font-medium text-muted-foreground mb-2">CAC</div>
            <div className="text-3xl font-bold text-foreground">{formatCurrency(metrics.cac)}</div>
          </div>
        </div>
      </div>
    </div>
  );
});
