import type { Absence, FaultMode, Meeting, Subject } from './types';

export type FaultStatus = 'green' | 'yellow' | 'red' | 'black';

/** A semester is about 15 weeks of classes. */
export const SEMESTER_WEEKS = 15;

/** Unicamp allows missing a quarter of a subject; other places differ. */
export const DEFAULT_MAX_FAULT_PERCENT = 25;

/** How many days a week the subject has class. */
export function classDaysPerWeek(meetings: Meeting[]): number {
  return new Set(meetings.map((meeting) => meeting.weekday)).size;
}

const placeOf = (meeting: Meeting) => (meeting.location ?? '').trim().toLowerCase();

/**
 * The days with classes in more than one place (say 08–09 in one room and
 * 09–12 in another), with those classes, in weekday order. Those are the days
 * where the student may want each class to have its own fault. Back-to-back
 * blocks in the same room are just one longer class.
 */
export function splitDays(meetings: Meeting[]): Meeting[][] {
  const byDay = new Map<number, Meeting[]>();
  for (const meeting of meetings) {
    byDay.set(meeting.weekday, [...(byDay.get(meeting.weekday) ?? []), meeting]);
  }
  return [...byDay.entries()]
    .filter(([, day]) => new Set(day.map(placeOf).filter(Boolean)).size > 1)
    .sort(([a], [b]) => a - b)
    .map(([, day]) => [...day].sort((x, y) => x.start.localeCompare(y.start)));
}

/** Whether some day has classes in different places — the case that needs a choice. */
export function hasSplitDays(meetings: Meeting[]): boolean {
  return splitDays(meetings).length > 0;
}

/**
 * How faults count for a schedule: the student's choice when a day has classes
 * in different places (each class until they say), otherwise one per day.
 */
export function effectiveFaultMode(meetings: Meeting[], chosen?: FaultMode): FaultMode {
  return hasSplitDays(meetings) ? (chosen ?? 'class') : 'day';
}

/**
 * The fault slots in a week: every class when each has its own fault, every
 * day with class when the day counts as one.
 */
export function faultSlotsPerWeek(meetings: Meeting[], mode: FaultMode = 'class'): number {
  return mode === 'day' ? classDaysPerWeek(meetings) : meetings.length;
}

/**
 * That share of the semester's fault slots. A subject with two a week is 30,
 * so at 25% it allows 7.5 faults.
 */
export function defaultAllowedFaults(
  meetings: Meeting[],
  maxFaultPercent: number = DEFAULT_MAX_FAULT_PERCENT,
  mode: FaultMode = 'class',
): number {
  return totalMeetings(meetings, mode) * (maxFaultPercent / 100);
}

/** Fault slots in the semester. */
export function totalMeetings(meetings: Meeting[], mode: FaultMode = 'class'): number {
  return faultSlotsPerWeek(meetings, mode) * SEMESTER_WEEKS;
}

/**
 * What identifies a class on a given day when a fault is recorded: its start
 * time when each class has its own fault, nothing when the day counts as one.
 */
export function faultSlot(subject: Subject, meeting: Meeting): string | undefined {
  return subject.faultMode === 'class' ? meeting.start : undefined;
}

export function faultCount(absences: Absence[], subjectId: string): number {
  return absences.filter((a) => a.subjectId === subjectId).length;
}

/**
 * Status is a ratio, not a countdown — which is what makes a 2-fault subject
 * read green / yellow / red at 0 / 1 / 2 while an 8-fault one only turns red
 * at 6. `black` means the limit is already behind you; being exactly at the
 * limit is still `red`.
 */
export function statusFor(faults: number, allowed: number): FaultStatus {
  if (allowed <= 0) return faults > 0 ? 'black' : 'green';
  const ratio = faults / allowed;
  if (ratio > 1) return 'black';
  if (ratio >= 0.75) return 'red';
  if (ratio >= 0.5) return 'yellow';
  return 'green';
}

/** 0..1, for the bar under a card. */
export function faultProgress(faults: number, allowed: number): number {
  if (allowed <= 0) return faults > 0 ? 1 : 0;
  return Math.min(1, Math.max(0, faults / allowed));
}

/** Whole faults still available before crossing the limit. */
export function remainingFaults(faults: number, allowed: number): number {
  return Math.max(0, Math.floor(allowed - faults));
}

/** Attendance so far, as a percentage of the semester's meetings. */
export function attendanceRate(
  faults: number,
  meetings: Meeting[],
  mode: FaultMode = 'class',
): number {
  const total = totalMeetings(meetings, mode);
  if (total <= 0) return 1;
  return Math.max(0, 1 - faults / total);
}

/** 7.5 -> "7.5", 3.75 -> "3.75", 8 -> "8". */
export function formatFaults(value: number): string {
  return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(2)));
}

export function subjectStatus(subject: Subject, absences: Absence[]): FaultStatus {
  return statusFor(faultCount(absences, subject.id), subject.allowedFaults);
}
