import { useCallback, useMemo } from 'react';
import type { PokemonEvent } from '@/features/events/models/event';
import { sortByStart } from '@/features/events/models/eventQueries';
import { usePersistentState } from '@/shared/hooks/usePersistentState';

/** Eventos que a pessoa marcou para ir. Ficam guardados no navegador. */
export function useSavedEvents() {
  const [saved, setSaved] = usePersistentState<PokemonEvent[]>('pokemon-agenda.saved', []);

  const savedIds = useMemo(() => new Set(saved.map((event) => event.id)), [saved]);
  const sortedSaved = useMemo(() => sortByStart(saved), [saved]);

  const isSaved = useCallback((eventId: string) => savedIds.has(eventId), [savedIds]);

  const toggleSaved = useCallback(
    (event: PokemonEvent) =>
      setSaved((current) =>
        current.some((item) => item.id === event.id)
          ? current.filter((item) => item.id !== event.id)
          : [...current, event],
      ),
    [setSaved],
  );

  const clearSaved = useCallback(() => setSaved([]), [setSaved]);

  return { saved: sortedSaved, isSaved, toggleSaved, clearSaved };
}
