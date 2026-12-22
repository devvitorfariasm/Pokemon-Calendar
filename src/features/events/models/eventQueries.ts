import type { PokemonEvent } from '@/features/events/models/event';
import type { RefineFilters } from '@/features/events/models/filters';
import { normalizeText } from '@/shared/lib/text';

export interface DayGroup {
  date: string;
  events: PokemonEvent[];
}

export interface StateOption {
  name: string;
  count: number;
}

const byStart = (a: PokemonEvent, b: PokemonEvent) => a.startsAt.localeCompare(b.startsAt);

export function sortByStart(events: PokemonEvent[]): PokemonEvent[] {
  return [...events].sort(byStart);
}

function matchesText(event: PokemonEvent, text: string): boolean {
  const haystack = normalizeText([event.name, event.shop, event.city, event.address].join(' '));
  return normalizeText(text)
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}

export function refineEvents(events: PokemonEvent[], { text, states }: RefineFilters): PokemonEvent[] {
  return events.filter(
    (event) =>
      (states.length === 0 || states.includes(event.state)) && (text.trim() === '' || matchesText(event, text)),
  );
}

export function groupByDate(events: PokemonEvent[]): DayGroup[] {
  const groups = new Map<string, PokemonEvent[]>();
  for (const event of sortByStart(events)) {
    const group = groups.get(event.date);
    if (group) group.push(event);
    else groups.set(event.date, [event]);
  }
  return [...groups].map(([date, dayEvents]) => ({ date, events: dayEvents }));
}

export function countByState(events: PokemonEvent[]): StateOption[] {
  const counts = new Map<string, number>();
  for (const { state } of events) {
    if (state) counts.set(state, (counts.get(state) ?? 0) + 1);
  }
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
}
