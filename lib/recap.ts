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
import { subjectTerm, termLabel, termOf } from './semester';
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

/** Every subject of a semester, running and closed alike. */
export function termSubjects(subjects: Subject[], term: string): Subject[] {
  return subjects.filter((subject) => subjectTerm(subject) === term);
}

/** The semester to recap: the most recent one any subject belongs to. */
export function recapTerm(subjects: Subject[], today: Date = new Date()): string {
  return subjects.map(subjectTerm).sort().at(-1) ?? termOf(today);
}

/** The subjects of the semester to recap, with its name. Closing some early doesn't drop them. */
export function semesterSubjects(
  subjects: Subject[],
  today: Date = new Date(),
): { term: string; label: string; subjects: Subject[] } {
  const term = recapTerm(subjects, today);
  return { term, label: termLabel(term), subjects: termSubjects(subjects, term) };
}
