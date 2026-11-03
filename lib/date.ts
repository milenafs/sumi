import type { Weekday } from './types';

export const WEEKDAY_NAMES = [
  'Domingo',
  'Segunda',
  'Terça',
  'Quarta',
  'Quinta',
  'Sexta',
  'Sábado',
] as const;

export const WEEKDAY_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'] as const;

export const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
] as const;

const pad = (n: number) => String(n).padStart(2, '0');

/** Local-time "YYYY-MM-DD" — never UTC, which would shift the day in BRT. */
export function toISODate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayISO(): string {
  return toISODate(new Date());
}

/** Parses "YYYY-MM-DD" as a local date. */
export function fromISODate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

/** "Terça, 22 de Julho" */
export function formatLongDate(date: Date): string {
  return `${WEEKDAY_NAMES[date.getDay()]}, ${date.getDate()} de ${MONTH_NAMES[date.getMonth()]}`;
}

/** "22 de Maio" */
export function formatDayMonth(iso: string): string {
  const date = fromISODate(iso);
  return `${date.getDate()} de ${MONTH_NAMES[date.getMonth()]}`;
}

export function formatDayMonthYear(iso: string): string {
  return `${formatDayMonth(iso)} de ${fromISODate(iso).getFullYear()}`;
}

export function weekdayOf(date: Date): Weekday {
  return date.getDay() as Weekday;
}

/** "20:00" -> minutes since midnight, for sorting the day's classes. */
export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

/** "Qua · 21 de Outubro" */
export function formatWeekdayDayMonth(iso: string): string {
  const date = fromISODate(iso);
  return `${WEEKDAY_SHORT[date.getDay()]} · ${date.getDate()} de ${MONTH_NAMES[date.getMonth()]}`;
}

/** Minutes since midnight -> "08:30". Wraps past 24:00 so callers needn't clamp. */
export function minutesToTime(total: number): string {
  const wrapped = ((Math.round(total) % 1440) + 1440) % 1440;
  return `${pad(Math.floor(wrapped / 60))}:${pad(wrapped % 60)}`;
}

/** "08:00" + 120 -> "10:00", stopping at 23:59 instead of wrapping into the next day. */
export function addMinutesToTime(time: string, minutes: number): string {
  return minutesToTime(Math.min(timeToMinutes(time) + minutes, 23 * 60 + 59));
}
