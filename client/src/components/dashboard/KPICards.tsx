import { memo } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { TrendingUp, TrendingDown, DollarSign, ShoppingCart, Target, Users, Percent } from 'lucide-react';
import { cn } from '@/lib/utils';

interface KPICardProps {
  title: string;
  value: string;
  change?: number;
  icon: React.ElementType;
  iconColor: string;
}

const KPICard = memo(function KPICard({ title, value, change, icon: Icon, iconColor }: KPICardProps) {
  const isPositive = change !== undefined && change >= 0;
  
  return (
    <Card className="hover-elevate">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <div className={cn("p-2 rounded-md", iconColor)}>
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold tabular-nums">{value}</div>
        {change !== undefined && (
          <div className="flex items-center gap-1 mt-1">
            {isPositive ? (
              <TrendingUp className="w-3 h-3 text-foreground" />
            ) : (
              <TrendingDown className="w-3 h-3 text-muted-foreground" />
            )}
            <span className={cn(
              "text-xs font-medium",
              isPositive ? 'text-foreground' : 'text-muted-foreground'
            )}>
              {isPositive ? '+' : ''}{change.toFixed(1)}%
            </span>
            <span className="text-xs text-muted-foreground">vs anterior</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
});

interface KPICardsProps {
  revenueTotal: number;
  roas: number;
  orders: number;
  ticketMedio: number;
  cac: number;
  convRate: number;
}

export const KPICards = memo(function KPICards({ revenueTotal, roas, orders, ticketMedio, cac, convRate }: KPICardsProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('pt-BR').format(value);
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      <KPICard
        title="Receita Total"
        value={formatCurrency(revenueTotal)}
        icon={DollarSign}
        iconColor="bg-primary/10 text-primary"
      />
      
      <KPICard
        title="ROAS"
        value={roas.toFixed(2) + 'x'}
        change={12.5}
        icon={TrendingUp}
        iconColor="bg-accent text-accent-foreground"
      />
      
      <KPICard
        title="Pedidos"
        value={formatNumber(orders)}
        icon={ShoppingCart}
        iconColor="bg-secondary text-secondary-foreground"
      />
      
      <KPICard
        title="Ticket Médio"
        value={formatCurrency(ticketMedio)}
        icon={Target}
        iconColor="bg-muted text-muted-foreground"
      />
      
      <KPICard
        title="CAC"
        value={formatCurrency(cac)}
        change={-5.2}
        icon={Users}
        iconColor="bg-destructive/10 text-destructive"
      />
      
      <KPICard
        title="Taxa Conversão"
        value={convRate.toFixed(2) + '%'}
        change={8.3}
        icon={Percent}
        iconColor="bg-primary/10 text-primary"
      />
    </div>
  );
});

