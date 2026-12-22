import { useCallback, useEffect, useState } from 'react';
import { canSearch, type SearchFilters } from '@/features/events/models/filters';
import { EMPTY_RESULT, fetchEvents, type SearchResult } from '@/features/events/services/eventsApi';

export type SearchStatus = 'idle' | 'loading' | 'success' | 'error';

interface SearchState {
  status: SearchStatus;
  result: SearchResult;
  error: string | null;
}

const IDLE_STATE: SearchState = { status: 'idle', result: EMPTY_RESULT, error: null };

const NETWORK_ERROR = 'Não foi possível falar com o pokedata. Confira sua conexão e tente de novo.';

/** Consulta a API sempre que os filtros mudam, cancelando a consulta anterior. */
export function useEventSearch(filters: SearchFilters) {
  const [state, setState] = useState<SearchState>(IDLE_STATE);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!canSearch(filters)) {
      setState(IDLE_STATE);
      return;
    }

    const controller = new AbortController();
    setState((current) => ({ ...current, status: 'loading', error: null }));

    fetchEvents(filters, controller.signal)
      .then((result) => setState({ status: 'success', result, error: null }))
      .catch((failure: unknown) => {
        if (controller.signal.aborted) return;
        const message = failure instanceof TypeError ? NETWORK_ERROR : (failure as Error).message;
        setState({ status: 'error', result: EMPTY_RESULT, error: message });
      });

    return () => controller.abort();
  }, [filters, attempt]);

  const retry = useCallback(() => setAttempt((current) => current + 1), []);

  return { ...state, retry };
}
