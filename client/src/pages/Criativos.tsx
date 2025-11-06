import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Image,
  TrendingUp,
  TrendingDown,
  Search,
  Eye,
  MousePointer,
  DollarSign,
  Target,
  BarChart3,
  Award,
  Trophy,
  Calendar as CalendarIcon,
  Share2,
  Filter,
  X,
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { DateRange } from 'react-day-picker';

interface Creative {
  id: string;
  name: string;
  type: 'image' | 'video' | 'carousel' | 'share';
  campaign: string;
  impressions: number;
  reach: number;
  clicks: number;
  spend: number;
  conversions: number;
  ctr: number;
  cpc: number;
  cpm: number;
  cvr: number;
  cac: number;
  frequency: number;
  status: 'active' | 'paused' | 'archived';
}

// Mock data removed - now using real API data
const _removedMockCreatives: Creative[] = [
  {
    id: 'CRE-001',
    name: 'Imagem Produto Premium - Variação A',
    type: 'image',
    campaign: 'Black Friday 2024',
    impressions: 45200,
    reach: 32400,
    clicks: 1356,
    spend: 542.50,
    conversions: 23,
    ctr: 3.0,
    cpc: 0.40,
    cpm: 12.00,
    cvr: 1.7,
    cac: 23.59,
    frequency: 1.39,
    status: 'active',
  },
  {
    id: 'CRE-002',
    name: 'Vídeo Testemunho Cliente',
    type: 'video',
    campaign: 'Campanha Natal',
    impressions: 38900,
    reach: 28100,
    clicks: 894,
    spend: 445.20,
    conversions: 18,
    ctr: 2.3,
    cpc: 0.50,
    cpm: 11.45,
    cvr: 2.0,
    cac: 24.73,
    frequency: 1.38,
    status: 'active',
  },
  {
    id: 'CRE-003',
    name: 'Carousel Benefícios - 5 Cards',
    type: 'carousel',
    campaign: 'Lançamento Produto',
    impressions: 52100,
    reach: 38200,
    clicks: 2084,
    spend: 625.20,
    conversions: 31,
    ctr: 4.0,
    cpc: 0.30,
    cpm: 12.00,
    cvr: 1.5,
    cac: 20.17,
    frequency: 1.36,
    status: 'active',
  },
  {
    id: 'CRE-004',
    name: 'Imagem Desconto 30%',
    type: 'image',
    campaign: 'Black Friday 2024',
    impressions: 28400,
    reach: 21800,
    clicks: 568,
    spend: 284.00,
    conversions: 8,
    ctr: 2.0,
    cpc: 0.50,
    cpm: 10.00,
    cvr: 1.4,
    cac: 35.50,
    frequency: 1.30,
    status: 'paused',
  },
  {
    id: 'CRE-005',
    name: 'Vídeo Demonstração Produto',
    type: 'video',
    campaign: 'Lançamento Produto',
    impressions: 41200,
    reach: 29800,
    clicks: 1236,
    spend: 494.40,
    conversions: 27,
    ctr: 3.0,
    cpc: 0.40,
    cpm: 12.00,
    cvr: 2.2,
    cac: 18.31,
    frequency: 1.38,
    status: 'active',
  },
  {
    id: 'CRE-006',
    name: 'Carousel Depoimentos - 3 Cards',
    type: 'carousel',
    campaign: 'Campanha Natal',
    impressions: 36700,
    reach: 27100,
    clicks: 1468,
    spend: 440.40,
    conversions: 22,
    ctr: 4.0,
    cpc: 0.30,
    cpm: 12.00,
    cvr: 1.5,
    cac: 20.02,
    frequency: 1.35,
    status: 'active',
  },
  {
    id: 'CRE-007',
    name: 'Imagem Oferta Relâmpago',
    type: 'image',
    campaign: 'Black Friday 2024',
    impressions: 31200,
    reach: 23800,
    clicks: 936,
    spend: 374.40,
    conversions: 16,
    ctr: 3.0,
    cpc: 0.40,
    cpm: 12.00,
    cvr: 1.7,
    cac: 23.40,
    frequency: 1.31,
    status: 'active',
  },
  {
    id: 'CRE-008',
    name: 'Vídeo Unboxing Produto',
    type: 'video',
    campaign: 'Lançamento Produto',
    impressions: 29800,
    reach: 21600,
    clicks: 686,
    spend: 343.00,
    conversions: 14,
    ctr: 2.3,
    cpc: 0.50,
    cpm: 11.50,
    cvr: 2.0,
    cac: 24.50,
    frequency: 1.38,
    status: 'active',
  },
  {
    id: 'CRE-009',
    name: 'Carousel Antes e Depois',
    type: 'carousel',
    campaign: 'Campanha Natal',
    impressions: 44300,
    reach: 32400,
    clicks: 1772,
    spend: 531.60,
    conversions: 26,
    ctr: 4.0,
    cpc: 0.30,
    cpm: 12.00,
    cvr: 1.5,
    cac: 20.45,
    frequency: 1.37,
    status: 'active',
  },
  {
    id: 'CRE-010',
    name: 'Imagem Frete Grátis',
    type: 'image',
    campaign: 'Black Friday 2024',
    impressions: 27600,
    reach: 21100,
    clicks: 828,
    spend: 331.20,
    conversions: 14,
    ctr: 3.0,
    cpc: 0.40,
    cpm: 12.00,
    cvr: 1.7,
    cac: 23.66,
    frequency: 1.31,
    status: 'active',
  },
  {
    id: 'CRE-011',
    name: 'Vídeo Tutorial Uso',
    type: 'video',
    campaign: 'Lançamento Produto',
    impressions: 33400,
    reach: 24200,
    clicks: 768,
    spend: 384.00,
    conversions: 11,
    ctr: 2.3,
    cpc: 0.50,
    cpm: 11.50,
    cvr: 1.4,
    cac: 34.91,
    frequency: 1.38,
    status: 'paused',
  },
  {
    id: 'CRE-012',
    name: 'Imagem Combo Promocional',
    type: 'image',
    campaign: 'Black Friday 2024',
    impressions: 39100,
    reach: 28100,
    clicks: 1173,
    spend: 469.20,
    conversions: 19,
    ctr: 3.0,
    cpc: 0.40,
    cpm: 12.00,
    cvr: 1.6,
    cac: 24.69,
    frequency: 1.39,
    status: 'active',
  },
];

