import type { ThemeId } from '@/constants/theme';

/** 0 = Sunday … 6 = Saturday, matching Date#getDay. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** One recurring weekly class session. */
export type Meeting = {
  weekday: Weekday;
  /** "HH:MM", 24h. */
  start: string;
  /** "HH:MM", 24h. */
  end: string;
  /** Room or building, e.g. "PB01". */
  location: string;
};

export type Subject = {
  id: string;
  /** e.g. "MC358" */
  code: string;
  name: string;
  credits: number;
  professor?: string;
  /** The DAC class letter(s), e.g. "A" or "AB". Filled in from the catalogue. */
  turma?: string;
  meetings: Meeting[];
  /** Defaults to 25% of the semester's meetings; editable per subject. */
  allowedFaults: number;
  /** Set by "Encerrar semestre" — hidden from Home and reminders, kept in Perfil. */
  archived: boolean;
  /**
   * "YYYY-MM-DD" the subject was archived. Subjects closed together share it,
   * which is how the recap finds the last semester once nothing is active.
   */
  archivedAt?: string;
  /** The subject's own colour (see lib/subjectColors). Optional: older data has none. */
  color?: string;
  /**
   * How faults are counted when a day has classes in different places
   * (back-to-back blocks in different rooms): 'class' gives each its own fault, 'day'
   * makes the whole day one. Unset means 'day', how every subject worked before
   * the question existed.
   */
  faultMode?: FaultMode;
  /**
   * The catalogue offering this subject was filled in from. Unset for subjects
   * typed by hand, created before this existed, or whose code was changed.
   */
  catalog?: CatalogLink;
  /**
   * The semester it belongs to, "2026/2". From the catalogue when the subject
   * was picked from it, otherwise from the day it was added. Older subjects
   * have none and fall back to their creation date (lib/semester).
   */
  term?: string;
  createdAt: string;
};

/** Points a subject at its turma in the catalogue, to notice when DAC changes it. */
export type CatalogLink = {
  /** "2027/1": only that semester's catalogue can speak for this turma. */
  semester: string;
  code: string;
  turma?: string;
  /**
   * The offering's fingerprint the last time the student applied or ignored
   * it. A different one means the catalogue changed since.
   */
  seen: string;
};

export type FaultMode = 'class' | 'day';

export type Absence = {
  id: string;
  subjectId: string;
  /** "YYYY-MM-DD" in local time. */
  date: string;
  /**
   * Which class of that day it was — the start time of the meeting ("09:00").
   * Back-to-back blocks in different rooms are separate classes, each with its
   * own fault. Absent on faults saved before this existed, which stand for the
   * whole day.
   */
  meetingStart?: string;
  /** Why the class was missed — written by hand, optional. */
  note?: string;
  createdAt: string;
};

export type Profile = {
  ra: string;
  name: string;
  course: string;
  entryYear: string;
  /** The drawn signature as a `data:image/png;base64,…` string. */
  signature?: string;
};

/** Opt-in reminders. Both are off until the student turns them on. */
export type Settings = {
  /** The app colour, picked in Configurações. */
  theme: ThemeId;
  /** Local notification 10 minutes before each class. */
  remindBefore: boolean;
  /** 15 minutes in, asks whether the class was missed. */
  askAfter: boolean;
  /** How much of a subject may be missed, in percent. 25 at Unicamp. */
  maxFaultPercent: number;
  /**
   * The end-of-semester stretch (see lib/semester) whose "Encerrar semestre?"
   * card on Home was dismissed or answered, so it doesn't ask again.
   */
  semesterPromptDone?: string;
  /** The semester ("2027/1") whose "matérias do semestre passado" card was dismissed. */
  stalePromptDone?: string;
};

export type AppData = {
  subjects: Subject[];
  absences: Absence[];
  profile: Profile;
  settings: Settings;
};
