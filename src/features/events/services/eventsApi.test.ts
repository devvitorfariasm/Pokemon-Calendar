import { describe, expect, it } from 'vitest';
import { DEFAULT_SEARCH_FILTERS, type SearchFilters } from '@/features/events/models/filters';
import { buildEventsUrl, parseApiResponse } from '@/features/events/services/eventsApi';

const ROOT = 'https://www.pokedata.ovh/events/apiv2';
const withFilters = (patch: Partial<SearchFilters>): SearchFilters => ({ ...DEFAULT_SEARCH_FILTERS, ...patch });

describe('buildEventsUrl', () => {
  it('busca Cups de TCG no Brasil por padrão', () => {
    expect(buildEventsUrl(DEFAULT_SEARCH_FILTERS)).toBe(`${ROOT}/_tcg/cups/_country/BR`);
  });

  it('agrupa os tipos por jogo', () => {
    const url = buildEventsUrl(withFilters({ categories: ['vg:cup', 'tcg:challenge', 'tcg:cup', 'tcg:prerelease'] }));
    expect(url).toBe(`${ROOT}/_tcg/cups/challenges/pre/_vg/cups/_country/BR`);
  });

  it('usa raio em km quando a busca é por proximidade', () => {
    const url = buildEventsUrl(
      withFilters({ locationMode: 'nearby', center: { latitude: -23.55, longitude: -46.63 }, radiusKm: 80 }),
    );
    expect(url).toBe(`${ROOT}/_tcg/cups/_latitude/-23.55/_longitude/-46.63/_radius/80/_unit/km`);
  });

  it('inclui período e página', () => {
    const url = buildEventsUrl(withFilters({ country: '', startDate: '2027-01-01', endDate: '2027-03-31' }), 3);
    expect(url).toBe(`${ROOT}/_tcg/cups/_start/2027-01-01/_end/2027-03-31/_page/3`);
  });
});

describe('parseApiResponse', () => {
  it('ignora o aviso de PHP que vem antes do JSON', () => {
    const body = '<br />\n<b>Warning</b>: preg_match() on line <b>204</b><br />\n{"metadata":{"total_items":0,"total_pages":0,"current_page":1},"events":[]}';
    expect(parseApiResponse(body).events).toEqual([]);
  });

  it('avisa quando não há JSON', () => {
    expect(() => parseApiResponse('Service unavailable')).toThrow();
  });
});
