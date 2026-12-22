import { toPokemonEvent, type ApiEventDto, type Game, type PokemonEvent } from '@/features/events/models/event';
import { CATEGORIES, type SearchFilters } from '@/features/events/models/filters';

const API_ROOT = 'https://www.pokedata.ovh/events/apiv2';

/** A API pagina de 100 em 100. Acima disso pedimos para refinar a busca. */
export const MAX_PAGES = 10;

interface ApiResponse {
  metadata: { total_items: number; total_pages: number; current_page: number };
  events: ApiEventDto[];
}

export interface SearchResult {
  events: PokemonEvent[];
  /** Total que a API diz ter, mesmo que nem tudo tenha sido baixado. */
  total: number;
  truncated: boolean;
}

export const EMPTY_RESULT: SearchResult = { events: [], total: 0, truncated: false };

function categorySegments(filters: SearchFilters): string[] {
  const games: Game[] = ['tcg', 'vg', 'go'];
  return games.flatMap((game) => {
    const kinds = CATEGORIES.filter(
      (category) => category.game === game && filters.categories.includes(category.id),
    ).map((category) => category.apiSegment);
    return kinds.length > 0 ? [`_${game}`, ...kinds] : [];
  });
}

function locationSegments(filters: SearchFilters): string[] {
  if (filters.locationMode === 'nearby' && filters.center) {
    const { latitude, longitude } = filters.center;
    return ['_latitude', String(latitude), '_longitude', String(longitude), '_radius', String(filters.radiusKm), '_unit', 'km'];
  }
  return filters.country ? ['_country', filters.country] : [];
}

function dateSegments(filters: SearchFilters): string[] {
  return [
    ...(filters.startDate ? ['_start', filters.startDate] : []),
    ...(filters.endDate ? ['_end', filters.endDate] : []),
  ];
}

export function buildEventsUrl(filters: SearchFilters, page = 1): string {
  const segments = [
    ...categorySegments(filters),
    ...locationSegments(filters),
    ...dateSegments(filters),
    ...(page > 1 ? ['_page', String(page)] : []),
  ];
  return `${API_ROOT}/${segments.map(encodeURIComponent).join('/')}`;
}

/**
 * O servidor às vezes escreve um aviso de PHP antes do JSON.
 * Por isso lemos como texto e começamos a interpretar na primeira chave.
 */
export function parseApiResponse(body: string): ApiResponse {
  const jsonStart = body.indexOf('{');
  if (jsonStart === -1) throw new Error('A API respondeu em um formato inesperado.');
  return JSON.parse(body.slice(jsonStart)) as ApiResponse;
}

async function fetchPage(filters: SearchFilters, page: number, signal: AbortSignal): Promise<ApiResponse> {
  const response = await fetch(buildEventsUrl(filters, page), { signal });
  if (!response.ok) throw new Error(`A API respondeu com erro ${response.status}.`);
  return parseApiResponse(await response.text());
}

function uniqueById(events: PokemonEvent[]): PokemonEvent[] {
  return [...new Map(events.map((event) => [event.id, event])).values()];
}

export async function fetchEvents(filters: SearchFilters, signal: AbortSignal): Promise<SearchResult> {
  const firstPage = await fetchPage(filters, 1, signal);
  const totalPages = firstPage.metadata.total_pages;
  const pagesToFetch = Math.min(totalPages, MAX_PAGES);

  const otherPages = await Promise.all(
    Array.from({ length: pagesToFetch - 1 }, (_, index) => fetchPage(filters, index + 2, signal)),
  );

  const dtos = [firstPage, ...otherPages].flatMap((page) => page.events);
  return {
    events: uniqueById(dtos.map(toPokemonEvent)),
    total: firstPage.metadata.total_items,
    truncated: totalPages > MAX_PAGES,
  };
}
