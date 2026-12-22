import { describe, expect, it } from 'vitest';
import { toPokemonEvent } from '@/features/events/models/event';
import { buildGoogleCalendarUrl, buildIcs } from '@/features/calendar/services/calendar';

const event = toPokemonEvent({
  guid: 'abc-123',
  name: 'League Cup - Geração Pinguim',
  type: 'League Cup',
  product: 'tcg',
  date: '2026-12-27',
  time: '21:30:00',
  when: '2026-12-27 21:30:00',
  shop: 'GERAÇÃO PINGUIM',
  street_address: 'R. Dr. José Carlos, 178 - Praia Grande - SP',
  city: 'Praia Grande',
  state: 'Sao Paulo',
  country_code: 'BR',
  latitude: '-24.0052',
  longitude: '-46.4151',
  pokemon_url: 'https://www.pokemon.com/evento',
});

describe('buildGoogleCalendarUrl', () => {
  const params = new URL(buildGoogleCalendarUrl(event)).searchParams;

  it('reserva 4 horas, virando o dia quando preciso', () => {
    expect(params.get('dates')).toBe('20261227T213000/20261228T013000');
  });

  it('informa o fuso do estado brasileiro', () => {
    expect(params.get('ctz')).toBe('America/Sao_Paulo');
    const manaus = new URL(buildGoogleCalendarUrl({ ...event, state: 'Amazonas' })).searchParams;
    expect(manaus.get('ctz')).toBe('America/Manaus');
  });

  it('não chuta fuso fora do Brasil', () => {
    const abroad = new URL(buildGoogleCalendarUrl({ ...event, countryCode: 'FR' })).searchParams;
    expect(abroad.has('ctz')).toBe(false);
  });
});

describe('buildIcs', () => {
  it('gera um VEVENT por evento e escapa vírgulas', () => {
    const ics = buildIcs([event, { ...event, id: 'def-456' }], new Date('2026-12-22T12:00:00Z'));
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(2);
    expect(ics).toContain('DTSTART;TZID=America/Sao_Paulo:20261227T213000');
    expect(ics).toContain('LOCATION:R. Dr. José Carlos\\, 178 - Praia Grande - SP');
    expect(ics).toContain('DTSTAMP:20261222T120000Z');
  });
});
