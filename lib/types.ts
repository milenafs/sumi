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
  meetings: Meeting[];
  /** Defaults to 25% of the semester's meetings; editable per subject. */
  allowedFaults: number;
  /** Set by "Passei na matéria" — hidden from Home, kept in Perfil. */
  archived: boolean;
  /** The subject's own colour (see lib/subjectColors). Optional: older data has none. */
  color?: string;
  createdAt: string;
};

export type Absence = {
  id: string;
  subjectId: string;
  /** "YYYY-MM-DD" in local time. */
  date: string;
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
  /** Local notification 10 minutes before each class. */
  remindBefore: boolean;
  /** 15 minutes in, asks whether the class was missed. */
  askAfter: boolean;
  /** How much of a subject may be missed, in percent. 25 at Unicamp. */
  maxFaultPercent: number;
  /** The Home tip about swiping a card has been seen — stop showing it. */
  swipeHintSeen: boolean;
};

export type AppData = {
  subjects: Subject[];
  absences: Absence[];
  profile: Profile;
  settings: Settings;
};
