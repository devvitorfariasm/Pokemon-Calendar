import { addHours } from '@/shared/lib/dates';
import { GAME_LABELS, KIND_LABELS, type PokemonEvent } from '@/features/events/models/event';
import { timeZoneOf } from '@/features/events/models/timezones';

/** A API não informa quando o evento termina; reservamos esta duração na agenda. */
export const DEFAULT_DURATION_HOURS = 4;

const GOOGLE_CALENDAR_URL = 'https://calendar.google.com/calendar/render';

/** "2026-12-27T10:00:00" -> "20261227T100000" */
const toCompact = (localDateTime: string) => localDateTime.replace(/[-:]/g, '');

function describe(event: PokemonEvent): string {
  return [
    `${KIND_LABELS[event.kind]} de ${GAME_LABELS[event.game]}${event.shop ? ` na loja ${event.shop}` : ''}.`,
    event.officialUrl ? `Página oficial: ${event.officialUrl}` : '',
    'Confirme dia, horário e inscrição com a loja.',
  ]
    .filter(Boolean)
    .join('\n');
}

function locationOf(event: PokemonEvent): string {
  return event.address || [event.shop, event.city, event.state].filter(Boolean).join(', ');
}

function titleOf(event: PokemonEvent): string {
  return `${event.name} (${GAME_LABELS[event.game]})`;
}

/** Link que abre o Google Agenda com o evento já preenchido, pronto para salvar. */
export function buildGoogleCalendarUrl(event: PokemonEvent): string {
  const start = toCompact(event.startsAt);
  const end = toCompact(addHours(event.startsAt, DEFAULT_DURATION_HOURS));
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: titleOf(event),
    dates: `${start}/${end}`,
    details: describe(event),
    location: locationOf(event),
  });
  const timeZone = timeZoneOf(event);
  if (timeZone) params.set('ctz', timeZone);
  return `${GOOGLE_CALENDAR_URL}?${params}`;
}

const escapeIcsText = (text: string) =>
  text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

function toIcsEvent(event: PokemonEvent, stamp: string): string[] {
  const timeZone = timeZoneOf(event);
  const dateParam = timeZone ? `;TZID=${timeZone}` : '';
  return [
    'BEGIN:VEVENT',
    `UID:${event.id}@pokemon-agenda`,
    `DTSTAMP:${stamp}`,
    `DTSTART${dateParam}:${toCompact(event.startsAt)}`,
    `DTEND${dateParam}:${toCompact(addHours(event.startsAt, DEFAULT_DURATION_HOURS))}`,
    `SUMMARY:${escapeIcsText(titleOf(event))}`,
    `DESCRIPTION:${escapeIcsText(describe(event))}`,
    `LOCATION:${escapeIcsText(locationOf(event))}`,
    ...(event.officialUrl ? [`URL:${event.officialUrl}`] : []),
    'END:VEVENT',
  ];
}

/** Arquivo .ics com vários eventos, para importar de uma vez em qualquer agenda. */
export function buildIcs(events: PokemonEvent[], now = new Date()): string {
  const stamp = `${now.toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`;
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Agenda Pokemon//PT-BR',
    'CALSCALE:GREGORIAN',
    ...events.flatMap((event) => toIcsEvent(event, stamp)),
    'END:VCALENDAR',
  ].join('\r\n');
}

export function downloadIcs(events: PokemonEvent[], fileName = 'agenda-pokemon.ics'): void {
  const blob = new Blob([buildIcs(events)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement('a'), { href: url, download: fileName });
  link.click();
  URL.revokeObjectURL(url);
}
