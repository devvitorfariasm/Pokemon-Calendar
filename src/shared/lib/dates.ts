/** Funções puras de data. Tudo trabalha com datas locais no formato YYYY-MM-DD. */

const LOCALE = 'pt-BR';
const pad = (value: number) => String(value).padStart(2, '0');

export interface YearMonth {
  year: number;
  /** 0 = janeiro */
  month: number;
}

export function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function parseIsoDate(isoDate: string): Date {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function todayIso(): string {
  return toIsoDate(new Date());
}

export function addDays(isoDate: string, days: number): string {
  const date = parseIsoDate(isoDate);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

/** Soma horas a um horário local "YYYY-MM-DDTHH:mm:ss" e devolve no mesmo formato. */
export function addHours(localDateTime: string, hours: number): string {
  const [datePart, timePart = '00:00:00'] = localDateTime.split('T');
  const [hour, minute, second = 0] = timePart.split(':').map(Number);
  const date = parseIsoDate(datePart);
  date.setHours(hour + hours, minute, second);
  return `${toIsoDate(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function yearMonthOf(isoDate: string): YearMonth {
  const date = parseIsoDate(isoDate);
  return { year: date.getFullYear(), month: date.getMonth() };
}

export function shiftMonth({ year, month }: YearMonth, delta: number): YearMonth {
  const date = new Date(year, month + delta, 1);
  return { year: date.getFullYear(), month: date.getMonth() };
}

export function isInMonth(isoDate: string, { year, month }: YearMonth): boolean {
  return isoDate.startsWith(`${year}-${pad(month + 1)}`);
}

/** Semanas do mês, de domingo a sábado. Dias fora do mês vêm como null. */
export function buildMonthGrid({ year, month }: YearMonth): (string | null)[][] {
  const leadingBlanks = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = [
    ...Array<null>(leadingBlanks).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => toIsoDate(new Date(year, month, index + 1))),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks: (string | null)[][] = [];
  for (let start = 0; start < cells.length; start += 7) weeks.push(cells.slice(start, start + 7));
  return weeks;
}

export const WEEKDAY_INITIALS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

export function formatDayHeading(isoDate: string): string {
  return new Intl.DateTimeFormat(LOCALE, { weekday: 'long', day: 'numeric', month: 'long' }).format(
    parseIsoDate(isoDate),
  );
}

export function formatMonthTitle({ year, month }: YearMonth): string {
  return new Intl.DateTimeFormat(LOCALE, { month: 'long', year: 'numeric' }).format(new Date(year, month, 1));
}

/** "hoje", "amanhã", "em 5 dias"... */
export function formatRelativeDay(isoDate: string, today = todayIso()): string {
  const msPerDay = 86_400_000;
  const days = Math.round((parseIsoDate(isoDate).getTime() - parseIsoDate(today).getTime()) / msPerDay);
  return new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto' }).format(days, 'day');
}
