/** Países com eventos oficiais mais comuns. A API aceita qualquer código ISO de duas letras. */
const COUNTRY_CODES = [
  'BR', 'AR', 'BO', 'CL', 'CO', 'CR', 'EC', 'MX', 'PA', 'PE', 'PY', 'UY',
  'US', 'CA', 'PT', 'ES', 'FR', 'IT', 'DE', 'GB', 'IE', 'NL', 'BE', 'CH',
  'AT', 'PL', 'CZ', 'DK', 'SE', 'NO', 'FI', 'AU', 'NZ', 'ZA', 'SG', 'MY',
] as const;

export interface CountryOption {
  code: string;
  name: string;
}

const regionNames = new Intl.DisplayNames(['pt-BR'], { type: 'region' });

export function countryName(code: string): string {
  return regionNames.of(code) ?? code;
}

const [home, ...others] = COUNTRY_CODES.map((code) => ({ code, name: countryName(code) }));

/** Brasil primeiro, o resto em ordem alfabética. */
export const COUNTRY_OPTIONS: CountryOption[] = [
  home,
  ...others.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
];