export default function Criativos() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [periodFilter, setPeriodFilter] = useState<string>('30');
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [selectedCreative, setSelectedCreative] = useState<Creative | null>(null);
  const [selectedCampaigns, setSelectedCampaigns] = useState<string[]>([]);

  // Calculate date range based on period filter
  const getDateRange = () => {
    if (periodFilter === 'custom' && dateRange?.from && dateRange?.to) {
      return {
        from: format(new Date(dateRange.from), 'yyyy-MM-dd'),
        to: format(new Date(dateRange.to), 'yyyy-MM-dd'),
      };
    }
    
    const today = new Date();
    const daysAgo = parseInt(periodFilter) || 30; // Default to 30 if NaN
    const fromDate = new Date(today);
    fromDate.setDate(fromDate.getDate() - daysAgo);
    
    return {
      from: format(fromDate, 'yyyy-MM-dd'),
      to: format(today, 'yyyy-MM-dd'),
    };
  };

  const { from, to } = getDateRange();

  // Fetch creatives from API with date filters
  const { data: creativesData, isLoading } = useQuery<Creative[]>({
    queryKey: ['/api/creatives', { from, to }],
  });

  const creatives = creativesData || [];

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('pt-BR').format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(2)}%`;
  };

  const formatDecimal = (value: number, decimals: number = 2) => {
    return value.toFixed(decimals);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'image':
        return <Image className="w-3.5 h-3.5" />;
      case 'video':
        return <BarChart3 className="w-3.5 h-3.5" />;
      case 'carousel':
        return <Target className="w-3.5 h-3.5" />;
      case 'share':
        return <Share2 className="w-3.5 h-3.5" />;
      default:
        return <Image className="w-3.5 h-3.5" />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'image':
        return 'Imagem';
      case 'video':
        return 'Vídeo';
      case 'carousel':
        return 'Carrossel';
      case 'share':
        return 'Share';
      default:
        return type;
    }
  };

  const getStatusVariant = (status: string): "default" | "secondary" | "outline" => {
    switch (status) {
      case 'active':
        return 'default';
      case 'paused':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const getPerformanceIndicator = (cac: number) => {
    if (cac <= 20.0) {
      return <TrendingUp className="w-3.5 h-3.5 text-primary" />;
    } else if (cac <= 30.0) {
      return <TrendingUp className="w-3.5 h-3.5 text-muted-foreground" />;
    } else {
      return <TrendingDown className="w-3.5 h-3.5 text-destructive" />;
    }
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) return <Trophy className="w-3.5 h-3.5 text-yellow-500" />;
    if (rank === 2) return <Award className="w-3.5 h-3.5 text-slate-400" />;
    if (rank === 3) return <Award className="w-3.5 h-3.5 text-amber-600" />;
    return null;
  };

  // Get unique campaigns
  const uniqueCampaigns = Array.from(new Set(creatives.map(c => c.campaign))).sort();

  // Toggle campaign selection
  const toggleCampaign = (campaign: string) => {
    setSelectedCampaigns(prev => 
      prev.includes(campaign) 
        ? prev.filter(c => c !== campaign)
        : [...prev, campaign]
    );
  };

  // Clear all campaign filters
  const clearCampaigns = () => {
    setSelectedCampaigns([]);
  };

  const filteredCreatives = creatives.filter(creative => {
    if (searchQuery && !creative.name.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    if (statusFilter !== 'all' && creative.status !== statusFilter) {
      return false;
    }
    if (typeFilter !== 'all' && creative.type !== typeFilter) {
      return false;
    }
    if (selectedCampaigns.length > 0 && !selectedCampaigns.includes(creative.campaign)) {
      return false;
    }
    return true;
  });

  // Use selected creative metrics if one is selected, otherwise use aggregated metrics
  const displayMetrics = selectedCreative ? {
    impressions: selectedCreative.impressions,
    reach: selectedCreative.reach,
    clicks: selectedCreative.clicks,
    spend: selectedCreative.spend,
    conversions: selectedCreative.conversions,
    ctr: selectedCreative.ctr,
    cac: selectedCreative.cac,
    frequency: selectedCreative.frequency,
  } : {
    impressions: filteredCreatives.reduce((sum, c) => sum + c.impressions, 0),
    reach: filteredCreatives.reduce((sum, c) => sum + c.reach, 0),
    clicks: filteredCreatives.reduce((sum, c) => sum + c.clicks, 0),
    spend: filteredCreatives.reduce((sum, c) => sum + c.spend, 0),
    conversions: filteredCreatives.reduce((sum, c) => sum + c.conversions, 0),
    ctr: 0,
    cac: 0,
    frequency: 0,
  };

  // Calculate averages for aggregated metrics
  if (!selectedCreative) {
    displayMetrics.ctr = displayMetrics.impressions > 0 ? (displayMetrics.clicks / displayMetrics.impressions) * 100 : 0;
    displayMetrics.cac = displayMetrics.conversions > 0 ? displayMetrics.spend / displayMetrics.conversions : 0;
    displayMetrics.frequency = displayMetrics.reach > 0 ? displayMetrics.impressions / displayMetrics.reach : 0;
  }

  const top10ByCAC = [...filteredCreatives]
    .filter(c => c.status === 'active')
    .sort((a, b) => a.cac - b.cac)
    .slice(0, 10);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground">Carregando criativos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header Compacto */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold" data-testid="text-title">Análise de Criativos</h1>
          <p className="text-xs text-muted-foreground">
            {selectedCreative ? `Métricas de: ${selectedCreative.name}` : 'Performance detalhada por CAC'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {selectedCreative && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setSelectedCreative(null)}
              className="h-7 text-xs"
              data-testid="button-clear-selection"
            >
              Ver Métricas Gerais
            </Button>
          )}
          <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 rounded-md">
            <Image className="w-4 h-4 text-primary" />
            <div>
              <p className="text-[10px] text-muted-foreground">Ativos</p>
              <p className="text-base font-bold tabular-nums" data-testid="text-active-creatives">
                {creatives.filter(c => c.status === 'active').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Métricas Gerais Compactas */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        <Card className={`p-2 ${selectedCreative ? 'border-primary/50' : ''}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] text-muted-foreground">
                {selectedCreative ? 'CTR' : 'CTR Médio'}
              </p>
              <p className="text-base font-bold text-primary tabular-nums" data-testid="text-avg-ctr">
                {formatPercentage(displayMetrics.ctr)}
              </p>
            </div>
            <MousePointer className="w-4 h-4 text-primary/30" />
          </div>
        </Card>

        <Card className={`p-2 ${selectedCreative ? 'border-primary/50' : ''}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] text-muted-foreground">
                {selectedCreative ? 'CAC' : 'CAC Médio'}
              </p>
              <p className="text-base font-bold tabular-nums" data-testid="text-avg-cac">
                {formatCurrency(displayMetrics.cac)}
              </p>
            </div>
            <DollarSign className="w-4 h-4 text-muted-foreground/30" />
          </div>
        </Card>

        <Card className={`p-2 ${selectedCreative ? 'border-primary/50' : ''}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] text-muted-foreground">Conversões</p>
              <p className="text-base font-bold text-primary tabular-nums" data-testid="text-total-conversions">
                {formatNumber(displayMetrics.conversions)}
              </p>
            </div>
            <Target className="w-4 h-4 text-primary/30" />
          </div>
        </Card>

        <Card className={`p-2 ${selectedCreative ? 'border-primary/50' : ''}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] text-muted-foreground">Frequência</p>
              <p className="text-base font-bold tabular-nums" data-testid="text-avg-frequency">
                {formatDecimal(displayMetrics.frequency)}x
              </p>
            </div>
            <Eye className="w-4 h-4 text-muted-foreground/30" />
          </div>
        </Card>
      </div>

      {/* Filtros */}
      <Card className="p-2">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-2">
          <div className="md:col-span-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input
                placeholder="Buscar criativo..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 h-8 text-sm"
                data-testid="input-search"
              />
            </div>
          </div>
          
          <Select value={periodFilter} onValueChange={setPeriodFilter}>
            <SelectTrigger className="h-8 text-sm" data-testid="select-period-filter">
              <SelectValue placeholder="Período" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Últimos 7 dias</SelectItem>
              <SelectItem value="30">Últimos 30 dias</SelectItem>
              <SelectItem value="90">Últimos 90 dias</SelectItem>
              <SelectItem value="custom">Personalizado</SelectItem>
            </SelectContent>
          </Select>

          {periodFilter === 'custom' && (
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="h-8 justify-start text-left font-normal text-sm" data-testid="button-date-range">
                  <CalendarIcon className="mr-1.5 h-3.5 w-3.5" />
                  {dateRange?.from ? (
                    dateRange.to ? (
                      <>
                        {format(dateRange.from, 'dd/MM/yy', { locale: ptBR })} -{' '}
                        {format(dateRange.to, 'dd/MM/yy', { locale: ptBR })}
                      </>
                    ) : (
                      format(dateRange.from, 'dd/MM/yyyy', { locale: ptBR })
                    )
                  ) : (
                    <span>Selecionar período</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="range"
                  selected={dateRange}
                  onSelect={setDateRange}
                  numberOfMonths={2}
                  locale={ptBR}
                />
              </PopoverContent>
            </Popover>
          )}

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-8 text-sm" data-testid="select-status-filter">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos Status</SelectItem>
              <SelectItem value="active">Ativos</SelectItem>
              <SelectItem value="paused">Pausados</SelectItem>
              <SelectItem value="archived">Arquivados</SelectItem>
            </SelectContent>
          </Select>

          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="h-8 text-sm" data-testid="select-type-filter">
              <SelectValue placeholder="Tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos Tipos</SelectItem>
              <SelectItem value="image">Imagem</SelectItem>
              <SelectItem value="video">Vídeo</SelectItem>
              <SelectItem value="carousel">Carrossel</SelectItem>
              <SelectItem value="share">Share</SelectItem>
            </SelectContent>
          </Select>

          <Popover>
            <PopoverTrigger asChild>
              <Button 
                variant={selectedCampaigns.length > 0 ? "default" : "outline"} 
                className="h-8 text-sm justify-start" 
                data-testid="button-campaign-filter"
              >
                <Filter className="mr-1.5 h-3.5 w-3.5" />
                {selectedCampaigns.length > 0 
                  ? `${selectedCampaigns.length} Campanha${selectedCampaigns.length > 1 ? 's' : ''}`
                  : 'Campanhas'
                }
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="start">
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
                {uniqueCampaigns.length === 0 ? (
                  <p className="text-sm text-muted-foreground p-4 text-center">
                    Nenhuma campanha disponível
                  </p>
                ) : (
                  uniqueCampaigns.map(campaign => (
                    <div
                      key={campaign}
                      className="flex items-center space-x-2 p-2 rounded-md hover-elevate cursor-pointer"
                      onClick={() => selectedCampaigns.length < 3 || selectedCampaigns.includes(campaign) ? toggleCampaign(campaign) : null}
                      data-testid={`campaign-option-${campaign}`}
                    >
                      <Checkbox
                        checked={selectedCampaigns.includes(campaign)}
                        onCheckedChange={() => selectedCampaigns.length < 3 || selectedCampaigns.includes(campaign) ? toggleCampaign(campaign) : null}
                        disabled={selectedCampaigns.length >= 3 && !selectedCampaigns.includes(campaign)}
                      />
                      <label className="text-sm flex-1 cursor-pointer">
                        {campaign}
                      </label>
                    </div>
                  ))
                )}
              </div>
            </PopoverContent>
          </Popover>
        </div>

        {/* Selected campaigns badges */}
        {selectedCampaigns.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {selectedCampaigns.map(campaign => (
              <Badge 
                key={campaign} 
                variant="secondary" 
                className="text-xs gap-1"
                data-testid={`badge-campaign-${campaign}`}
              >
                {campaign}
                <X 
                  className="w-3 h-3 cursor-pointer hover:text-destructive" 
                  onClick={() => toggleCampaign(campaign)}
                />
              </Badge>
            ))}
          </div>
        )}
      </Card>

      {/* Top 10 Criativos por CAC */}
      <Card>
        <CardHeader className="pb-2 pt-3 px-4">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-primary" />
            <div>
              <CardTitle className="text-base">Top 10 Criativos por CAC</CardTitle>
              <CardDescription className="text-[10px]">Melhor custo de aquisição</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="text-xs">
                  <TableHead className="w-10 h-8">#</TableHead>
                  <TableHead className="h-8">Criativo</TableHead>
                  <TableHead className="h-8">Campanha</TableHead>
                  <TableHead className="h-8">Tipo</TableHead>
                  <TableHead className="text-right h-8">Alcance</TableHead>
                  <TableHead className="text-right h-8">Freq.</TableHead>
                  <TableHead className="text-right h-8">CTR</TableHead>
                  <TableHead className="text-right h-8">Conv.</TableHead>
                  <TableHead className="text-right h-8">CAC</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {top10ByCAC.map((creative, index) => (
                  <TableRow 
                    key={creative.id} 
                    className={`cursor-pointer hover-elevate ${index < 3 ? 'bg-primary/5' : ''} ${selectedCreative?.id === creative.id ? 'bg-primary/20 border-l-2 border-l-primary' : ''}`}
                    onClick={() => setSelectedCreative(creative)}
                    data-testid={`row-creative-${creative.id}`}
                  >
                    <TableCell className="font-medium py-2">
                      <div className="flex items-center gap-1">
                        {getRankBadge(index + 1)}
                        <span className="text-xs tabular-nums">{index + 1}</span>
                      </div>
                    </TableCell>
                    <TableCell className="py-2">
                      <p className="font-medium text-xs truncate max-w-[200px]" data-testid={`text-top10-name-${index + 1}`}>
                        {creative.name}
                      </p>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground py-2 max-w-[150px] truncate">
                      {creative.campaign}
                    </TableCell>
                    <TableCell className="py-2">
                      <Badge variant="outline" className="gap-1 text-[10px] h-5">
                        {getTypeIcon(creative.type)}
                        {getTypeLabel(creative.type)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-xs py-2">
                      {formatNumber(creative.reach)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-xs py-2">
                      {formatDecimal(creative.frequency)}x
                    </TableCell>
                    <TableCell className="text-right tabular-nums font-semibold text-xs py-2">
                      {formatPercentage(creative.ctr)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums font-semibold text-xs py-2">
                      {creative.conversions}
                    </TableCell>
                    <TableCell className="text-right tabular-nums py-2">
                      <span className={
                        index === 0 ? 'text-primary font-bold text-sm' :
                        creative.cac <= 25.0 ? 'text-primary font-semibold text-xs' : 
                        creative.cac > 30.0 ? 'text-destructive text-xs' : 'text-xs'
                      } data-testid={`text-top10-cac-${index + 1}`}>
                        {formatCurrency(creative.cac)}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Tabela Completa de Todos os Criativos */}
      <Card>
        <CardHeader className="pb-2 pt-3 px-4">
          <CardTitle className="text-base">Todos os Criativos</CardTitle>
          <CardDescription className="text-[10px]">Lista completa com todas as métricas</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {filteredCreatives.length === 0 ? (
            <div className="p-6 text-center text-muted-foreground">
              <Image className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Nenhum criativo encontrado</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="text-xs">
                    <TableHead className="h-8">Criativo</TableHead>
                    <TableHead className="h-8">Campanha</TableHead>
                    <TableHead className="h-8">Tipo</TableHead>
                    <TableHead className="text-right h-8">Gasto</TableHead>
                    <TableHead className="text-right h-8">Alcance</TableHead>
                    <TableHead className="text-right h-8">Freq.</TableHead>
                    <TableHead className="text-right h-8">CTR</TableHead>
                    <TableHead className="text-right h-8">CPC</TableHead>
                    <TableHead className="text-right h-8">CPM</TableHead>
                    <TableHead className="text-right h-8">Conv.</TableHead>
                    <TableHead className="text-right h-8">CAC</TableHead>
                    <TableHead className="h-8">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCreatives.map((creative) => (
                    <TableRow 
                      key={creative.id}
                      className={`cursor-pointer hover-elevate ${selectedCreative?.id === creative.id ? 'bg-primary/20 border-l-2 border-l-primary' : ''}`}
                      onClick={() => setSelectedCreative(creative)}
                      data-testid={`row-all-creative-${creative.id}`}
                    >
                      <TableCell className="py-2">
                        <div className="flex items-center gap-1.5">
                          {getPerformanceIndicator(creative.cac)}
                          <div className="min-w-0">
                            <p className="font-medium text-xs truncate max-w-[180px]" data-testid={`text-creative-name-${creative.id}`}>
                              {creative.name}
                            </p>
                            <p className="text-[10px] text-muted-foreground font-mono">{creative.id}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground max-w-[150px] truncate py-2">
                        {creative.campaign}
                      </TableCell>
                      <TableCell className="py-2">
                        <Badge variant="outline" className="gap-1 text-[10px] h-5">
                          {getTypeIcon(creative.type)}
                          {getTypeLabel(creative.type)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right tabular-nums font-semibold text-xs py-2">
                        {formatCurrency(creative.spend)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-xs py-2">
                        {formatNumber(creative.reach)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-xs py-2">
                        {formatDecimal(creative.frequency)}x
                      </TableCell>
                      <TableCell className="text-right tabular-nums font-semibold text-xs py-2">
                        {formatPercentage(creative.ctr)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-xs py-2">
                        {formatCurrency(creative.cpc)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-xs py-2">
                        {formatCurrency(creative.cpm)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums font-semibold text-xs py-2">
                        {creative.conversions}
                      </TableCell>
                      <TableCell className="text-right tabular-nums py-2">
                        <span className={creative.cac <= 25.0 ? 'text-primary font-semibold text-xs' : creative.cac > 30.0 ? 'text-destructive font-semibold text-xs' : 'text-xs'}>
                          {formatCurrency(creative.cac)}
                        </span>
                      </TableCell>
                      <TableCell className="py-2">
                        <Badge variant={getStatusVariant(creative.status)} className="text-[10px] h-5">
                          {creative.status === 'active' ? 'Ativo' : creative.status === 'paused' ? 'Pausado' : 'Arquivado'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
