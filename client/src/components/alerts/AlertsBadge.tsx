import { useQuery, useMutation } from '@tanstack/react-query';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { queryClient, apiRequest } from '@/lib/queryClient';
import type { AlertCheckResponse } from '@shared/schema';

export function AlertsBadge() {
  const { data: alertsData, isLoading } = useQuery<AlertCheckResponse>({
    queryKey: ['/api/alerts/check'],
    refetchInterval: 60000, // Refetch every minute
  });

  const markSeenMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/alerts/mark-seen');
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/alerts/check'] });
    },
  });

  const alerts = alertsData?.alerts || [];
  const unseenCount = alertsData?.unseenCount || 0;

  if (isLoading) {
    return null;
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          data-testid="button-alerts-badge"
        >
          <Bell className="w-5 h-5" />
          {unseenCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-destructive text-destructive-foreground text-xs rounded-full flex items-center justify-center font-bold">
              {unseenCount > 9 ? '9+' : unseenCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-96" align="end">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Alertas Ativos</h3>
            {unseenCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => markSeenMutation.mutate()}
                disabled={markSeenMutation.isPending}
                data-testid="button-mark-alerts-seen"
              >
                Marcar como visto
              </Button>
            )}
          </div>

          {alerts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Bell className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Nenhum alerta ativo</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {alerts.map((alert, index) => (
                <div
                  key={`${alert.alertConfigId}-${index}`}
                  className={`p-3 rounded-lg border ${
                    alert.severity === 'error'
                      ? 'bg-destructive/10 border-destructive/30'
                      : 'bg-muted border-border'
                  }`}
                  data-testid={`alert-item-${index}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge
                          variant={alert.severity === 'error' ? 'destructive' : 'default'}
                          className="text-xs"
                        >
                          {alert.severity === 'error' ? 'Crítico' : 'Aviso'}
                        </Badge>
                        <span className="text-xs font-semibold uppercase text-muted-foreground">
                          {alert.metricName}
                        </span>
                      </div>
                      <p className="text-sm">{alert.message}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                        <span>
                          Valor atual:{' '}
                          <span className="font-semibold tabular-nums">
                            {alert.metricValue.toFixed(2)}
                          </span>
                        </span>
                        <span>
                          Limite:{' '}
                          <span className="font-semibold tabular-nums">
                            {alert.thresholdValue}
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
