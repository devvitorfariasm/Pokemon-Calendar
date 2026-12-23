import { SearchX, SlidersHorizontal, TriangleAlert, WifiOff } from 'lucide-react';
import type { EventsBoard } from '@/features/events/controllers/useEventsBoard';
import type { Coordinates, PokemonEvent } from '@/features/events/models/event';
import { MAX_PAGES } from '@/features/events/services/eventsApi';
import { StatusMessage } from '@/shared/ui/StatusMessage';
import { PRIMARY_BUTTON_CLASS } from '@/shared/ui/styles';
import { EventList } from '@/features/events/views/EventList';
import { MonthCalendar } from '@/features/events/views/MonthCalendar';

interface SearchResultsProps {
  board: EventsBoard;
  layout: 'list' | 'month';
  isSaved: (eventId: string) => boolean;
  onToggleSaved: (event: PokemonEvent) => void;
  /** Casa de quem usa o app; quando existe, é a origem das distâncias. */
  home?: Coordinates | null;
}

export function SearchResults({ board, layout, isSaved, onToggleSaved, home }: SearchResultsProps) {
  const { filters, events, status, fetchedCount } = board;
  const origin = home ?? (filters.locationMode === 'nearby' ? filters.center : null);

  if (!board.isSearchable) {
    return (
      <StatusMessage icon={<SlidersHorizontal aria-hidden className="size-6" />} title="Falta um filtro para buscar">
        {filters.categories.length === 0
          ? 'Escolha pelo menos um tipo de evento.'
          : 'Use sua localização ou informe as coordenadas para buscar eventos por perto.'}
      </StatusMessage>
    );
  }

  if (status === 'error') {
    return (
      <StatusMessage
        tone="danger"
        icon={<WifiOff aria-hidden className="size-6" />}
        title="A busca falhou"
        action={<button type="button" onClick={board.retry} className={PRIMARY_BUTTON_CLASS}>Tentar de novo</button>}
      >
        {board.error}
      </StatusMessage>
    );
  }

  if (fetchedCount === 0 && (status === 'loading' || status === 'idle')) return <ListSkeleton />;

  if (events.length === 0) {
    return (
      <StatusMessage icon={<SearchX aria-hidden className="size-6" />} title="Nenhum evento com esses filtros">
        {fetchedCount > 0
          ? 'A busca trouxe eventos, mas nenhum bate com o texto ou os estados escolhidos.'
          : 'Tente ampliar o período, aumentar o raio ou incluir outros tipos de evento.'}
      </StatusMessage>
    );
  }

  const ResultsView = layout === 'month' ? MonthCalendar : EventList;

  return (
    <div className={`flex flex-col gap-4 transition-opacity ${board.isPending ? 'opacity-60' : ''}`}>
      {board.isTruncated && (
        <p className="flex items-start gap-2 rounded-xl bg-cup-bg px-4 py-3 text-sm text-cup">
          <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          A busca tem {board.total} eventos e só os primeiros {MAX_PAGES * 100} foram carregados. Escolha um país, um período ou menos tipos para ver tudo.
        </p>
      )}
      <ResultsView events={events} isSaved={isSaved} onToggleSaved={onToggleSaved} origin={origin} />
    </div>
  );
}

function ListSkeleton() {
  return (
    <div aria-busy="true" aria-label="Carregando eventos" className="flex flex-col gap-3">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="h-32 animate-pulse rounded-2xl border border-line bg-surface" />
      ))}
    </div>
  );
}
