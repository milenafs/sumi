/**
 * When Home asks whether the semester is over: from mid June to the end of
 * July, and from mid November to the end of December — the weeks when classes
 * and exams wrap up at most Brazilian universities.
 *
 * Returns an id for that stretch ("2026-1", "2026-2"), so a dismissal lasts
 * until the next semester ends and no longer. Outside those weeks, null.
 */
export function semesterEndWindow(date: Date = new Date()): string | null {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const year = date.getFullYear();
  if ((month === 6 && day >= 15) || month === 7) return `${year}-1`;
  if ((month === 11 && day >= 15) || month === 12) return `${year}-2`;
  return null;
}

/** "2026/1" for January–July, "2026/2" for August–December: the DAC's way of naming a semester. */
export function termOf(date: Date = new Date()): string {
  return `${date.getFullYear()}/${date.getMonth() < 7 ? 1 : 2}`;
}

/** "2026/2" -> "2º semestre de 2026". */
export function termLabel(term: string): string {
  const [year, half] = term.split('/');
  return `${half}º semestre de ${year}`;
}

/** "1º semestre de 2026" for January–July, "2º semestre de 2026" for August–December. */
export function semesterLabel(date: Date): string {
  return termLabel(termOf(date));
}

const TERM = /^\d{4}\/[12]$/;

/** The later of two semesters, ignoring one that isn't a "2026/1"-style name. */
export function laterTerm(a: string | undefined, b: string): string {
  return a && TERM.test(a) && a > b ? a : b;
}

/**
 * The semester a subject belongs to. Subjects saved before it was recorded
 * belong to the one they were added in.
 */
export function subjectTerm(subject: { term?: string; createdAt: string }): string {
  if (subject.term) return subject.term;
  const added = new Date(subject.createdAt);
  return termOf(Number.isNaN(added.getTime()) ? new Date() : added);
}

/** Subjects still running from a semester before `term`. */
export function activeBefore<T extends { term?: string; createdAt: string; archived: boolean }>(
  subjects: T[],
  term: string,
): T[] {
  return subjects.filter((subject) => !subject.archived && subjectTerm(subject) < term);
}

/** Subjects still running from a semester that is already over. */
export function staleSubjects<T extends { term?: string; createdAt: string; archived: boolean }>(
  subjects: T[],
  today: Date = new Date(),
): T[] {
  return activeBefore(subjects, termOf(today));
}

/** The semester `by` places away: shiftTerm("2026/2", 1) is "2027/1". */
export function shiftTerm(term: string, by: number): string {
  const [year, half] = term.split('/').map(Number);
  const index = year * 2 + (half - 1) + by;
  return `${Math.floor(index / 2)}/${(index % 2) + 1}`;
}
