import { Globe, LocateFixed, Navigation, RefreshCw } from 'lucide-react';
import { useCallback, useState, type FormEvent } from 'react';
import { useGeolocation } from '@/features/events/controllers/useGeolocation';
import { COUNTRY_OPTIONS } from '@/features/events/models/countries';
import type { Coordinates } from '@/features/events/models/event';
import { RADIUS_LIMITS, type LocationMode, type SearchFilters } from '@/features/events/models/filters';
import { SegmentedControl, type Segment } from '@/shared/ui/SegmentedControl';
import { GHOST_BUTTON_CLASS, INPUT_CLASS, PRIMARY_BUTTON_CLASS } from '@/shared/ui/styles';
import { FilterSection } from '@/features/events/views/FilterSection';

interface LocationFilterProps {
  filters: SearchFilters;
  onChange: (patch: Partial<SearchFilters>) => void;
}

const MODES: Segment<LocationMode>[] = [
  { id: 'country', label: (<><Globe aria-hidden className="size-4" /> País</>) },
  { id: 'nearby', label: (<><Navigation aria-hidden className="size-4" /> Perto de mim</>) },
];

export function LocationFilter({ filters, onChange }: LocationFilterProps) {
  return (
    <FilterSection title="Onde">
      <SegmentedControl
        label="Como escolher a região"
        segments={MODES}
        value={filters.locationMode}
        onChange={(locationMode) => onChange({ locationMode })}
        fullWidth
      />
      {filters.locationMode === 'country' ? (
        <CountrySelect value={filters.country} onChange={(country) => onChange({ country })} />
      ) : (
        <NearbyFields filters={filters} onChange={onChange} />
      )}
    </FilterSection>
  );
}

function CountrySelect({ value, onChange }: { value: string; onChange: (country: string) => void }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-medium">
      País
      <select id="filter-country" value={value} onChange={(event) => onChange(event.target.value)} className={INPUT_CLASS}>
        <option value="">Todos os países</option>
        {COUNTRY_OPTIONS.map((country) => (
          <option key={country.code} value={country.code}>
            {country.name}
          </option>
        ))}
      </select>
    </label>
  );
}

function NearbyFields({ filters, onChange }: LocationFilterProps) {
  const setCenter = useCallback((center: Coordinates) => onChange({ center }), [onChange]);
  const { isLocating, error, locate } = useGeolocation(setCenter);
  const { center, radiusKm } = filters;

  return (
    <div className="flex flex-col gap-3">
      <button type="button" onClick={locate} disabled={isLocating} className={PRIMARY_BUTTON_CLASS}>
        {isLocating ? <RefreshCw aria-hidden className="size-4 animate-spin" /> : <LocateFixed aria-hidden className="size-4" />}
        {center ? 'Atualizar minha localização' : 'Usar minha localização'}
      </button>

      {error && <p role="alert" className="rounded-lg bg-danger-bg px-3 py-2 text-sm text-danger">{error}</p>}

      {center && (
        <p className="text-sm text-ink-soft">
          Centro da busca: <span className="tabular-nums text-ink">{center.latitude}, {center.longitude}</span>
        </p>
      )}

      <label className="flex flex-col gap-1 text-sm font-medium">
        <span className="flex justify-between">
          Raio <span className="tabular-nums text-ink-soft">{radiusKm} km</span>
        </span>
        <input
          id="filter-radius"
          type="range"
          {...RADIUS_LIMITS}
          value={radiusKm}
          onChange={(event) => onChange({ radiusKm: Number(event.target.value) })}
          className="accent-(--accent)"
        />
      </label>

      <ManualCoordinates key={`${center?.latitude},${center?.longitude}`} center={center} onApply={setCenter} />
    </div>
  );
}

function ManualCoordinates({ center, onApply }: { center: Coordinates | null; onApply: (center: Coordinates) => void }) {
  const [latitude, setLatitude] = useState(center ? String(center.latitude) : '');
  const [longitude, setLongitude] = useState(center ? String(center.longitude) : '');

  const parsed = { latitude: Number(latitude), longitude: Number(longitude) };
  const isValid =
    latitude !== '' && longitude !== '' && Math.abs(parsed.latitude) <= 90 && Math.abs(parsed.longitude) <= 180;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (isValid) onApply(parsed);
  };

  return (
    <details className="text-sm">
      <summary className="cursor-pointer font-medium text-ink-soft hover:text-ink">Informar coordenadas</summary>
      <form onSubmit={handleSubmit} className="mt-2 grid grid-cols-2 gap-2">
        <input
          id="filter-latitude"
          type="number"
          step="any"
          placeholder="Latitude"
          aria-label="Latitude"
          value={latitude}
          onChange={(event) => setLatitude(event.target.value)}
          className={INPUT_CLASS}
        />
        <input
          id="filter-longitude"
          type="number"
          step="any"
          placeholder="Longitude"
          aria-label="Longitude"
          value={longitude}
          onChange={(event) => setLongitude(event.target.value)}
          className={INPUT_CLASS}
        />
        <button type="submit" disabled={!isValid} className={`${GHOST_BUTTON_CLASS} col-span-2`}>
          Buscar a partir deste ponto
        </button>
      </form>
    </details>
  );
}
