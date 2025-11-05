import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Bell, Plus, Trash2, Edit2, Check, X } from 'lucide-react';
import { queryClient, apiRequest } from '@/lib/queryClient';
import type { AlertConfig, AlertConfigInsert } from '@shared/schema';

export default function Alertas() {
  const { toast } = useToast();
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { data: configs, isLoading } = useQuery<AlertConfig[]>({
    queryKey: ['/api/alerts/configs'],
  });

  const createMutation = useMutation({
    mutationFn: async (data: AlertConfigInsert) => {
      const response = await apiRequest('POST', '/api/alerts/configs', data);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/alerts/configs'] });
      setIsAdding(false);
      toast({ description: 'Alerta criado com sucesso!' });
    },
    onError: () => {
      toast({ description: 'Erro ao criar alerta', variant: 'destructive' });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<AlertConfigInsert> }) => {
      const response = await apiRequest('PUT', `/api/alerts/configs/${id}`, data);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/alerts/configs'] });
      setEditingId(null);
      toast({ description: 'Alerta atualizado com sucesso!' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest('DELETE', `/api/alerts/configs/${id}`);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/alerts/configs'] });
      toast({ description: 'Alerta excluído com sucesso!' });
    },
  });

  const metricOptions = [
    { value: 'roas', label: 'ROAS' },
    { value: 'cac', label: 'CAC' },
    { value: 'ctr', label: 'CTR (%)' },
    { value: 'conversion_rate', label: 'Taxa de Conversão (%)' },
    { value: 'revenue', label: 'Receita (R$)' },
    { value: 'spend', label: 'Investimento (R$)' },
  ];

  const thresholdOptions = [
    { value: 'min', label: 'Mínimo' },
    { value: 'max', label: 'Máximo' },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground">Carregando alertas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
            <Bell className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Alertas e Metas</h1>
            <p className="text-sm text-muted-foreground">
              Configure alertas automáticos para monitorar suas métricas
            </p>
          </div>
        </div>
        <Button
          onClick={() => setIsAdding(true)}
          className="gap-2"
          data-testid="button-add-alert"
        >
          <Plus className="w-4 h-4" />
          Novo Alerta
        </Button>
      </div>

      {isAdding && (
        <AlertForm
          onSubmit={(data) => createMutation.mutate(data)}
          onCancel={() => setIsAdding(false)}
          isPending={createMutation.isPending}
          metricOptions={metricOptions}
          thresholdOptions={thresholdOptions}
        />
      )}

      <div className="grid gap-4">
        {configs && configs.length > 0 ? (
          configs.map((config) => (
            <Card key={config.id} className="p-4">
              {editingId === config.id ? (
                <AlertForm
                  initialData={config}
                  onSubmit={(data) =>
                    updateMutation.mutate({ id: config.id, data })
                  }
                  onCancel={() => setEditingId(null)}
                  isPending={updateMutation.isPending}
                  metricOptions={metricOptions}
                  thresholdOptions={thresholdOptions}
                  isEditing
                />
              ) : (
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-semibold">
                        {metricOptions.find((m) => m.value === config.metricName)?.label}
                      </h3>
                      <span
                        className={`px-2 py-0.5 text-xs rounded-full ${
                          config.isActive
                            ? 'bg-primary/20 text-primary'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {config.isActive ? 'Ativo' : 'Inativo'}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {config.thresholdType === 'min' ? 'Mínimo' : 'Máximo'}:{' '}
                      <span className="font-semibold tabular-nums">
                        {config.thresholdValue}
                      </span>
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setEditingId(config.id)}
                      data-testid={`button-edit-alert-${config.id}`}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteMutation.mutate(config.id)}
                      disabled={deleteMutation.isPending}
                      data-testid={`button-delete-alert-${config.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          ))
        ) : (
          <Card className="p-12">
            <div className="text-center text-muted-foreground">
              <Bell className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Nenhum alerta configurado</p>
              <p className="text-sm mt-1">
                Clique em "Novo Alerta" para começar
              </p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

interface AlertFormProps {
  initialData?: AlertConfig;
  onSubmit: (data: AlertConfigInsert) => void;
  onCancel: () => void;
  isPending: boolean;
  metricOptions: Array<{ value: string; label: string }>;
  thresholdOptions: Array<{ value: string; label: string }>;
  isEditing?: boolean;
}

function AlertForm({
  initialData,
  onSubmit,
  onCancel,
  isPending,
  metricOptions,
  thresholdOptions,
  isEditing = false,
}: AlertFormProps) {
  const [metricName, setMetricName] = useState<string>(initialData?.metricName || 'roas');
  const [thresholdType, setThresholdType] = useState<'min' | 'max'>(
    initialData?.thresholdType || 'min'
  );
  const [thresholdValue, setThresholdValue] = useState(
    initialData?.thresholdValue?.toString() || ''
  );
  const [isActive, setIsActive] = useState(initialData?.isActive ?? true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      metricName: metricName as any,
      thresholdType,
      thresholdValue: parseFloat(thresholdValue),
      isActive,
      notificationChannel: 'app',
    });
  };

  return (
    <Card className="p-4 bg-muted/30">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Métrica</Label>
            <Select value={metricName} onValueChange={setMetricName}>
              <SelectTrigger data-testid="select-metric">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {metricOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Tipo de Limite</Label>
            <Select
              value={thresholdType}
              onValueChange={(val) => setThresholdType(val as 'min' | 'max')}
            >
              <SelectTrigger data-testid="select-threshold-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {thresholdOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Valor do Limite</Label>
            <Input
              type="number"
              step="0.01"
              value={thresholdValue}
              onChange={(e) => setThresholdValue(e.target.value)}
              placeholder="Ex: 2.5"
              required
              data-testid="input-threshold-value"
            />
          </div>

          <div className="space-y-2 flex items-end">
            <div className="flex items-center gap-2 h-9">
              <Switch
                checked={isActive}
                onCheckedChange={setIsActive}
                data-testid="switch-is-active"
              />
              <Label className="cursor-pointer">Alerta Ativo</Label>
            </div>
          </div>
        </div>

        <div className="flex gap-2 justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isPending}
            data-testid="button-cancel-alert"
          >
            <X className="w-4 h-4 mr-2" />
            Cancelar
          </Button>
          <Button type="submit" disabled={isPending} data-testid="button-submit-alert">
            <Check className="w-4 h-4 mr-2" />
            {isEditing ? 'Atualizar' : 'Criar'} Alerta
          </Button>
        </div>
      </form>
    </Card>
  );
}
