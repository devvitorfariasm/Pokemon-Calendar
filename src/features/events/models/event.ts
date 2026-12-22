import type { Coordinates } from '@/shared/lib/geo';

export type { Coordinates };

export type Game = 'tcg' | 'vg' | 'go';
export type EventKind = 'cup' | 'challenge' | 'prerelease' | 'other';

/** Evento como a API do pokedata devolve (só os campos que usamos). */
export interface ApiEventDto {
  guid: string;
  name: string;
  type: string;
  product: string;
  date: string;
  time: string | null;
  when: string | null;
  shop: string | null;
  street_address: string | null;
  city: string | null;
  state: string | null;
  country_code: string | null;
  latitude: string | null;
  longitude: string | null;
  pokemon_url: string | null;
}

/** Evento no formato que o resto do app usa. Datas e horas são locais do evento. */
export interface PokemonEvent {
  id: string;
  name: string;
  game: Game;
  kind: EventKind;
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm */
  time: string;
  /** YYYY-MM-DDTHH:mm:ss, sem fuso */
  startsAt: string;
  shop: string;
  address: string;
  city: string;
  state: string;
  countryCode: string;
  coordinates: Coordinates | null;
  officialUrl: string | null;
}

export const GAME_LABELS: Record<Game, string> = {
  tcg: 'TCG',
  vg: 'VGC',
  go: 'GO',
};

export const KIND_LABELS: Record<EventKind, string> = {
  cup: 'League Cup',
  challenge: 'League Challenge',
  prerelease: 'Pré-lançamento',
  other: 'Evento',
};

function toGame(product: string): Game {
  return product === 'vg' || product === 'go' ? product : 'tcg';
}

function toKind(type: string): EventKind {
  if (/cup/i.test(type)) return 'cup';
  if (/challenge/i.test(type)) return 'challenge';
  if (/pre/i.test(type)) return 'prerelease';
  return 'other';
}

function toCoordinates(latitude: string | null, longitude: string | null): Coordinates | null {
  const lat = Number(latitude);
  const lon = Number(longitude);
  const isValid = latitude && longitude && Number.isFinite(lat) && Number.isFinite(lon);
  return isValid ? { latitude: lat, longitude: lon } : null;
}

export function toPokemonEvent(dto: ApiEventDto): PokemonEvent {
  const time = (dto.time ?? '00:00:00').slice(0, 5);
  return {
    id: dto.guid,
    name: dto.name.trim(),
    game: toGame(dto.product),
    kind: toKind(dto.type),
    date: dto.date,
    time,
    startsAt: dto.when ? dto.when.replace(' ', 'T') : `${dto.date}T${time}:00`,
    shop: dto.shop?.trim() ?? '',
    address: dto.street_address?.trim() ?? '',
    city: dto.city?.trim() ?? '',
    state: dto.state?.trim() ?? '',
    countryCode: dto.country_code ?? '',
    coordinates: toCoordinates(dto.latitude, dto.longitude),
    officialUrl: dto.pokemon_url || null,
  };
}
