import type { Subject } from './types';

/** "f 328", "F328" and " F 328 " are the same subject. */
export function normalizeCode(code: string): string {
  return code.replace(/\s+/g, '').toUpperCase();
}

/**
 * The subject that already uses `code`, if any. `exceptId` leaves one subject
 * out, so a subject being edited doesn't clash with itself. Archived subjects
 * count: they come back if un-archived, and two with one code would collide.
 */
export function findSubjectByCode(
  subjects: Subject[],
  code: string,
  exceptId?: string,
): Subject | undefined {
  const wanted = normalizeCode(code);
  if (!wanted) return undefined;
  return subjects.find(
    (subject) => subject.id !== exceptId && normalizeCode(subject.code) === wanted,
  );
}
