import { fromISODate, timeToMinutes } from './date';
import {
  SEMESTER_WEEKS,
  attendanceRate,
  faultCount,
  faultSlotsPerWeek,
  statusFor,
  totalMeetings,
  type FaultStatus,
} from './faults';
import { semesterLabel } from './semester';
import { subjectColor } from './subjectColors';
import type { Absence, Subject, Weekday } from './types';

export type RecapSubject = {
  id: string;
  code: string;
  name: string;
  color: string;
  faults: number;
  allowedFaults: number;
  /** 0..100, rounded — the same number the subject screen shows. */
  attendancePct: number;
  status: FaultStatus;
};

export type Recap = {
  subjects: RecapSubject[];
  totalFaults: number;
  /** Classes the student was in, over the whole semester. */
  classesAttended: number;
  /** 0..100, weighted by how many classes each subject has. */
  overallPct: number;
  /** Hours spent in class over the semester, rounded. */
  hoursAttended: number;
  mostAttended?: RecapSubject;
  /** The lowest attendance; undefined with fewer than two subjects. */
  leastAttended?: RecapSubject;
  /** Undefined when nothing was missed at all. */
  mostMissed?: RecapSubject;
  /** The weekday most faults fell on, when there were any. */
  skipDay?: { weekday: Weekday; faults: number };
  /** Subjects without a single fault. */
  perfect: RecapSubject[];
};

/**
 * The numbers behind the "Meu semestre" card. Uses the same counting as the
 * subject screen (`FaultMeter`), so the card never disagrees with the app.
 */
export function buildRecap(subjects: Subject[], absences: Absence[]): Recap {
  let totalSlots = 0;
  let totalFaults = 0;
  let minutesAttended = 0;

  const rows: RecapSubject[] = subjects.map((subject) => {
    const mode = subject.faultMode ?? 'day';
    const faults = faultCount(absences, subject.id);
    totalSlots += totalMeetings(subject.meetings, mode);
    totalFaults += faults;
    // A fault costs the length of an average slot of that subject's week.
    const weekly = subject.meetings.reduce(
      (sum, meeting) =>
        sum + Math.max(0, timeToMinutes(meeting.end) - timeToMinutes(meeting.start)),
      0,
    );
    const slots = faultSlotsPerWeek(subject.meetings, mode);
    const perSlot = slots > 0 ? weekly / slots : 0;
    minutesAttended += Math.max(0, weekly * SEMESTER_WEEKS - faults * perSlot);
    return {
      id: subject.id,
      code: subject.code,
      name: subject.name,
      color: subjectColor(subject),
      faults,
      allowedFaults: subject.allowedFaults,
      attendancePct: Math.round(attendanceRate(faults, subject.meetings, mode) * 100),
      status: statusFor(faults, subject.allowedFaults),
    };
  });

  // Best attendance first; ties go to the one with fewer faults.
  const ranked = [...rows].sort((a, b) => b.attendancePct - a.attendancePct || a.faults - b.faults);

  const ids = new Set(subjects.map((subject) => subject.id));
  const byWeekday = new Map<Weekday, number>();
  for (const absence of absences) {
    if (!ids.has(absence.subjectId)) continue;
    const weekday = fromISODate(absence.date).getDay() as Weekday;
    byWeekday.set(weekday, (byWeekday.get(weekday) ?? 0) + 1);
  }
  let skipDay: Recap['skipDay'];
  for (const [weekday, faults] of byWeekday) {
    if (!skipDay || faults > skipDay.faults) skipDay = { weekday, faults };
  }

  const worst = ranked[ranked.length - 1];

  return {
    subjects: ranked,
    totalFaults,
    classesAttended: Math.max(0, totalSlots - totalFaults),
    overallPct: totalSlots > 0 ? Math.round(Math.max(0, 1 - totalFaults / totalSlots) * 100) : 100,
    hoursAttended: Math.round(minutesAttended / 60),
    mostAttended: ranked[0],
    leastAttended: ranked.length > 1 ? ranked[ranked.length - 1] : undefined,
    mostMissed: worst && worst.faults > 0 ? worst : undefined,
    skipDay,
    perfect: rows.filter((row) => row.faults === 0),
  };
}

/**
 * The semester to sum up, and its subjects: the ones still running plus every
 * one closed in the same semester — closing some subjects early doesn't drop
 * them from the recap. When nothing belongs to the current semester (early in
 * the year, before new subjects are added), it is the last semester closed.
 */
export function semesterSubjects(
  subjects: Subject[],
  today: Date = new Date(),
): { label: string; subjects: Subject[] } {
  const current = semesterLabel(today);
  // Running subjects belong to today's semester; closed ones to the one they were closed in.
  const semesterOf = (subject: Subject) =>
    !subject.archived
      ? current
      : subject.archivedAt
        ? semesterLabel(fromISODate(subject.archivedAt))
        : null;

  const inCurrent = subjects.filter((subject) => semesterOf(subject) === current);
  if (inCurrent.length > 0) return { label: current, subjects: inCurrent };

  const latest = subjects
    .filter((subject) => subject.archived && subject.archivedAt)
    .sort((a, b) => (b.archivedAt ?? '').localeCompare(a.archivedAt ?? ''))[0];
  if (!latest) return { label: current, subjects: [] };
  const label = semesterOf(latest) as string;
  return { label, subjects: subjects.filter((subject) => semesterOf(subject) === label) };
}
