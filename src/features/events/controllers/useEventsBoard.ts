import { useCallback, useMemo, useState } from 'react';
import { countByState, refineEvents, sortByStart } from '@/features/events/models/eventQueries';
import {
  DEFAULT_SEARCH_FILTERS,
  EMPTY_REFINE_FILTERS,
  canSearch,
  type RefineFilters,
  type SearchFilters,
} from '@/features/events/models/filters';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { useEventSearch } from '@/features/events/controllers/useEventSearch';
import { usePersistentState } from '@/shared/hooks/usePersistentState';

const SEARCH_DEBOUNCE_MS = 350;

/** Um filtro salvo por uma versão antiga pode não ter todos os campos. */
const withDefaults = (stored: Partial<SearchFilters>): SearchFilters => ({ ...DEFAULT_SEARCH_FILTERS, ...stored });

/**
 * Controller principal da tela: guarda os filtros, dispara a busca
 * e entrega às views a lista já refinada e ordenada.
 */
export function useEventsBoard() {
  const [storedFilters, setStoredFilters] = usePersistentState<SearchFilters>(
    'pokemon-agenda.filters',
    DEFAULT_SEARCH_FILTERS,
  );
  const [refine, setRefine] = useState<RefineFilters>(EMPTY_REFINE_FILTERS);

  const filters = useMemo(() => withDefaults(storedFilters), [storedFilters]);
  const debouncedFilters = useDebouncedValue(filters, SEARCH_DEBOUNCE_MS);
  const search = useEventSearch(debouncedFilters);

  const stateOptions = useMemo(() => countByState(search.result.events), [search.result.events]);
  const events = useMemo(
    () => sortByStart(refineEvents(search.result.events, refine)),
    [search.result.events, refine],
  );

  const updateFilters = useCallback(
    (patch: Partial<SearchFilters>) => {
      setStoredFilters((current) => ({ ...withDefaults(current), ...patch }));
      // Os estados disponíveis dependem do resultado; ao mudar de região a seleção perde o sentido.
      if ('country' in patch || 'locationMode' in patch) setRefine((current) => ({ ...current, states: [] }));
    },
    [setStoredFilters],
  );

  const updateRefine = useCallback(
    (patch: Partial<RefineFilters>) => setRefine((current) => ({ ...current, ...patch })),
    [],
  );

  const resetFilters = useCallback(() => {
    setStoredFilters(DEFAULT_SEARCH_FILTERS);
    setRefine(EMPTY_REFINE_FILTERS);
  }, [setStoredFilters]);

  return {
    filters,
    refine,
    updateFilters,
    updateRefine,
    resetFilters,
    events,
    stateOptions,
    status: search.status,
    error: search.error,
    retry: search.retry,
    total: search.result.total,
    fetchedCount: search.result.events.length,
    isTruncated: search.result.truncated,
    isPending: search.status === 'loading' || filters !== debouncedFilters,
    isSearchable: canSearch(filters),
  };
}

export type EventsBoard = ReturnType<typeof useEventsBoard>;
