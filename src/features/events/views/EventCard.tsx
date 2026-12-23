import { Bookmark, CalendarPlus, ExternalLink, MapPin, Route, Store } from 'lucide-react';
import { countryName } from '@/features/events/models/countries';
import { GAME_LABELS, KIND_LABELS, type Coordinates, type PokemonEvent } from '@/features/events/models/event';
import { distanceInKm, formatDistance } from '@/shared/lib/geo';
import { stateLabel } from '@/features/events/models/states';
import { buildGoogleCalendarUrl } from '@/features/calendar/services/calendar';
import { GHOST_BUTTON_CLASS, PRIMARY_BUTTON_CLASS } from '@/shared/ui/styles';
import { KIND_BADGE_CLASS } from './kindStyles';

interface EventCardProps {
  event: PokemonEvent;
  isSaved: boolean;
  onToggleSaved: (event: PokemonEvent) => void;
  /** Ponto de referência da distância: a casa de quem usa o app ou o centro da busca por proximidade. */
  origin?: Coordinates | null;
}

function placeOf(event: PokemonEvent): string {
  const country = event.countryCode && event.countryCode !== 'BR' ? countryName(event.countryCode) : '';
  return [event.city, stateLabel(event.state), country].filter(Boolean).join(', ');
}

export function EventCard({ event, isSaved, onToggleSaved, origin }: EventCardProps) {
  const distance = origin && event.coordinates ? formatDistance(distanceInKm(origin, event.coordinates)) : null;
  const saveLabel = isSaved ? 'Remover dos salvos' : 'Salvar evento';

  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 transition-shadow hover:shadow-md sm:flex-row sm:items-center">
      <div className="flex shrink-0 items-baseline gap-2 sm:w-20 sm:flex-col sm:items-start sm:gap-0">
        <span className="font-display text-2xl font-bold tabular-nums leading-none">{event.time}</span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-md px-2 py-0.5 text-xs font-bold ${KIND_BADGE_CLASS[event.kind]}`}>
            {KIND_LABELS[event.kind]}
          </span>
          <span className="text-xs font-bold uppercase tracking-wider text-ink-soft">{GAME_LABELS[event.game]}</span>
        </div>
        <h3 className="font-display text-lg font-semibold leading-snug wrap-break-word">{event.name}</h3>
        <p className="flex items-center gap-1.5 text-sm font-medium">
          <Store aria-hidden className="size-4 shrink-0 text-ink-soft" />
          <span className="wrap-break-word">{event.shop || 'Loja não informada'}</span>
        </p>
        <p className="flex items-start gap-1.5 text-sm text-ink-soft">
          <MapPin aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span className="wrap-break-word">
            <span className="font-medium text-ink">{placeOf(event)}</span>
            {event.address && <span className="block text-xs">{event.address}</span>}
          </span>
        </p>
        {distance && (
          <p className="flex items-center gap-1.5 text-sm text-ink-soft" title="Distância em linha reta">
            <Route aria-hidden className="size-4 shrink-0" />
            <span>
              Loja fica a <span className="font-semibold tabular-nums text-ink">{distance}</span> de distância
            </span>
          </p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <a href={buildGoogleCalendarUrl(event)} target="_blank" rel="noreferrer" className={`${PRIMARY_BUTTON_CLASS} flex-1`}>
          <CalendarPlus aria-hidden className="size-4" /> Google Agenda
        </a>
        <button
          type="button"
          aria-pressed={isSaved}
          aria-label={saveLabel}
          title={saveLabel}
          onClick={() => onToggleSaved(event)}
          className={`${GHOST_BUTTON_CLASS} ${isSaved ? 'border-accent text-accent' : ''}`}
        >
          <Bookmark aria-hidden className="size-4" fill={isSaved ? 'currentColor' : 'none'} />
        </button>
        {event.officialUrl && (
          <a
            href={event.officialUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Abrir página oficial do evento"
            title="Página oficial do evento"
            className={GHOST_BUTTON_CLASS}
          >
            <ExternalLink aria-hidden className="size-4" />
          </a>
        )}
      </div>
    </article>
  );
}
