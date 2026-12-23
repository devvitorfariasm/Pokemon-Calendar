import { SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { useEventsBoard } from '@/features/events/controllers/useEventsBoard';
import { useHomeLocation } from '@/features/events/controllers/useHomeLocation';
import { usePersistentState } from '@/shared/hooks/usePersistentState';
import { useSavedEvents } from '@/features/calendar/controllers/useSavedEvents';
import { useTheme } from '@/shared/hooks/useTheme';
import { FilterPanel } from '@/features/events/views/FilterPanel';
import { Header } from '@/app/Header';
import { ResultsToolbar, type ViewId } from '@/features/events/views/ResultsToolbar';
import { SavedEvents } from '@/features/calendar/views/SavedEvents';
import { SearchResults } from '@/features/events/views/SearchResults';
import { GHOST_BUTTON_CLASS } from '@/shared/ui/styles';

export function App() {
  const board = useEventsBoard();
  const home = useHomeLocation();
  const { saved, isSaved, toggleSaved, clearSaved } = useSavedEvents();
  const { theme, toggleTheme } = useTheme();
  const [view, setView] = usePersistentState<ViewId>('pokemon-agenda.view', 'list');
  const [areFiltersOpen, setFiltersOpen] = useState(false);

  return (
    <div className="mx-auto flex min-h-screen max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:py-8">
      <Header theme={theme} onToggleTheme={toggleTheme} />

      <div className="grid items-start gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <aside className="flex flex-col gap-3 lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto">
          <button
            type="button"
            aria-expanded={areFiltersOpen}
            onClick={() => setFiltersOpen((isOpen) => !isOpen)}
            className={`${GHOST_BUTTON_CLASS} lg:hidden`}
          >
            <SlidersHorizontal aria-hidden className="size-4" />
            {areFiltersOpen ? 'Esconder filtros' : 'Mostrar filtros'}
          </button>
          <div className={areFiltersOpen ? 'block' : 'hidden lg:block'}>
            <FilterPanel board={board} home={home} />
          </div>
        </aside>

        <main className="flex min-w-0 flex-col gap-5">
          <ResultsToolbar
            view={view}
            onViewChange={setView}
            searchText={board.refine.text}
            onSearchTextChange={(text) => board.updateRefine({ text })}
            resultCount={board.events.length}
            savedCount={saved.length}
            isPending={board.isPending && board.isSearchable}
          />
          {view === 'saved' ? (
            <SavedEvents
              events={saved}
              isSaved={isSaved}
              onToggleSaved={toggleSaved}
              onClear={clearSaved}
              origin={home.coordinates}
            />
          ) : (
            <SearchResults
              board={board}
              layout={view}
              isSaved={isSaved}
              onToggleSaved={toggleSaved}
              home={home.coordinates}
            />
          )}
        </main>
      </div>

      <footer className="mt-auto border-t border-line pt-4 text-xs text-ink-soft">
        Dados de{' '}
        <a href="https://www.pokedata.ovh/events/" target="_blank" rel="noreferrer" className="font-semibold underline">
          pokedata.ovh
        </a>
        . Os eventos podem ser alterados depois de publicados: confirme dia, horário e inscrição com a loja.
      </footer>
    </div>
  );
}
