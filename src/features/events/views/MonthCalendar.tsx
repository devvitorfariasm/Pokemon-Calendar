import { CalendarX, ChevronLeft, ChevronRight } from 'lucide-react';
import { useMonthCalendar } from '@/features/events/controllers/useMonthCalendar';
import { WEEKDAY_INITIALS, formatDayHeading, formatMonthTitle, todayIso } from '@/shared/lib/dates';
import type { Coordinates, EventKind, PokemonEvent } from '@/features/events/models/event';
import { StatusMessage } from '@/shared/ui/StatusMessage';
import { GHOST_BUTTON_CLASS } from '@/shared/ui/styles';
import { KIND_DOT_CLASS } from './kindStyles';
import { EventList } from '@/features/events/views/EventList';

interface MonthCalendarProps {
  events: PokemonEvent[];
  isSaved: (eventId: string) => boolean;
  onToggleSaved: (event: PokemonEvent) => void;
  origin?: Coordinates | null;
}

export function MonthCalendar({ events, isSaved, onToggleSaved, origin }: MonthCalendarProps) {
  const calendar = useMonthCalendar(events);
  const today = todayIso();

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-2xl border border-line bg-surface p-3 sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold first-letter:uppercase">{formatMonthTitle(calendar.month)}</h2>
          <div className="flex gap-1.5">
            <button type="button" onClick={calendar.goToToday} className={GHOST_BUTTON_CLASS}>Hoje</button>
            <button type="button" onClick={() => calendar.goToMonth(-1)} aria-label="Mês anterior" className={GHOST_BUTTON_CLASS}>
              <ChevronLeft aria-hidden className="size-4" />
            </button>
            <button type="button" onClick={() => calendar.goToMonth(1)} aria-label="Próximo mês" className={GHOST_BUTTON_CLASS}>
              <ChevronRight aria-hidden className="size-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
          {WEEKDAY_INITIALS.map((weekday) => (
            <span key={weekday} className="pb-1 text-center text-xs font-bold uppercase tracking-wider text-ink-soft">
              {weekday}
            </span>
          ))}
          {calendar.weeks.flat().map((date, index) =>
            date ? (
              <DayCell
                key={date}
                date={date}
                events={calendar.eventsByDate.get(date) ?? []}
                isToday={date === today}
                isSelected={date === calendar.selectedDate}
                onSelect={calendar.toggleDate}
              />
            ) : (
              <span key={`blank-${index}`} />
            ),
          )}
        </div>
      </div>

      {calendar.selectedDate && (
        <p className="text-sm text-ink-soft">
          Mostrando só <span className="font-semibold text-ink">{formatDayHeading(calendar.selectedDate)}</span>. Clique no dia de novo para ver o mês inteiro.
        </p>
      )}

      {calendar.visibleEvents.length > 0 ? (
        <EventList events={calendar.visibleEvents} isSaved={isSaved} onToggleSaved={onToggleSaved} origin={origin} />
      ) : (
        <StatusMessage icon={<CalendarX aria-hidden className="size-6" />} title="Nenhum evento neste período">
          Avance o mês ou ajuste os filtros para ver mais torneios.
        </StatusMessage>
      )}
    </div>
  );
}

interface DayCellProps {
  date: string;
  events: PokemonEvent[];
  isToday: boolean;
  isSelected: boolean;
  onSelect: (date: string) => void;
}

function DayCell({ date, events, isToday, isSelected, onSelect }: DayCellProps) {
  const dayNumber = Number(date.slice(-2));
  const kinds = [...new Set(events.map((event) => event.kind))] as EventKind[];
  const hasEvents = events.length > 0;

  const tone = isSelected
    ? 'border-accent bg-accent text-accent-ink'
    : hasEvents
      ? 'border-line bg-surface-2 hover:border-accent'
      : 'border-transparent text-ink-soft';

  return (
    <button
      type="button"
      disabled={!hasEvents}
      aria-pressed={isSelected}
      aria-label={`${formatDayHeading(date)}, ${events.length} ${events.length === 1 ? 'evento' : 'eventos'}`}
      onClick={() => onSelect(date)}
      className={`flex aspect-square min-h-12 flex-col items-start justify-between rounded-xl border p-1.5 text-left transition-colors disabled:cursor-default sm:aspect-auto sm:min-h-20 sm:p-2 ${tone}`}
    >
      <span className={`text-sm font-semibold tabular-nums ${isToday ? 'underline decoration-2 underline-offset-4' : ''}`}>
        {dayNumber}
      </span>
      {hasEvents && (
        <span className="flex w-full items-center justify-between gap-1">
          <span className="flex gap-0.5">
            {kinds.map((kind) => (
              <span key={kind} className={`size-1.5 rounded-full sm:size-2 ${isSelected ? 'bg-accent-ink' : KIND_DOT_CLASS[kind]}`} />
            ))}
          </span>
          <span className="text-xs font-bold tabular-nums">{events.length}</span>
        </span>
      )}
    </button>
  );
}
