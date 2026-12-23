import { Bookmark, Download, Trash2 } from 'lucide-react';
import type { Coordinates, PokemonEvent } from '@/features/events/models/event';
import { downloadIcs } from '@/features/calendar/services/calendar';
import { StatusMessage } from '@/shared/ui/StatusMessage';
import { GHOST_BUTTON_CLASS, PRIMARY_BUTTON_CLASS } from '@/shared/ui/styles';
import { EventList } from '@/features/events/views/EventList';

interface SavedEventsProps {
  events: PokemonEvent[];
  isSaved: (eventId: string) => boolean;
  onToggleSaved: (event: PokemonEvent) => void;
  onClear: () => void;
  origin?: Coordinates | null;
}

export function SavedEvents({ events, isSaved, onToggleSaved, onClear, origin }: SavedEventsProps) {
  if (events.length === 0) {
    return (
      <StatusMessage icon={<Bookmark aria-hidden className="size-6" />} title="Nenhum evento salvo ainda">
        Toque no marcador de um evento para guardá-lo aqui. Depois você baixa todos de uma vez e importa na sua agenda.
      </StatusMessage>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink-soft">
          Baixe o arquivo e importe em <span className="font-semibold text-ink">Google Agenda › Configurações › Importar e exportar</span> para adicionar todos de uma vez.
        </p>
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={() => downloadIcs(events)} className={PRIMARY_BUTTON_CLASS}>
            <Download aria-hidden className="size-4" /> Baixar .ics ({events.length})
          </button>
          <button type="button" onClick={onClear} className={GHOST_BUTTON_CLASS}>
            <Trash2 aria-hidden className="size-4" /> Limpar
          </button>
        </div>
      </div>
      <EventList events={events} isSaved={isSaved} onToggleSaved={onToggleSaved} origin={origin} />
    </div>
  );
}
