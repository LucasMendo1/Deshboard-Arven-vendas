import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp, Calendar, BarChart3 } from 'lucide-react';
import type { TrendsResponse } from '@shared/schema';

const metricOptions = [
  { value: 'receita', label: 'Receita', color: 'hsl(var(--primary))' },
  { value: 'investimento', label: 'Investimento', color: 'hsl(var(--destructive))' },
  { value: 'roas', label: 'ROAS', color: 'hsl(var(--secondary))' },
  { value: 'vendas', label: 'Vendas', color: 'hsl(var(--accent))' },
  { value: 'impressoes', label: 'Impressões', color: 'hsl(var(--primary))' },
  { value: 'cliques', label: 'Cliques', color: 'hsl(var(--secondary))' },
  { value: 'pageViews', label: 'Page Views', color: 'hsl(var(--accent))' },
  { value: 'checkouts', label: 'Checkouts', color: 'hsl(var(--secondary))' },
  { value: 'ctr', label: 'CTR (%)', color: 'hsl(var(--primary))' },
  { value: 'conversaoFinal', label: 'Conv. Final (%)', color: 'hsl(var(--accent))' },
];

interface TrendsChartProps {
  period: string;
}

export function TrendsChart({ period }: TrendsChartProps) {
  const [granularity, setGranularity] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>(['receita', 'investimento', 'roas']);

  const { data: trendsData, isLoading } = useQuery<TrendsResponse>({
    queryKey: ['/api/analytics/trends', { period, granularity }],
  });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
    }).format(value);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('pt-BR').format(value);
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    if (granularity === 'monthly') {
      const [year, month] = dateStr.split('-');
      return `${month}/${year}`;
    }
    const date = new Date(dateStr);
    return date.toLocaleDateString('pt-BR', { 
      day: '2-digit', 
      month: '2-digit',
      ...(granularity === 'weekly' ? { year: '2-digit' } : {})
    });
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload || !payload.length) return null;

    return (
      <div className="bg-background/95 backdrop-blur border border-border rounded-lg p-3 shadow-lg">
        <p className="font-medium text-sm mb-2">{formatDate(label)}</p>
        {payload.map((entry: any) => {
          const metric = metricOptions.find(m => m.value === entry.dataKey);
          const isCurrency = ['receita', 'investimento'].includes(entry.dataKey);
          const isPercent = ['roas', 'ctr', 'conversaoFinal'].includes(entry.dataKey);
          
          let formattedValue = formatNumber(entry.value);
          if (isCurrency) formattedValue = formatCurrency(entry.value);
          else if (isPercent && entry.dataKey === 'roas') formattedValue = `${entry.value.toFixed(2)}x`;
          else if (isPercent) formattedValue = `${entry.value.toFixed(2)}%`;

          return (
            <div key={entry.dataKey} className="flex items-center gap-2 text-xs">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-muted-foreground">{metric?.label}:</span>
              <span className="font-semibold tabular-nums">{formattedValue}</span>
            </div>
          );
        })}
      </div>
    );
  };

  const toggleMetric = (metric: string) => {
    setSelectedMetrics(prev => {
      if (prev.includes(metric)) {
        if (prev.length === 1) return prev; // Keep at least one
        return prev.filter(m => m !== metric);
      }
      if (prev.length >= 4) return prev; // Max 4 metrics
      return [...prev, metric];
    });
  };

  if (isLoading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-muted-foreground">Carregando tendências...</p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-6 flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Análise Temporal</h3>
            <p className="text-sm text-muted-foreground">
              Evolução das métricas ao longo do tempo
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <Select value={granularity} onValueChange={(val) => setGranularity(val as any)}>
              <SelectTrigger className="w-[140px]" data-testid="select-granularity">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">Diário</SelectItem>
                <SelectItem value="weekly">Semanal</SelectItem>
                <SelectItem value="monthly">Mensal</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Metric Selector Pills */}
      <div className="flex flex-wrap gap-2 mb-6">
        <div className="flex items-center gap-2 text-xs text-muted-foreground mr-2">
          <BarChart3 className="w-4 h-4" />
          <span>Métricas:</span>
        </div>
        {metricOptions.map(metric => (
          <button
            key={metric.value}
            onClick={() => toggleMetric(metric.value)}
            className={`
              px-3 py-1.5 rounded-full text-xs font-medium transition-all
              ${selectedMetrics.includes(metric.value)
                ? 'bg-primary/20 text-primary border-2 border-primary/40'
                : 'bg-muted/50 text-muted-foreground border-2 border-transparent hover-elevate'
              }
            `}
            data-testid={`metric-${metric.value}`}
          >
            <div className="flex items-center gap-1.5">
              <div 
                className="w-2 h-2 rounded-full" 
                style={{ backgroundColor: selectedMetrics.includes(metric.value) ? metric.color : 'currentColor' }} 
              />
              {metric.label}
            </div>
          </button>
        ))}
      </div>

      {/* Chart */}
      <div className="h-80">
        {trendsData && trendsData.data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendsData.data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
              <XAxis 
                dataKey="date" 
                tickFormatter={formatDate}
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                wrapperStyle={{ fontSize: '12px' }}
                formatter={(value) => metricOptions.find(m => m.value === value)?.label || value}
              />
              {selectedMetrics.map(metric => {
                const config = metricOptions.find(m => m.value === metric);
                return (
                  <Line
                    key={metric}
                    type="monotone"
                    dataKey={metric}
                    stroke={config?.color}
                    strokeWidth={2}
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                );
              })}
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Nenhum dado disponível para o período selecionado</p>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
