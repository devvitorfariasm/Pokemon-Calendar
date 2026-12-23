import type { Coordinates } from '@/shared/lib/geo';

const NOMINATIM_SEARCH_URL = 'https://nominatim.openstreetmap.org/search';
/** O Nominatim público aceita no máximo uma consulta por segundo. */
const PAUSE_BETWEEN_ATTEMPTS_MS = 1100;

const ABBREVIATIONS: [RegExp, string][] = [
  [/^r\.?\s+/i, 'Rua '],
  [/^av\.?\s+/i, 'Avenida '],
  [/^al\.?\s+/i, 'Alameda '],
  [/^tv\.?\s+/i, 'Travessa '],
  [/^pç\.?\s+|^pca\.?\s+/i, 'Praça '],
  [/^rod\.?\s+/i, 'Rodovia '],
  [/^estr\.?\s+/i, 'Estrada '],
];

const CEP_PATTERN = /\b\d{5}-?\d{3}\b/g;

function expandAbbreviation(street: string): string {
  for (const [pattern, full] of ABBREVIATIONS) {
    if (pattern.test(street)) return street.replace(pattern, full);
  }
  return street;
}

/**
 * Formas de escrever o mesmo endereço, da mais precisa à mais genérica.
 * O geocodificador nem sempre entende "R.", CEP ou bairro, então tentamos em sequência.
 */
export function addressQueries(address: string): string[] {
  const raw = address.trim().replace(/\s+/g, ' ');
  if (!raw) return [];

  const parts = raw
    .replace(CEP_PATTERN, '')
    .split(/\s+-\s+|,/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length === 0) return [raw];

  parts[0] = expandAbbreviation(parts[0]);
  const withoutCep = parts.join(', ');

  // Rua + cidade + estado: sem número e sem bairro, que são o que mais falta no mapa.
  const named = parts.filter((part) => !/^\d+\w?$/.test(part));
  const streetAndCity = named.length > 3 ? [named[0], ...named.slice(-2)].join(', ') : named.join(', ');

  return [...new Set([raw, withoutCep, streetAndCity])];
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function search(query: string, signal?: AbortSignal): Promise<Coordinates | null> {
  const params = new URLSearchParams({ format: 'jsonv2', limit: '1', q: query });
  const response = await fetch(`${NOMINATIM_SEARCH_URL}?${params}`, { signal, headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`Geocodificação falhou (${response.status})`);

  const [place] = (await response.json()) as { lat: string; lon: string }[];
  const latitude = Number(place?.lat);
  const longitude = Number(place?.lon);
  if (!place || !Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  return { latitude: Number(latitude.toFixed(5)), longitude: Number(longitude.toFixed(5)) };
}

/** Converte um endereço em coordenadas (OpenStreetMap). Devolve `null` se nada for encontrado. */
export async function geocodeAddress(address: string, signal?: AbortSignal): Promise<Coordinates | null> {
  const queries = addressQueries(address);
  for (const [index, query] of queries.entries()) {
    if (index > 0) await wait(PAUSE_BETWEEN_ATTEMPTS_MS);
    const coordinates = await search(query, signal);
    if (coordinates) return coordinates;
  }
  return null;
}
