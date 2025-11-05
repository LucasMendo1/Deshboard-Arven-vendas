import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  Copy,
  CheckCircle2,
  XCircle,
  Clock,
  Webhook as WebhookIcon,
  Settings,
  Code,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Search,
  Filter,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { FactOrder } from '@shared/schema';

export default function Webhook() {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [platformFilter, setPlatformFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const itemsPerPage = 20;

  const webhookUrl = `${window.location.origin}/api/webhook/checkout`;

  const { data: orders, isLoading } = useQuery<FactOrder[]>({
    queryKey: ['/api/webhook/logs'],
  });

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(webhookUrl);
      setCopied(true);
      toast({
        title: 'URL copiada!',
        description: 'A URL do webhook foi copiada para a área de transferência.',
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast({
        title: 'Erro ao copiar',
        description: 'Não foi possível copiar a URL. Tente selecionar e copiar manualmente.',
        variant: 'destructive',
      });
    }
  };

  const examplePayload = {
    order_id: "ORD-2024-001234",
    event_id: "evt_abc123xyz789",
    event_time: "2024-01-15T14:30:00Z",
    status: "paid",
    revenue: 299.90,
    discount_value: 0,
    currency: "BRL",
    customer: {
      email_hash_sha256: "a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3",
      country: "BR"
    },
    session: {
      client_id: "GA1.2.123456789.1234567890",
      fbclid: "IwAR123...",
      gclid: "Cj0KCQ...",
      ttclid: "tt_c1..."
    },
    utm: {
      source: "facebook",
      medium: "cpc",
      campaign: "black_friday_2024",
      content: "carousel_ad",
      term: "produto_premium",
      id: "bf2024",
      placement: "feed",
      platform: "instagram"
    },
    items: [
      {
        sku: "PROD-001",
        product_name: "Produto Premium",
        category: "Eletrônicos",
        qty: 1,
        unit_price: 299.90
      }
    ]
  };

  const formatCurrency = (value: string | number) => {
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(numValue);
  };

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle2 className="w-4 h-4 text-primary" />;
      case 'refunded':
        return <XCircle className="w-4 h-4 text-destructive" />;
      case 'chargeback':
        return <XCircle className="w-4 h-4 text-destructive" />;
      default:
        return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusVariant = (status: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (status) {
      case 'paid':
        return 'default';
      case 'refunded':
        return 'secondary';
      case 'chargeback':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const getPlatform = (order: FactOrder): string => {
    if (order.fbclid) return 'facebook';
    if (order.gclid) return 'google';
    if (order.ttclid) return 'tiktok';
    if (order.utmSource) return order.utmSource;
    return 'unknown';
  };

  const toggleRow = (orderId: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(orderId)) {
      newExpanded.delete(orderId);
    } else {
      newExpanded.add(orderId);
    }
    setExpandedRows(newExpanded);
  };

  const filteredOrders = (orders || []).filter(order => {
    if (searchQuery && !order.orderId.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    if (statusFilter !== 'all' && order.status !== statusFilter) {
      return false;
    }
    if (platformFilter !== 'all') {
      const platform = getPlatform(order);
      if (platform !== platformFilter) {
        return false;
      }
    }
    return true;
  });

  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-title">Webhook n8n</h1>
          <p className="text-muted-foreground mt-1">
            Configure e monitore eventos de checkout recebidos do n8n
          </p>
        </div>
        <Card className="p-4 bg-primary/10">
          <div className="flex items-center gap-3">
            <WebhookIcon className="w-8 h-8 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Status</p>
              <div className="flex items-center gap-2 mt-1">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <p className="text-sm font-semibold">Ativo</p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="config" className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="config" data-testid="tab-config">
            <Settings className="w-4 h-4 mr-2" />
            Configuração
          </TabsTrigger>
          <TabsTrigger value="logs" data-testid="tab-logs">
            <WebhookIcon className="w-4 h-4 mr-2" />
            Logs ({filteredOrders.length})
          </TabsTrigger>
        </TabsList>

        {/* Config Tab */}
        <TabsContent value="config" className="space-y-6">
          {/* URL Card */}
          <Card>
            <CardHeader>
              <CardTitle>URL do Webhook</CardTitle>
              <CardDescription>
                Configure esta URL no n8n para enviar eventos de checkout
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex-1 bg-muted/50 rounded-lg px-4 py-3 font-mono text-sm break-all">
                  {webhookUrl}
                </div>
                <Button
                  onClick={copyToClipboard}
                  variant="outline"
                  size="icon"
                  className="shrink-0"
                  data-testid="button-copy-webhook-url"
                >
                  {copied ? (
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>
              <div className="flex items-start gap-3 p-4 bg-primary/5 rounded-lg border border-primary/20">
                <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-xs text-primary font-bold">!</span>
                </div>
                <div className="text-sm">
                  <p className="font-medium mb-1">Método HTTP</p>
                  <div className="text-muted-foreground">
                    Use o método <Badge variant="outline" className="font-mono">POST</Badge> ao configurar o webhook no n8n
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Instructions */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" />
                <CardTitle>Passos Rápidos</CardTitle>
              </div>
              <CardDescription>
                Como configurar o webhook no n8n
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex gap-3">
                  <div className="flex items-center justify-center w-7 h-7 rounded-full bg-primary text-primary-foreground font-bold text-sm shrink-0">
                    1
                  </div>
                  <div className="flex-1 pt-0.5">
                    <p className="text-sm">
                      No n8n, adicione um nó <strong>HTTP Request</strong> ao seu workflow
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="flex items-center justify-center w-7 h-7 rounded-full bg-primary text-primary-foreground font-bold text-sm shrink-0">
                    2
                  </div>
                  <div className="flex-1 pt-0.5">
                    <p className="text-sm">
                      Configure <strong>Method: POST</strong> e cole a URL acima
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="flex items-center justify-center w-7 h-7 rounded-full bg-primary text-primary-foreground font-bold text-sm shrink-0">
                    3
                  </div>
                  <div className="flex-1 pt-0.5">
                    <p className="text-sm">
                      Mapeie os dados do checkout para o formato JSON (veja exemplo abaixo)
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="flex items-center justify-center w-7 h-7 rounded-full bg-primary text-primary-foreground font-bold text-sm shrink-0">
                    4
                  </div>
                  <div className="flex-1 pt-0.5">
                    <p className="text-sm">
                      Ative o workflow e veja os eventos na aba <strong>Logs</strong>
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Example Payload */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Code className="w-5 h-5 text-primary" />
                <CardTitle>Exemplo de Payload</CardTitle>
              </div>
              <CardDescription>
                Formato JSON esperado pelo webhook
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative">
                <pre className="bg-muted/50 rounded-lg p-4 overflow-x-auto text-xs font-mono max-h-[400px] overflow-y-auto">
                  {JSON.stringify(examplePayload, null, 2)}
                </pre>
                <Button
                  variant="outline"
                  size="sm"
                  className="absolute top-2 right-2"
                  onClick={() => {
                    navigator.clipboard.writeText(JSON.stringify(examplePayload, null, 2));
                    toast({
                      title: 'Exemplo copiado!',
                      description: 'O payload de exemplo foi copiado.',
                    });
                  }}
                  data-testid="button-copy-payload"
                >
                  <Copy className="w-3 h-3 mr-2" />
                  Copiar
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Logs Tab */}
        <TabsContent value="logs" className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Pagos</p>
                  <p className="text-2xl font-bold text-primary tabular-nums" data-testid="text-paid-count">
                    {orders?.filter(o => o.status === 'paid').length || 0}
                  </p>
                </div>
                <CheckCircle2 className="w-8 h-8 text-primary/30" />
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Pendentes</p>
                  <p className="text-2xl font-bold text-muted-foreground tabular-nums" data-testid="text-pending-count">
                    {orders?.filter(o => o.status === 'pending').length || 0}
                  </p>
                </div>
                <Clock className="w-8 h-8 text-muted-foreground/30" />
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Reembolsos</p>
                  <p className="text-2xl font-bold text-muted-foreground tabular-nums" data-testid="text-refunded-count">
                    {orders?.filter(o => o.status === 'refunded').length || 0}
                  </p>
                </div>
                <XCircle className="w-8 h-8 text-muted-foreground/30" />
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Total Receita</p>
                  <p className="text-xl font-bold text-primary tabular-nums" data-testid="text-total-revenue">
                    {formatCurrency(
                      orders?.filter(o => o.status === 'paid')
                        .reduce((sum, o) => {
                          const value = typeof o.revenueNet === 'string' ? parseFloat(o.revenueNet) : (o.revenueNet || 0);
                          return sum + value;
                        }, 0) || 0
                    )}
                  </p>
                </div>
                <div className="text-2xl">💰</div>
              </div>
            </Card>
          </div>

          {/* Filters */}
          <Card className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar por ID do pedido..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                    data-testid="input-search"
                  />
                </div>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-[180px]" data-testid="select-status-filter">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os Status</SelectItem>
                  <SelectItem value="paid">Pagos</SelectItem>
                  <SelectItem value="pending">Pendentes</SelectItem>
                  <SelectItem value="refunded">Reembolsados</SelectItem>
                  <SelectItem value="chargeback">Chargebacks</SelectItem>
                </SelectContent>
              </Select>
              <Select value={platformFilter} onValueChange={setPlatformFilter}>
                <SelectTrigger className="w-full md:w-[180px]" data-testid="select-platform-filter">
                  <SelectValue placeholder="Plataforma" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas Plataformas</SelectItem>
                  <SelectItem value="facebook">Facebook</SelectItem>
                  <SelectItem value="google">Google</SelectItem>
                  <SelectItem value="tiktok">TikTok</SelectItem>
                  <SelectItem value="unknown">Desconhecido</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </Card>

          {/* Table */}
          <Card>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="p-8 text-center text-muted-foreground">
                  Carregando eventos...
                </div>
              ) : paginatedOrders.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  <WebhookIcon className="w-12 h-12 mx-auto mb-4 opacity-30" />
                  <p>Nenhum evento recebido ainda</p>
                  <p className="text-sm mt-2">
                    Configure o webhook no n8n e aguarde os primeiros checkouts
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50px]"></TableHead>
                      <TableHead>ID Pedido</TableHead>
                      <TableHead>Data/Hora</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Valor</TableHead>
                      <TableHead>Plataforma</TableHead>
                      <TableHead>Campanha</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedOrders.map((order) => (
                      <Collapsible key={order.orderId} asChild>
                        <>
                          <TableRow>
                            <TableCell>
                              <CollapsibleTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => toggleRow(order.orderId)}
                                  data-testid={`button-expand-${order.orderId}`}
                                >
                                  {expandedRows.has(order.orderId) ? (
                                    <ChevronUp className="w-4 h-4" />
                                  ) : (
                                    <ChevronDown className="w-4 h-4" />
                                  )}
                                </Button>
                              </CollapsibleTrigger>
                            </TableCell>
                            <TableCell className="font-mono text-sm" data-testid={`text-order-id-${order.orderId}`}>
                              {order.orderId}
                            </TableCell>
                            <TableCell className="text-sm">
                              {formatDate(order.eventTimeBrt)}
                            </TableCell>
                            <TableCell>
                              <Badge variant={getStatusVariant(order.status)}>
                                {getStatusIcon(order.status)}
                                <span className="ml-1">{order.status}</span>
                              </Badge>
                            </TableCell>
                            <TableCell className="font-semibold tabular-nums">
                              {formatCurrency(order.revenueNet || 0)}
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {getPlatform(order)}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {order.utmCampaign || '-'}
                            </TableCell>
                          </TableRow>
                          <CollapsibleContent asChild>
                            <TableRow>
                              <TableCell colSpan={7} className="bg-muted/30 p-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                  <div>
                                    <h4 className="font-semibold mb-3 text-sm">Informações do Evento</h4>
                                    <dl className="space-y-2 text-sm">
                                      <div className="flex justify-between">
                                        <dt className="text-muted-foreground">Event ID:</dt>
                                        <dd className="font-mono">{order.eventId}</dd>
                                      </div>
                                      <div className="flex justify-between">
                                        <dt className="text-muted-foreground">País:</dt>
                                        <dd>{order.country || 'BR'}</dd>
                                      </div>
                                      <div className="flex justify-between">
                                        <dt className="text-muted-foreground">Moeda:</dt>
                                        <dd>{order.currency || 'BRL'}</dd>
                                      </div>
                                      {order.discountValue && parseFloat(String(order.discountValue)) > 0 && (
                                        <div className="flex justify-between">
                                          <dt className="text-muted-foreground">Desconto:</dt>
                                          <dd className="text-destructive">
                                            -{formatCurrency(typeof order.discountValue === 'string' ? order.discountValue : String(order.discountValue))}
                                          </dd>
                                        </div>
                                      )}
                                    </dl>
                                  </div>

                                  <div>
                                    <h4 className="font-semibold mb-3 text-sm">Parâmetros UTM</h4>
                                    <dl className="space-y-2 text-sm">
                                      <div className="flex justify-between">
                                        <dt className="text-muted-foreground">Source:</dt>
                                        <dd>{order.utmSource || '-'}</dd>
                                      </div>
                                      <div className="flex justify-between">
                                        <dt className="text-muted-foreground">Medium:</dt>
                                        <dd>{order.utmMedium || '-'}</dd>
                                      </div>
                                      <div className="flex justify-between">
                                        <dt className="text-muted-foreground">Campaign:</dt>
                                        <dd>{order.utmCampaign || '-'}</dd>
                                      </div>
                                      <div className="flex justify-between">
                                        <dt className="text-muted-foreground">Content:</dt>
                                        <dd>{order.utmContent || '-'}</dd>
                                      </div>
                                    </dl>
                                  </div>

                                  {(order.fbclid || order.gclid || order.ttclid) && (
                                    <div>
                                      <h4 className="font-semibold mb-3 text-sm">Click IDs</h4>
                                      <dl className="space-y-2 text-sm">
                                        {order.fbclid && (
                                          <div className="flex justify-between">
                                            <dt className="text-muted-foreground">FBCLID:</dt>
                                            <dd className="font-mono text-xs truncate max-w-[200px]">
                                              {order.fbclid}
                                            </dd>
                                          </div>
                                        )}
                                        {order.gclid && (
                                          <div className="flex justify-between">
                                            <dt className="text-muted-foreground">GCLID:</dt>
                                            <dd className="font-mono text-xs truncate max-w-[200px]">
                                              {order.gclid}
                                            </dd>
                                          </div>
                                        )}
                                        {order.ttclid && (
                                          <div className="flex justify-between">
                                            <dt className="text-muted-foreground">TTCLID:</dt>
                                            <dd className="font-mono text-xs truncate max-w-[200px]">
                                              {order.ttclid}
                                            </dd>
                                          </div>
                                        )}
                                      </dl>
                                    </div>
                                  )}
                                </div>
                              </TableCell>
                            </TableRow>
                          </CollapsibleContent>
                        </>
                      </Collapsible>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                data-testid="button-prev-page"
              >
                Anterior
              </Button>
              <div className="text-sm text-muted-foreground">
                Página {currentPage} de {totalPages}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                data-testid="button-next-page"
              >
                Próxima
              </Button>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
