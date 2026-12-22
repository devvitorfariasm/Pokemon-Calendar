import type { Coordinates, EventKind, Game } from '@/features/events/models/event';

export type CategoryId = `${Game}:${Exclude<EventKind, 'other'>}`;

export interface Category {
  id: CategoryId;
  game: Game;
  kind: Exclude<EventKind, 'other'>;
  label: string;
  /** Nome do tipo no caminho da API. */
  apiSegment: 'cups' | 'challenges' | 'pre';
}

export const CATEGORIES: Category[] = [
  { id: 'tcg:cup', game: 'tcg', kind: 'cup', label: 'Cups', apiSegment: 'cups' },
  { id: 'tcg:challenge', game: 'tcg', kind: 'challenge', label: 'Challenges', apiSegment: 'challenges' },
  { id: 'tcg:prerelease', game: 'tcg', kind: 'prerelease', label: 'Pré-lançamentos', apiSegment: 'pre' },
  { id: 'vg:cup', game: 'vg', kind: 'cup', label: 'Cups', apiSegment: 'cups' },
  { id: 'vg:challenge', game: 'vg', kind: 'challenge', label: 'Challenges', apiSegment: 'challenges' },
  { id: 'go:cup', game: 'go', kind: 'cup', label: 'Cups', apiSegment: 'cups' },
  { id: 'go:challenge', game: 'go', kind: 'challenge', label: 'Challenges', apiSegment: 'challenges' },
];

export type LocationMode = 'country' | 'nearby';

/** Filtros que viram uma nova consulta à API. */
export interface SearchFilters {
  categories: CategoryId[];
  locationMode: LocationMode;
  /** Código ISO de duas letras; vazio busca em todos os países. */
  country: string;
  center: Coordinates | null;
  radiusKm: number;
  /** YYYY-MM-DD; vazio significa "a partir de hoje". */
  startDate: string;
  /** YYYY-MM-DD; vazio significa "sem limite". */
  endDate: string;
}

/** Filtros aplicados no navegador, sobre o que a API já devolveu. */
export interface RefineFilters {
  text: string;
  states: string[];
}

export const DEFAULT_SEARCH_FILTERS: SearchFilters = {
  categories: ['tcg:cup'],
  locationMode: 'country',
  country: 'BR',
  center: null,
  radiusKm: 100,
  startDate: '',
  endDate: '',
};

export const EMPTY_REFINE_FILTERS: RefineFilters = { text: '', states: [] };

export const RADIUS_LIMITS = { min: 10, max: 500, step: 10 } as const;

/** Diz se os filtros bastam para consultar a API. */
export function canSearch(filters: SearchFilters): boolean {
  if (filters.categories.length === 0) return false;
  return filters.locationMode === 'country' || filters.center !== null;
}

export function toggleItem<T>(items: T[], item: T): T[] {
  return items.includes(item) ? items.filter((current) => current !== item) : [...items, item];
}
