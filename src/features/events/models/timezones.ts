import { normalizeText } from '@/shared/lib/text';
import type { PokemonEvent } from './event';

/**
 * A API devolve o horário local do evento, sem fuso. Para o Brasil dá para
 * deduzir o fuso pelo estado; nos outros países o horário fica "flutuante"
 * (a agenda assume o fuso de quem importa).
 */
const BRAZIL_DEFAULT_TIME_ZONE = 'America/Sao_Paulo';

const BRAZIL_TIME_ZONES_BY_STATE: Record<string, string> = {
  acre: 'America/Rio_Branco',
  amazonas: 'America/Manaus',
  rondonia: 'America/Porto_Velho',
  roraima: 'America/Boa_Vista',
  'mato grosso': 'America/Cuiaba',
  'mato grosso do sul': 'America/Campo_Grande',
};

export function timeZoneOf(event: Pick<PokemonEvent, 'countryCode' | 'state'>): string | null {
  if (event.countryCode !== 'BR') return null;
  return BRAZIL_TIME_ZONES_BY_STATE[normalizeText(event.state)] ?? BRAZIL_DEFAULT_TIME_ZONE;
}
