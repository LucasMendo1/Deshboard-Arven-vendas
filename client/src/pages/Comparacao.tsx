import { useState, useEffect } from 'react';
import { SegmentedFunnelComparison } from '@/components/funnel/SegmentedFunnelComparison';
import { DateRangePicker } from '@/components/ui/date-range-picker';

const STORAGE_KEY = 'comparacao-date-filter';

export default function Comparacao() {
  // Initialize with default values (SSR-safe)
  const [period, setPeriod] = useState('30');
  const [customDateRange, setCustomDateRange] = useState<{ from: Date; to: Date } | undefined>();
  const [isHydrated, setIsHydrated] = useState(false);

  // Load from localStorage after mount (client-only)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          const { period: storedPeriod, customDateRange: storedRange } = JSON.parse(stored);
          if (storedPeriod) setPeriod(storedPeriod);
          if (storedRange?.from && storedRange?.to) {
            setCustomDateRange({
              from: new Date(storedRange.from),
              to: new Date(storedRange.to),
            });
          }
        } catch {
          // Ignore parsing errors
        }
      }
      setIsHydrated(true);
    }
  }, []);

  // Persist to localStorage whenever period or customDateRange changes (client-only)
  useEffect(() => {
    if (isHydrated && typeof window !== 'undefined') {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          period,
          customDateRange: customDateRange
            ? { from: customDateRange.from.toISOString(), to: customDateRange.to.toISOString() }
            : undefined,
        })
      );
    }
  }, [period, customDateRange, isHydrated]);

  const handlePeriodChange = (value: string, customRange?: { from: Date; to: Date }) => {
    setPeriod(value);
    setCustomDateRange(customRange);
  };

  return (
    <div className="space-y-8">
      {/* Header com filtros */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Comparação de Funil
          </h1>
          <p className="text-muted-foreground mt-1">
            Análise comparativa de performance por plataforma e campanha
          </p>
        </div>
        <DateRangePicker value={period} onChange={handlePeriodChange} customRange={customDateRange} />
      </div>

      {/* Segmented Funnel */}
      <SegmentedFunnelComparison period={period} customDateRange={customDateRange} />
    </div>
  );
}
