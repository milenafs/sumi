import type { Absence, Meeting, Subject } from './types';

export type FaultStatus = 'green' | 'yellow' | 'red' | 'black';

/** A semester is about 15 weeks of classes. */
export const SEMESTER_WEEKS = 15;

/** Unicamp allows missing a quarter of a subject; other places differ. */
export const DEFAULT_MAX_FAULT_PERCENT = 25;

/**
 * That share of the semester's meetings. A subject meeting twice a week is
 * 30 classes, so at 25% it allows 7.5 faults.
 */
export function defaultAllowedFaults(
  meetings: Meeting[],
  maxFaultPercent: number = DEFAULT_MAX_FAULT_PERCENT,
): number {
  return meetings.length * SEMESTER_WEEKS * (maxFaultPercent / 100);
}

export function totalMeetings(meetings: Meeting[]): number {
  return meetings.length * SEMESTER_WEEKS;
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
export function attendanceRate(faults: number, meetings: Meeting[]): number {
  const total = totalMeetings(meetings);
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
