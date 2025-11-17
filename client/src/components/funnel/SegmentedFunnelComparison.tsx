import { useState, useMemo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { GitCompare, Calendar, Filter, X } from 'lucide-react';
import type { SegmentedFunnelResponse, SegmentedFunnelMetrics } from '@shared/schema';

interface SegmentedFunnelComparisonProps {
  period: string;
  customDateRange?: { from: Date; to: Date };
}

export function SegmentedFunnelComparison({ period, customDateRange }: SegmentedFunnelComparisonProps) {
  const [groupBy, setGroupBy] = useState<'platform' | 'campaign'>('platform');
  const [selectedSegments, setSelectedSegments] = useState<string[]>([]);

  // Build query params (memoized) to avoid unnecessary refetches
  const queryParams = useMemo(() => {
    const params: Record<string, string> = { groupBy };
    if (customDateRange) {
      params.startDate = customDateRange.from.toISOString().split('T')[0];
      params.endDate = customDateRange.to.toISOString().split('T')[0];
    } else {
      params.period = period;
    }
    return params;
  }, [period, customDateRange?.from, customDateRange?.to, groupBy]);

  const { data: segmentedData, isLoading } = useQuery<SegmentedFunnelResponse>({
    queryKey: ['/api/funnel/segmented', queryParams],
  });

  // Get all available segments
  const availableSegments = useMemo(() => {
    return (segmentedData?.segments || []).map(s => s.segmentKey);
  }, [segmentedData]);

  // Auto-select all segments when data loads or groupBy changes
  useEffect(() => {
    if (availableSegments.length > 0 && selectedSegments.length === 0) {
      setSelectedSegments(availableSegments);
    }
  }, [availableSegments, selectedSegments.length]);

  // Filter segments based on selection
  const filteredSegments = useMemo(() => {
    if (!segmentedData) return [];
    if (selectedSegments.length === 0) return segmentedData.segments;
    return segmentedData.segments.filter(s => selectedSegments.includes(s.segmentKey));
  }, [segmentedData, selectedSegments]);

  const toggleSegment = (segmentKey: string) => {
    setSelectedSegments(prev => {
      if (prev.includes(segmentKey)) {
        // Don't allow deselecting all
        if (prev.length === 1) return prev;
        return prev.filter(k => k !== segmentKey);
      }
      return [...prev, segmentKey];
    });
  };

  const selectAll = () => {
    setSelectedSegments(availableSegments);
  };

  const clearAll = () => {
    // Keep at least one selected
    if (availableSegments.length > 0) {
      setSelectedSegments([availableSegments[0]]);
    }
  };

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

  const formatPercent = (value: number) => {
    return `${value.toFixed(2)}%`;
  };

  const MetricRow = ({ label, getValue, isHighlighted = false }: { 
    label: string; 
    getValue: (seg: SegmentedFunnelMetrics) => string | number; 
    isHighlighted?: boolean;
  }) => (
    <tr className={`border-b border-border/50 ${isHighlighted ? 'bg-primary/5' : ''}`}>
      <td className="py-3 px-4 text-sm font-medium text-muted-foreground">{label}</td>
      {filteredSegments.map(segment => (
        <td key={segment.segmentKey} className="py-3 px-4 text-center">
          <span className={`text-sm font-semibold tabular-nums ${isHighlighted ? 'text-primary' : ''}`}>
            {getValue(segment)}
          </span>
        </td>
      ))}
    </tr>
  );

  if (isLoading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-muted-foreground">Carregando comparação...</p>
          </div>
        </div>
      </Card>
    );
  }

  if (filteredSegments.length === 0) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center text-muted-foreground">
            <GitCompare className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Nenhum dado disponível para comparação</p>
            <p className="text-xs mt-2">Importe dados de custos para visualizar comparações</p>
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
            <GitCompare className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Comparação de Funil</h3>
            <p className="text-sm text-muted-foreground">
              Análise comparativa por {groupBy === 'platform' ? 'plataforma' : 'campanha'}
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <Select value={groupBy} onValueChange={(val) => { setGroupBy(val as any); setSelectedSegments([]); }}>
              <SelectTrigger className="w-[160px]" data-testid="select-groupby">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="platform">Por Plataforma</SelectItem>
                <SelectItem value="campaign">Por Campanha</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Segment Filter */}
          {availableSegments.length > 0 && (
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2" data-testid="button-filter-segments">
                  <Filter className="w-4 h-4" />
                  Filtrar ({selectedSegments.length}/{availableSegments.length})
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64" align="end">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold">
                      Selecionar {groupBy === 'platform' ? 'Plataformas' : 'Campanhas'}
                    </p>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" onClick={selectAll} className="h-7 text-xs">
                        Todas
                      </Button>
                      <Button variant="ghost" size="sm" onClick={clearAll} className="h-7 text-xs">
                        Limpar
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {(segmentedData?.segments || []).map(segment => (
                      <div key={segment.segmentKey} className="flex items-center space-x-2">
                        <Checkbox
                          id={`segment-${segment.segmentKey}`}
                          checked={selectedSegments.includes(segment.segmentKey)}
                          onCheckedChange={() => toggleSegment(segment.segmentKey)}
                          data-testid={`checkbox-segment-${segment.segmentKey}`}
                        />
                        <label
                          htmlFor={`segment-${segment.segmentKey}`}
                          className="text-sm capitalize cursor-pointer flex-1"
                        >
                          {segment.segmentName}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          )}
        </div>
      </div>

      {/* Comparison Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b-2 border-border">
              <th className="py-3 px-4 text-left text-sm font-semibold text-muted-foreground">Métrica</th>
              {filteredSegments.map(segment => (
                <th key={segment.segmentKey} className="py-3 px-4 text-center text-sm font-semibold">
                  <div className="flex flex-col items-center gap-1">
                    <span className="capitalize">{segment.segmentName}</span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* TOPO DO FUNIL */}
            <tr className="bg-muted/30">
              <td colSpan={filteredSegments.length + 1} className="py-2 px-4 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Topo do Funil
              </td>
            </tr>
            <MetricRow label="Investimento" getValue={(s) => formatCurrency(s.investimento)} isHighlighted />
            <MetricRow label="Alcance" getValue={(s) => formatNumber(s.alcance)} />
            <MetricRow label="Impressões" getValue={(s) => formatNumber(s.impressoes)} />
            <MetricRow label="Frequência" getValue={(s) => s.frequencia.toFixed(2)} />
            <MetricRow label="CPM" getValue={(s) => formatCurrency(s.cpm)} />

            {/* MEIO DO FUNIL */}
            <tr className="bg-muted/30">
              <td colSpan={filteredSegments.length + 1} className="py-2 px-4 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Meio do Funil
              </td>
            </tr>
            <MetricRow label="Cliques" getValue={(s) => formatNumber(s.cliques)} />
            <MetricRow label="CTR" getValue={(s) => formatPercent(s.ctr)} />
            <MetricRow label="CPC" getValue={(s) => formatCurrency(s.cpc)} />
            <MetricRow label="Page Views" getValue={(s) => formatNumber(s.pageViews)} />
            <MetricRow label="Connect Rate" getValue={(s) => formatPercent(s.connectRate)} />
            <MetricRow label="CPLV" getValue={(s) => formatCurrency(s.cplv)} />

            {/* FUNDO DO FUNIL */}
            <tr className="bg-muted/30">
              <td colSpan={filteredSegments.length + 1} className="py-2 px-4 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Fundo do Funil
              </td>
            </tr>
            <MetricRow label="Checkouts" getValue={(s) => formatNumber(s.checkouts)} />
            <MetricRow label="CP Checkout" getValue={(s) => formatCurrency(s.cpCheckout)} />
            <MetricRow label="Vendas" getValue={(s) => formatNumber(s.vendas)} isHighlighted />
            <MetricRow label="CAC" getValue={(s) => formatCurrency(s.cac)} />

            {/* CONVERSÕES */}
            <tr className="bg-muted/30">
              <td colSpan={filteredSegments.length + 1} className="py-2 px-4 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Taxas de Conversão
              </td>
            </tr>
            <MetricRow label="Página → Checkout" getValue={(s) => formatPercent(s.convPaginaCheckout)} />
            <MetricRow label="Visita → Venda" getValue={(s) => formatPercent(s.convVisitaVenda)} isHighlighted />
            <MetricRow label="Checkout → Venda" getValue={(s) => formatPercent(s.convCheckoutVenda)} />
          </tbody>
        </table>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        {filteredSegments.map(segment => {
          const roas = segment.investimento > 0 
            ? (segment.receita / segment.investimento) 
            : 0;

          return (
            <Card key={segment.segmentKey} className="p-4 bg-muted/30">
              <h4 className="font-semibold capitalize mb-3">{segment.segmentName}</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">ROAS</span>
                  <span className="text-lg font-bold text-primary tabular-nums">
                    {roas.toFixed(2)}x
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Receita</span>
                  <span className="text-sm font-semibold tabular-nums">
                    {formatCurrency(segment.receita)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Investimento</span>
                  <span className="text-sm font-semibold tabular-nums">
                    {formatCurrency(segment.investimento)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Vendas</span>
                  <span className="text-sm font-semibold tabular-nums">
                    {formatNumber(segment.vendas)}
                  </span>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </Card>
  );
}
