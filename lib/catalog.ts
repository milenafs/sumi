import catalogFile from '@/assets/data/subjects-catalog.json';

import type { Meeting, Weekday } from './types';

type RawMeeting = {
  weekday: number;
  start: string;
  end: string;
  location?: string | null;
};

type RawSubject = {
  code: string;
  name: string;
  credits: number;
  unit?: string | null;
  turma?: string | null;
  professor?: string | null;
  meetings?: RawMeeting[] | null;
};

/**
 * One offering from the semester's catalogue, used to pre-fill the "Adicionar
 * Matéria" form. The source file is assets/data/subjects-catalog.json, exported
 * from the DAC listing — a single subject code appears once per turma.
 */
export type CatalogSubject = {
  /** Unique per offering: a code can have dozens of turmas. */
  id: string;
  code: string;
  name: string;
  credits: number;
  unit?: string;
  turma?: string;
  professor?: string;
  meetings: Meeting[];
};

/**
 * DAC numbers weekdays 1..7 with 1 = domingo; the app uses Date#getDay, where
 * 0 = domingo. Converted on load so the data file can be regenerated straight
 * from DAC without hand-editing.
 */
function toWeekday(dacDay: number): Weekday | null {
  if (!Number.isInteger(dacDay) || dacDay < 1 || dacDay > 7) return null;
  return ((dacDay - 1) % 7) as Weekday;
}

function text(value?: string | null): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function toCatalogSubject(raw: RawSubject, index: number): CatalogSubject {
  const meetings = (raw.meetings ?? []).flatMap<Meeting>((meeting) => {
    const weekday = toWeekday(meeting.weekday);
    if (weekday === null) return [];
    return [
      {
        weekday,
        start: meeting.start,
        end: meeting.end,
        location: text(meeting.location) ?? '',
      },
    ];
  });

  return {
    id: `${raw.code}-${raw.turma ?? ''}-${index}`,
    code: raw.code,
    name: raw.name,
    credits: raw.credits,
    unit: text(raw.unit),
    turma: text(raw.turma),
    professor: text(raw.professor),
    meetings,
  };
}

export type CatalogFile = {
  semester: string;
  subjects: RawSubject[];
};

/**
 * The catalogue the app ships with is the fallback; a newer one downloaded in
 * Configurações replaces it at runtime. Kept in a module variable so searching
 * never has to wait on storage.
 */
let semester: string = catalogFile.semester;
let subjects: CatalogSubject[] = (catalogFile.subjects as RawSubject[]).map(toCatalogSubject);

type Listener = () => void;
const listeners = new Set<Listener>();

/** Tells the screens to read the catalogue again. */
export function notifyCatalog(): void {
  listeners.forEach((listener) => listener());
}

/** Lets a screen redraw when a download swaps the catalogue under it. */
export function subscribeCatalog(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function catalogSemester(): string {
  return semester;
}

export function catalogSize(): number {
  return subjects.length;
}

/** Bumped on every swap, so screens can redraw with useSyncExternalStore. */
let revision = 0;

export function catalogRevision(): number {
  return revision;
}

/**
 * What the student copies from an offering, boiled down to a short string.
 * Equal strings mean nothing they could see changed.
 */
export function offeringFingerprint(offering: CatalogSubject): string {
  const meetings = [...offering.meetings]
    .sort((a, b) => a.weekday - b.weekday || a.start.localeCompare(b.start))
    .map((m) => `${m.weekday}${m.start}${m.end}${m.location}`);
  const raw = JSON.stringify([
    offering.name,
    offering.credits,
    offering.professor ?? '',
    meetings,
  ]);
  // FNV-1a: only needs to tell versions of one offering apart, not resist anyone.
  let hash = 0x811c9dc5;
  for (let i = 0; i < raw.length; i++) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

/**
 * The offering a subject was filled in from, if the loaded catalogue is the
 * same semester and still lists it exactly once.
 */
export function findOffering(
  offeringSemester: string,
  code: string,
  turma?: string,
): CatalogSubject | undefined {
  if (offeringSemester !== semester) return undefined;
  const needle = normalize(code);
  const matches = subjects.filter(
    (subject) => normalize(subject.code) === needle && subject.turma === turma,
  );
  return matches.length === 1 ? matches[0] : undefined;
}

/** Swaps in a downloaded catalogue. Returns how many offerings it holds. */
export function applyCatalog(file: CatalogFile): number {
  if (!file?.semester || !Array.isArray(file.subjects) || file.subjects.length === 0) {
    throw new Error('catálogo inválido');
  }
  semester = file.semester;
  subjects = file.subjects.map(toCatalogSubject);
  revision += 1;
  listeners.forEach((listener) => listener());
  return subjects.length;
}

const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, '')
    .toLowerCase();

export function findInCatalog(code: string): CatalogSubject | undefined {
  const needle = normalize(code);
  return subjects.find((subject) => normalize(subject.code) === needle);
}

/**
 * The turma of a subject saved without one: the only offering of its code, in
 * the loaded catalogue's semester, with the same weekly schedule (rooms aside)
 * and professor. Undefined when it isn't clear-cut — a wrong guess is worse
 * than a dash.
 */
export function inferTurma(subject: {
  code: string;
  term: string;
  professor?: string;
  meetings: Meeting[];
}): string | undefined {
  if (subject.term !== semester || subject.meetings.length === 0) return undefined;
  const slots = (meetings: Meeting[]) =>
    meetings
      .map((m) => `${m.weekday}${m.start}${m.end}`)
      .sort()
      .join('|');
  const wanted = slots(subject.meetings);
  const needle = normalize(subject.code);
  const professor = subject.professor ? normalize(subject.professor) : undefined;

  const matches = subjects.filter(
    (offering) =>
      normalize(offering.code) === needle &&
      slots(offering.meetings) === wanted &&
      (!professor || !offering.professor || normalize(offering.professor) === professor),
  );
  return matches.length === 1 ? matches[0].turma : undefined;
}

/**
 * Matches on code or name, so "calculo" finds MA111 as readily as "ma1".
 * Exact code matches come first — typing a full code shows its turmas before
 * anything that merely contains those letters.
 */
export function searchCatalog(query: string, limit = 8): CatalogSubject[] {
  const needle = normalize(query);
  if (!needle) return [];

  const exact: CatalogSubject[] = [];
  const partial: CatalogSubject[] = [];

  for (const subject of subjects) {
    const code = normalize(subject.code);
    if (code === needle) {
      exact.push(subject);
    } else if (code.includes(needle) || normalize(subject.name).includes(needle)) {
      partial.push(subject);
    }
    if (exact.length >= limit) break;
  }

  return [...exact, ...partial].slice(0, limit);
}
