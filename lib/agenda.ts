import { timeToMinutes } from './date';
import type { Meeting, Subject, Weekday } from './types';

export type AgendaItem = { subject: Subject; meeting: Meeting };

/**
 * `count` consecutive days starting at `from`. The agenda looks forward rather
 * than showing a calendar week, so "Hoje" is always first and every weekday
 * appears exactly once.
 */
export function upcomingDays(from: Date, count = 7): Date[] {
  return Array.from(
    { length: count },
    (_, index) => new Date(from.getFullYear(), from.getMonth(), from.getDate() + index),
  );
}

/** How many days from `from` until the next `weekday` — 0 when it is that day. */
export function daysUntil(weekday: Weekday, from: Date): number {
  return (weekday - from.getDay() + 7) % 7;
}

/** The nearest weekday (today included) on which any of the meetings happens. */
export function soonestWeekday(meetings: Meeting[], from: Date): Weekday | null {
  for (let offset = 0; offset < 7; offset++) {
    const weekday = ((from.getDay() + offset) % 7) as Weekday;
    if (meetings.some((meeting) => meeting.weekday === weekday)) return weekday;
  }
  return null;
}

/** Every class that happens on `weekday`, earliest first. Archived subjects are left out. */
export function classesOn(subjects: Subject[], weekday: Weekday): AgendaItem[] {
  return subjects
    .filter((subject) => !subject.archived)
    .flatMap((subject) =>
      subject.meetings
        .filter((meeting) => meeting.weekday === weekday)
        .map((meeting) => ({ subject, meeting })),
    )
    .sort((a, b) => timeToMinutes(a.meeting.start) - timeToMinutes(b.meeting.start));
}

/** The weekdays that have at least one class — what the week strip marks with a dot. */
export function weekdaysWithClasses(subjects: Subject[]): Set<Weekday> {
  const days = new Set<Weekday>();
  for (const subject of subjects) {
    if (subject.archived) continue;
    for (const meeting of subject.meetings) days.add(meeting.weekday);
  }
  return days;
}

export type NextClass = AgendaItem & {
  /** How many days from `from` it happens: 1 = tomorrow … 7 = same weekday next week. */
  inDays: number;
};

/**
 * The first class after `from`'s day. It looks forward up to a week, so a
 * class that only happens on `from`'s own weekday is found a week ahead.
 */
export function nextClass(subjects: Subject[], from: Date): NextClass | null {
  for (let offset = 1; offset <= 7; offset++) {
    const weekday = ((from.getDay() + offset) % 7) as Weekday;
    const [first] = classesOn(subjects, weekday);
    if (first) return { ...first, inDays: offset };
  }
  return null;
}

/** Is the class under way at `now`? Only meaningful when `now` is on the class's day. */
export function isHappeningNow(meeting: Meeting, now: Date): boolean {
  const minutes = now.getHours() * 60 + now.getMinutes();
  return minutes >= timeToMinutes(meeting.start) && minutes < timeToMinutes(meeting.end);
}
