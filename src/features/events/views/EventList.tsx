import { useMemo } from 'react';
import { formatDayHeading, formatRelativeDay } from '@/shared/lib/dates';
import type { Coordinates, PokemonEvent } from '@/features/events/models/event';
import { groupByDate } from '@/features/events/models/eventQueries';
import { EventCard } from '@/features/events/views/EventCard';

interface EventListProps {
  events: PokemonEvent[];
  isSaved: (eventId: string) => boolean;
  onToggleSaved: (event: PokemonEvent) => void;
  origin?: Coordinates | null;
}

export function EventList({ events, isSaved, onToggleSaved, origin }: EventListProps) {
  const days = useMemo(() => groupByDate(events), [events]);

  return (
    <div className="flex flex-col gap-8">
      {days.map((day) => (
        <section key={day.date} className="flex flex-col gap-3">
          <header className="sticky top-0 z-10 -mx-1 flex items-baseline justify-between gap-3 bg-bg/90 px-1 py-2 backdrop-blur">
            <h2 className="font-display text-xl font-bold first-letter:uppercase">{formatDayHeading(day.date)}</h2>
            <span className="shrink-0 text-sm text-ink-soft">
              {formatRelativeDay(day.date)} · {day.events.length} {day.events.length === 1 ? 'evento' : 'eventos'}
            </span>
          </header>
          {day.events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              isSaved={isSaved(event.id)}
              onToggleSaved={onToggleSaved}
              origin={origin}
            />
          ))}
        </section>
      ))}
    </div>
  );
}
