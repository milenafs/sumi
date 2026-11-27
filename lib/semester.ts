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

/** "1º semestre de 2026" for January–July, "2º semestre de 2026" for August–December. */
export function semesterLabel(date: Date): string {
  return `${date.getMonth() < 7 ? '1º' : '2º'} semestre de ${date.getFullYear()}`;
}
