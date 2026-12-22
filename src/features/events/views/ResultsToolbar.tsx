import { Bookmark, CalendarDays, List, RefreshCw, Search } from 'lucide-react';
import { SegmentedControl, type Segment } from '@/shared/ui/SegmentedControl';
import { INPUT_CLASS } from '@/shared/ui/styles';

export type ViewId = 'list' | 'month' | 'saved';

interface ResultsToolbarProps {
  view: ViewId;
  onViewChange: (view: ViewId) => void;
  searchText: string;
  onSearchTextChange: (text: string) => void;
  resultCount: number;
  savedCount: number;
  isPending: boolean;
}

export function ResultsToolbar({
  view,
  onViewChange,
  searchText,
  onSearchTextChange,
  resultCount,
  savedCount,
  isPending,
}: ResultsToolbarProps) {
  const views: Segment<ViewId>[] = [
    { id: 'list', label: (<><List aria-hidden className="size-4" /> Lista</>) },
    { id: 'month', label: (<><CalendarDays aria-hidden className="size-4" /> Mês</>) },
    { id: 'saved', label: (<><Bookmark aria-hidden className="size-4" /> Salvos <span className="tabular-nums">{savedCount}</span></>) },
  ];
  const isSavedView = view === 'saved';
  const count = isSavedView ? savedCount : resultCount;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="flex items-center gap-2 font-display text-xl font-bold">
          <span className="tabular-nums">{count}</span>
          {isSavedView ? (count === 1 ? 'evento salvo' : 'eventos salvos') : count === 1 ? 'evento encontrado' : 'eventos encontrados'}
          {isPending && !isSavedView && <RefreshCw aria-label="Buscando" className="size-4 animate-spin text-ink-soft" />}
        </p>
        <SegmentedControl label="Modo de visualização" segments={views} value={view} onChange={onViewChange} />
      </div>
      {!isSavedView && (
        <label className="relative block">
          <span className="sr-only">Buscar por loja, cidade ou nome do evento</span>
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-soft" />
          <input
            id="refine-text"
            type="search"
            value={searchText}
            onChange={(event) => onSearchTextChange(event.target.value)}
            placeholder="Buscar por loja, cidade ou nome do evento"
            className={`${INPUT_CLASS} py-2.5 pl-9`}
          />
        </label>
      )}
    </div>
  );
}
