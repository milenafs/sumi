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

/**
 * Joins classes that run one right after the other (08–09, then 09–12) into a
 * single block, listing each room once. Used when one fault covers the whole
 * day: the student sees one card for what is, to them, one class.
 */
export function mergeBackToBack(meetings: Meeting[]): Meeting[] {
  const sorted = [...meetings].sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));
  const merged: Meeting[] = [];
  for (const meeting of sorted) {
    const last = merged[merged.length - 1];
    if (last && last.end === meeting.start) {
      const places = [last.location, meeting.location].flatMap((place) =>
        place ? place.split(' · ') : [],
      );
      merged[merged.length - 1] = {
        ...last,
        end: meeting.end,
        location: [...new Set(places)].join(' · '),
      };
    } else {
      merged.push({ ...meeting });
    }
  }
  return merged;
}

/**
 * Every class that happens on `weekday`, earliest first. Archived subjects are
 * left out. A subject whose faults count per day shows back-to-back classes as
 * one; one that counts per class keeps each of them.
 */
export function classesOn(subjects: Subject[], weekday: Weekday): AgendaItem[] {
  return subjects
    .filter((subject) => !subject.archived)
    .flatMap((subject) => {
      const onDay = subject.meetings.filter((meeting) => meeting.weekday === weekday);
      const shown = subject.faultMode === 'class' ? onDay : mergeBackToBack(onDay);
      return shown.map((meeting) => ({ subject, meeting }));
    })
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
