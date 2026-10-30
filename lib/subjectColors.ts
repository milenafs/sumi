import type { Subject } from './types';

/**
 * One colour per subject, so a subject is recognisable at a glance wherever
 * it appears. None of these is red, yellow or green: those already mean "how
 * close to the fault limit", and a subject's identity must not be mistaken
 * for its status.
 */
export const SUBJECT_COLORS = [
  '#5c6bc0', // indigo
  '#8e5bb5', // purple
  '#26a69a', // teal
  '#e08a3c', // orange
  '#d6578f', // pink
  '#3aa7c9', // cyan
  '#8d6e63', // brown
  '#607d8b', // slate
] as const;

/** The first colour nobody is using; once all are taken, they start repeating. */
export function nextColor(used: (string | undefined)[]): string {
  const free = SUBJECT_COLORS.find((color) => !used.includes(color));
  return free ?? SUBJECT_COLORS[used.length % SUBJECT_COLORS.length];
}

/**
 * Gives every subject that lacks a colour one, in order, without touching the
 * ones that have it. Data saved before subjects had colours is migrated this
 * way on load.
 */
export function assignMissingColors(subjects: Subject[]): Subject[] {
  if (subjects.every((subject) => subject.color)) return subjects;
  const used = subjects.map((subject) => subject.color);
  return subjects.map((subject) => {
    if (subject.color) return subject;
    const color = nextColor(used);
    used.push(color);
    return { ...subject, color };
  });
}

/** A subject's colour, with a stable fallback for data that has none yet (an old backup, say). */
export function subjectColor(subject: Subject): string {
  if (subject.color) return subject.color;
  let hash = 0;
  for (const char of subject.code) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return SUBJECT_COLORS[hash % SUBJECT_COLORS.length];
}
