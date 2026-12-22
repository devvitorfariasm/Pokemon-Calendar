import { addDays, todayIso } from '@/shared/lib/dates';
import type { SearchFilters } from '@/features/events/models/filters';
import { Chip } from '@/shared/ui/Chip';
import { INPUT_CLASS } from '@/shared/ui/styles';
import { FilterSection } from '@/features/events/views/FilterSection';

interface DateFilterProps {
  startDate: string;
  endDate: string;
  onChange: (patch: Pick<SearchFilters, 'startDate' | 'endDate'>) => void;
}

const PRESETS = [
  { label: '30 dias', days: 30 },
  { label: '90 dias', days: 90 },
  { label: 'Sem limite', days: null },
];

export function DateFilter({ startDate, endDate, onChange }: DateFilterProps) {
  const today = todayIso();
  const presetEnd = (days: number | null) => (days === null ? '' : addDays(today, days));

  return (
    <FilterSection title="Quando">
      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((preset) => (
          <Chip
            key={preset.label}
            selected={startDate === '' && endDate === presetEnd(preset.days)}
            onClick={() => onChange({ startDate: '', endDate: presetEnd(preset.days) })}
          >
            {preset.label}
          </Chip>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1 text-sm font-medium">
          De
          <input
            id="filter-start"
            type="date"
            value={startDate || today}
            onChange={(event) => onChange({ startDate: event.target.value === today ? '' : event.target.value, endDate })}
            className={INPUT_CLASS}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Até
          <input
            id="filter-end"
            type="date"
            value={endDate}
            min={startDate || today}
            onChange={(event) => onChange({ startDate, endDate: event.target.value })}
            className={INPUT_CLASS}
          />
        </label>
      </div>
    </FilterSection>
  );
}
