import { House, RefreshCw } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { HomeLocation } from '@/features/events/controllers/useHomeLocation';
import { FilterSection } from '@/features/events/views/FilterSection';
import { GHOST_BUTTON_CLASS, INPUT_CLASS } from '@/shared/ui/styles';

interface HomeFilterProps {
  home: HomeLocation;
}

export function HomeFilter({ home }: HomeFilterProps) {
  return (
    <FilterSection title="Minha casa">
      <HomeForm key={home.address} home={home} />
    </FilterSection>
  );
}

function HomeForm({ home }: HomeFilterProps) {
  const [draft, setDraft] = useState(home.address);
  const isSet = home.coordinates !== null;
  const isUnchanged = isSet && draft.trim() === home.address;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void home.saveAddress(draft);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <label className="flex flex-col gap-1 text-sm font-medium">
        Endereço
        <input
          id="filter-home-address"
          type="text"
          autoComplete="street-address"
          placeholder="Rua, número, cidade - UF"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          className={INPUT_CLASS}
        />
      </label>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={home.isLocating || draft.trim() === '' || isUnchanged}
          className={`${GHOST_BUTTON_CLASS} flex-1`}
        >
          {home.isLocating ? <RefreshCw aria-hidden className="size-4 animate-spin" /> : <House aria-hidden className="size-4" />}
          {home.isLocating ? 'Localizando…' : 'Calcular distâncias'}
        </button>
        {isSet && (
          <button type="button" onClick={home.clear} className={GHOST_BUTTON_CLASS}>
            Remover
          </button>
        )}
      </div>

      {home.error && <p role="alert" className="rounded-lg bg-danger-bg px-3 py-2 text-sm text-danger">{home.error}</p>}

      <p className="text-xs text-ink-soft">
        {isSet
          ? 'Cada evento mostra a distância em linha reta da sua casa até a loja.'
          : 'Informe seu endereço para ver a quantos km fica cada loja. Ele fica salvo só neste navegador.'}
      </p>
    </form>
  );
}
