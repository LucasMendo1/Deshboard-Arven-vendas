import { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Upload, Download, RefreshCw, Settings, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/contexts/AuthContext';
import type { MetaApiConfig, MetaSyncResponse } from '@shared/schema';

export default function Custos() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // CSV Upload State
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  
  // Meta API State
  const [accessToken, setAccessToken] = useState('');
  const [adAccountId, setAdAccountId] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);

  // Get Meta API Config
  const { data: metaConfig, isLoading: configLoading } = useQuery<MetaApiConfig | null>({
    queryKey: ['/api/meta-config'],
    enabled: !!user,
  });

  // Initialize form with existing config (only once when config loads)
  useEffect(() => {
    if (metaConfig) {
      setAccessToken(metaConfig.accessToken || '');
      setAdAccountId(metaConfig.adAccountId || '');
    }
  }, [metaConfig?.id]); // Only re-run if config ID changes (essentially once)

  // CSV Upload Mutation
  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      return apiRequest('POST', '/api/ad-spend/import', formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/funnel/metrics'] });
      toast({
        title: 'Importação concluída!',
        description: 'Os dados de custo foram importados com sucesso.',
      });
      setFile(null);
    },
    onError: (error: any) => {
      toast({
        title: 'Erro na importação',
        description: error.message || 'Tente novamente',
        variant: 'destructive',
      });
    },
  });

  // Meta Config Mutation
  const saveConfigMutation = useMutation({
    mutationFn: async (data: { accessToken: string; adAccountId: string }) => {
      return apiRequest('POST', '/api/meta-config', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/meta-config'] });
      toast({
        title: 'Configuração salva!',
        description: 'As credenciais da Meta API foram salvas com sucesso.',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Erro ao salvar',
        description: error.message || 'Verifique suas credenciais',
        variant: 'destructive',
      });
    },
  });

  // Meta Sync Mutation
  const syncMutation = useMutation<MetaSyncResponse>({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/meta-sync', {});
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erro ao sincronizar');
      }
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/funnel/metrics'] });
      queryClient.invalidateQueries({ queryKey: ['/api/meta-config'] });
      toast({
        title: 'Sincronização concluída!',
        description: data.message,
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Erro na sincronização',
        description: error.message || 'Verifique sua configuração',
        variant: 'destructive',
      });
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      await uploadMutation.mutateAsync(formData);
    } finally {
      setUploading(false);
    }
  };

  const handleSaveConfig = async () => {
    if (!accessToken || !adAccountId) {
      toast({
        title: 'Campos obrigatórios',
        description: 'Preencha o Access Token e o Ad Account ID',
        variant: 'destructive',
      });
      return;
    }

    await saveConfigMutation.mutateAsync({ accessToken, adAccountId });
  };

  const handleSync = async () => {
    if (!metaConfig) {
      toast({
        title: 'Configure primeiro',
        description: 'Salve suas credenciais da Meta API antes de sincronizar',
        variant: 'destructive',
      });
      return;
    }

    setIsSyncing(true);
    try {
      await syncMutation.mutateAsync();
    } finally {
      setIsSyncing(false);
    }
  };

  const downloadTemplate = () => {
    // Generate dates for the last 3 days to ensure they appear in the 30-day queries
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const twoDaysAgo = new Date(today);
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
    
    const formatDate = (date: Date) => date.toISOString().split('T')[0];
    
    const csvContent = `date,platform,utm_id,campaign,adset,spend,impressions,clicks,reach,page_views,checkouts
${formatDate(twoDaysAgo)},meta,AD12345,bf25_camisa_termica,ADSET_lookalike1p,150.00,10000,500,8000,400,25
${formatDate(yesterday)},google,AD67890,bf25_camisa_termica,ADSET_search,200.00,15000,750,12000,600,40`;

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'template_importacao_custos.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const formatLastSync = (dateString?: string) => {
    if (!dateString) return 'Nunca';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(date);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Gerenciamento de Custos</h1>
        <p className="text-muted-foreground mt-1">
          Configure a sincronização automática com Meta Ads ou importe dados manualmente via CSV
        </p>
      </div>

      <Tabs defaultValue="meta-api" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="meta-api" data-testid="tab-meta-api">
            Meta Ads API
          </TabsTrigger>
          <TabsTrigger value="csv-upload" data-testid="tab-csv-upload">
            Upload Manual CSV
          </TabsTrigger>
        </TabsList>

        {/* Meta API Tab */}
        <TabsContent value="meta-api" className="space-y-6">
          {/* Configuration Card */}
          <Card className="p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Configuração da Meta API
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Configure suas credenciais para sincronizar dados automaticamente
                </p>
              </div>
              {metaConfig && (
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  <span className="text-muted-foreground">
                    Última sinc: {formatLastSync(metaConfig.lastSyncAt)}
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="access-token">Access Token</Label>
                <Input
                  id="access-token"
                  type="password"
                  placeholder="EAAxxxxxxxxxxxxxxx"
                  value={accessToken}
                  onChange={(e) => setAccessToken(e.target.value)}
                  data-testid="input-access-token"
                />
                <p className="text-xs text-muted-foreground">
                  Token de acesso da Meta Marketing API (Long-lived ou System User)
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="ad-account-id">Ad Account ID</Label>
                <Input
                  id="ad-account-id"
                  placeholder="act_123456789"
                  value={adAccountId}
                  onChange={(e) => setAdAccountId(e.target.value)}
                  data-testid="input-ad-account-id"
                />
                <p className="text-xs text-muted-foreground">
                  ID da conta de anúncios (formato: act_xxxxxxxxx)
                </p>
              </div>

              <Button
                onClick={handleSaveConfig}
                disabled={saveConfigMutation.isPending || !accessToken || !adAccountId}
                className="w-full"
                data-testid="button-save-meta-config"
              >
                {saveConfigMutation.isPending ? 'Salvando...' : 'Salvar Configuração'}
              </Button>
            </div>
          </Card>

          {/* Sync Card */}
          <Card className="p-8 bg-gradient-to-br from-primary/5 to-primary/10">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <RefreshCw className="w-5 h-5" />
              Sincronização de Dados
            </h3>
            
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Sincronize automaticamente os dados dos últimos 30 dias das suas campanhas do Meta Ads.
                Os dados incluem investimento, impressões, cliques, alcance e métricas de performance.
              </p>

              {!metaConfig && (
                <div className="flex items-start gap-3 p-4 bg-background/50 rounded-lg border border-border">
                  <AlertCircle className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium mb-1">Configure suas credenciais primeiro</p>
                    <p className="text-muted-foreground">
                      Você precisa salvar seu Access Token e Ad Account ID antes de sincronizar dados.
                    </p>
                  </div>
                </div>
              )}

              <Button
                onClick={handleSync}
                disabled={!metaConfig || isSyncing}
                className="w-full"
                size="lg"
                data-testid="button-sync-meta"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
                {isSyncing ? 'Sincronizando...' : 'Sincronizar Agora'}
              </Button>
            </div>
          </Card>

          {/* Help Card */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Como obter suas credenciais</h3>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>
                <strong>1. Access Token:</strong> Acesse{' '}
                <a 
                  href="https://developers.facebook.com/tools/explorer/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  Graph API Explorer
                </a>
                {' '}e gere um token com permissões <code className="text-xs bg-muted px-1 py-0.5 rounded">ads_read</code>
              </p>
              <p>
                <strong>2. Ad Account ID:</strong> Vá em{' '}
                <a 
                  href="https://business.facebook.com/settings/ad-accounts" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  Business Manager → Configurações → Contas de Anúncios
                </a>
                {' '}e copie o ID (formato: act_123456789)
              </p>
              <p>
                <strong>3. Sincronização:</strong> Os dados são atualizados automaticamente dos últimos 30 dias sempre que você clicar em "Sincronizar Agora"
              </p>
            </div>
          </Card>
        </TabsContent>

        {/* CSV Upload Tab */}
        <TabsContent value="csv-upload" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="p-8">
              <h3 className="text-lg font-semibold mb-4">Upload de Arquivo CSV</h3>
              
              <div className="space-y-6">
                <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
                  <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground mb-4">
                    {file ? file.name : 'Clique para selecionar ou arraste um arquivo CSV'}
                  </p>
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    className="hidden"
                    id="csv-upload"
                    data-testid="input-csv-file"
                  />
                  <label htmlFor="csv-upload">
                    <Button variant="outline" asChild>
                      <span>Selecionar Arquivo</span>
                    </Button>
                  </label>
                </div>

                <Button
                  onClick={handleUpload}
                  disabled={!file || uploading}
                  className="w-full"
                  data-testid="button-upload-csv"
                >
                  {uploading ? 'Importando...' : 'Importar Dados'}
                </Button>
              </div>
            </Card>

            <Card className="p-8 bg-gradient-to-br from-primary/5 to-primary/10">
              <h3 className="text-lg font-semibold mb-4">Formato do Arquivo</h3>
              
              <div className="space-y-4 text-sm">
                <p className="text-muted-foreground">
                  O arquivo CSV deve conter as seguintes colunas:
                </p>
                
                <div className="bg-background/50 rounded-lg p-4 font-mono text-xs space-y-1">
                  <div><span className="text-primary">date</span> - Data (YYYY-MM-DD)</div>
                  <div><span className="text-primary">platform</span> - meta | google | tiktok</div>
                  <div><span className="text-primary">utm_id</span> - ID do anúncio</div>
                  <div><span className="text-primary">campaign</span> - Nome da campanha</div>
                  <div><span className="text-primary">adset</span> - Nome do conjunto</div>
                  <div><span className="text-primary">spend</span> - Investimento</div>
                  <div><span className="text-primary">impressions</span> - Impressões</div>
                  <div><span className="text-primary">clicks</span> - Cliques</div>
                  <div><span className="text-primary">reach</span> - Alcance</div>
                  <div><span className="text-primary">page_views</span> - Visualizações</div>
                  <div><span className="text-primary">checkouts</span> - Checkouts</div>
                </div>

                <Button
                  variant="outline"
                  onClick={downloadTemplate}
                  className="w-full"
                  data-testid="button-download-template"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Baixar Template
                </Button>
              </div>
            </Card>
          </div>

          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Instruções</h3>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>1. <strong>Baixe o template</strong> e preencha com os dados das suas campanhas</p>
              <p>2. <strong>utm_id</strong> deve corresponder ao ID usado nos parâmetros UTM dos anúncios</p>
              <p>3. <strong>Plataforma</strong> deve ser meta, google ou tiktok (minúsculas)</p>
              <p>4. <strong>Valores monetários</strong> devem usar ponto como separador decimal (ex: 150.50)</p>
              <p>5. Após importar, os dados serão cruzados automaticamente com as vendas do webhook n8n</p>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
