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

export const CATALOG_SEMESTER: string = catalogFile.semester;

export const CATALOG_SUBJECTS: CatalogSubject[] = (
  catalogFile.subjects as RawSubject[]
).map(toCatalogSubject);

const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, '')
    .toLowerCase();

export function findInCatalog(code: string): CatalogSubject | undefined {
  const needle = normalize(code);
  return CATALOG_SUBJECTS.find((subject) => normalize(subject.code) === needle);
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

  for (const subject of CATALOG_SUBJECTS) {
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
