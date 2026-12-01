import type { Subject } from './types';

/** "f 328", "F328" and " F 328 " are the same subject. */
export function normalizeCode(code: string): string {
  return code.replace(/\s+/g, '').toUpperCase();
}

/**
 * The running subject that already uses `code`, if any. `exceptId` leaves one
 * subject out, so a subject being edited doesn't clash with itself. Closed
 * subjects don't count: a student can take a subject again, and the old one is
 * history. (Bringing one back is refused while a running one has its code.)
 */
export function findSubjectByCode(
  subjects: Subject[],
  code: string,
  exceptId?: string,
): Subject | undefined {
  const wanted = normalizeCode(code);
  if (!wanted) return undefined;
  return subjects.find(
    (subject) =>
      !subject.archived && subject.id !== exceptId && normalizeCode(subject.code) === wanted,
  );
}
