import { RotateCcw } from 'lucide-react';
import type { EventsBoard } from '@/features/events/controllers/useEventsBoard';
import { CategoryFilter } from '@/features/events/views/CategoryFilter';
import { DateFilter } from '@/features/events/views/DateFilter';
import { LocationFilter } from '@/features/events/views/LocationFilter';
import { StateFilter } from '@/features/events/views/StateFilter';

interface FilterPanelProps {
  board: EventsBoard;
}

export function FilterPanel({ board }: FilterPanelProps) {
  const { filters, refine, updateFilters, updateRefine, resetFilters, stateOptions } = board;

  return (
    <div className="flex flex-col gap-6 rounded-2xl border border-line bg-surface p-5">
      <CategoryFilter selected={filters.categories} onChange={(categories) => updateFilters({ categories })} />
      <LocationFilter filters={filters} onChange={updateFilters} />
      <StateFilter options={stateOptions} selected={refine.states} onChange={(states) => updateRefine({ states })} />
      <DateFilter startDate={filters.startDate} endDate={filters.endDate} onChange={updateFilters} />
      <button
        type="button"
        onClick={resetFilters}
        className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-ink-soft hover:text-ink"
      >
        <RotateCcw aria-hidden className="size-4" /> Voltar ao padrão
      </button>
    </div>
  );
}
