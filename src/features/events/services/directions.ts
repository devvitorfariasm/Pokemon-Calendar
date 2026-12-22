import type { PokemonEvent } from '@/features/events/models/event';

const GOOGLE_MAPS_DIRECTIONS_URL = 'https://www.google.com/maps/dir/';

/** Destino em texto (o Maps acha a loja pelo nome) ou, sem endereço, pelas coordenadas. */
function destinationOf(event: PokemonEvent): string {
  if (event.address) return [event.shop, event.address, event.city, event.state].filter(Boolean).join(', ');
  if (event.coordinates) return `${event.coordinates.latitude},${event.coordinates.longitude}`;
  return [event.shop, event.city, event.state].filter(Boolean).join(', ');
}

/**
 * Link que abre o Google Maps com a rota até o local do evento.
 * Sem `origin`, o Maps parte da localização atual de quem abre o link.
 */
export function buildDirectionsUrl(event: PokemonEvent): string | null {
  const destination = destinationOf(event);
  if (!destination) return null;
  return `${GOOGLE_MAPS_DIRECTIONS_URL}?${new URLSearchParams({ api: '1', destination })}`;
}
