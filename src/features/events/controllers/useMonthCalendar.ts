import { useCallback, useMemo, useState } from 'react';
import { buildMonthGrid, isInMonth, shiftMonth, todayIso, yearMonthOf, type YearMonth } from '@/shared/lib/dates';
import type { PokemonEvent } from '@/features/events/models/event';

/** Estado da visão de mês: qual mês está aberto e qual dia está selecionado. */
export function useMonthCalendar(events: PokemonEvent[]) {
  const [month, setMonth] = useState<YearMonth>(() => yearMonthOf(todayIso()));
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, PokemonEvent[]>();
    for (const event of events) map.set(event.date, [...(map.get(event.date) ?? []), event]);
    return map;
  }, [events]);

  const weeks = useMemo(() => buildMonthGrid(month), [month]);

  const visibleEvents = useMemo(
    () => (selectedDate ? (eventsByDate.get(selectedDate) ?? []) : events.filter((event) => isInMonth(event.date, month))),
    [events, eventsByDate, month, selectedDate],
  );

  const goToMonth = useCallback((delta: number) => {
    setMonth((current) => shiftMonth(current, delta));
    setSelectedDate(null);
  }, []);

  const goToToday = useCallback(() => {
    setMonth(yearMonthOf(todayIso()));
    setSelectedDate(null);
  }, []);

  const toggleDate = useCallback(
    (date: string) => setSelectedDate((current) => (current === date ? null : date)),
    [],
  );

  return { month, weeks, eventsByDate, selectedDate, visibleEvents, goToMonth, goToToday, toggleDate };
}
