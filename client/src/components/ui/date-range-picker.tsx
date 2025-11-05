import * as React from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Calendar as CalendarIcon } from 'lucide-react';
import { DateRange } from 'react-day-picker';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface DateRangePickerProps {
  value: string;
  onChange: (value: string, customRange?: { from: Date; to: Date }) => void;
  customRange?: { from: Date; to: Date };
  className?: string;
}

export function DateRangePicker({ value, onChange, customRange, className }: DateRangePickerProps) {
  const [dateRange, setDateRange] = React.useState<DateRange | undefined>(
    customRange ? { from: customRange.from, to: customRange.to } : undefined
  );
  const [isCustom, setIsCustom] = React.useState(value === 'custom');

  // Sync with parent when value or customRange changes
  React.useEffect(() => {
    if (value === 'custom' && customRange) {
      setIsCustom(true);
      setDateRange({ from: customRange.from, to: customRange.to });
    } else if (value !== 'custom') {
      setIsCustom(false);
      setDateRange(undefined);
    }
  }, [value, customRange]);

  const handlePresetChange = (newValue: string) => {
    if (newValue === 'custom') {
      setIsCustom(true);
      onChange('custom'); // Notify parent that custom mode is active
    } else {
      setIsCustom(false);
      onChange(newValue);
    }
  };

  const handleDateRangeSelect = (range: DateRange | undefined) => {
    setDateRange(range);
    if (range?.from && range?.to) {
      onChange('custom', { from: range.from, to: range.to });
    }
  };

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <CalendarIcon className="w-4 h-4 text-muted-foreground" />
      {!isCustom ? (
        <Select value={value} onValueChange={handlePresetChange}>
          <SelectTrigger className="w-[200px]" data-testid="select-period">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">Últimos 7 dias</SelectItem>
            <SelectItem value="30">Últimos 30 dias</SelectItem>
            <SelectItem value="90">Últimos 90 dias</SelectItem>
            <SelectItem value="custom">Período Personalizado</SelectItem>
          </SelectContent>
        </Select>
      ) : (
        <div className="flex items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  'w-[260px] justify-start text-left font-normal',
                  !dateRange && 'text-muted-foreground'
                )}
                data-testid="button-custom-date-range"
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateRange?.from ? (
                  dateRange.to ? (
                    <>
                      {format(dateRange.from, 'dd/MM/yyyy', { locale: ptBR })} -{' '}
                      {format(dateRange.to, 'dd/MM/yyyy', { locale: ptBR })}
                    </>
                  ) : (
                    format(dateRange.from, 'dd/MM/yyyy', { locale: ptBR })
                  )
                ) : (
                  <span>Selecione o período</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                initialFocus
                mode="range"
                defaultMonth={dateRange?.from}
                selected={dateRange}
                onSelect={handleDateRangeSelect}
                numberOfMonths={2}
                locale={ptBR}
              />
            </PopoverContent>
          </Popover>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setIsCustom(false);
              setDateRange(undefined);
              onChange('30');
            }}
            data-testid="button-cancel-custom-range"
          >
            Cancelar
          </Button>
        </div>
      )}
    </div>
  );
}
