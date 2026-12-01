import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { todayISO } from '@/lib/date';
import { faultCount } from '@/lib/faults';
import { catalogSemester } from '@/lib/catalog';
import { laterTerm, termOf } from '@/lib/semester';
import { findSubjectByCode } from '@/lib/subjectCode';
import { nextColor } from '@/lib/subjectColors';
import { createId, emptyData, loadData, saveData } from '@/lib/storage';
import type { AppData, Absence, Profile, Settings, Subject } from '@/lib/types';
import { refreshWidget } from '@/widget';

type SubjectDraft = Omit<Subject, 'id' | 'createdAt' | 'archived' | 'archivedAt'>;

type SubjectsContextValue = {
  ready: boolean;
  subjects: Subject[];
  absences: Absence[];
  profile: Profile;
  settings: Settings;
  getSubject: (id: string) => Subject | undefined;
  faultsOf: (subjectId: string) => number;
  absencesOf: (subjectId: string) => Absence[];
  /** Whether that class (`meetingStart`) on that day has a fault; without it, any fault that day. */
  hasAbsenceOn: (subjectId: string, date: string, meetingStart?: string) => boolean;
  /** The subject already using this code, if any (`exceptId` skips one — the one being edited). */
  findSubjectByCode: (code: string, exceptId?: string) => Subject | undefined;
  /** Returns the existing subject, unchanged, when the code is already taken. */
  addSubject: (draft: SubjectDraft) => Subject;
  updateSubject: (id: string, patch: Partial<SubjectDraft>) => void;
  removeSubject: (id: string) => void;
  setArchived: (id: string, archived: boolean) => void;
  /** Ends the semester for these subjects at once: archived today, faults kept. */
  archiveSubjects: (ids: string[]) => void;
  addAbsence: (subjectId: string, date?: string, meetingStart?: string) => void;
  removeAbsence: (absenceId: string) => void;
  removeAbsenceOn: (subjectId: string, date: string, meetingStart?: string) => void;
  setAbsenceNote: (absenceId: string, note: string) => void;
  updateProfile: (patch: Partial<Profile>) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  /** Swaps in an imported backup, replacing everything. */
  replaceAll: (data: AppData) => void;
};

const SubjectsContext = createContext<SubjectsContextValue | null>(null);

/**
 * Whether a fault stands for the class starting at `meetingStart`. A fault
 * saved without one covers the whole day, and asking without one matches any
 * fault that day.
 */
function coversClass(absence: Absence, meetingStart?: string): boolean {
  return (
    absence.meetingStart === undefined ||
    meetingStart === undefined ||
    absence.meetingStart === meetingStart
  );
}

export function SubjectsProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(emptyData);
  const [ready, setReady] = useState(false);
  const hydrated = useRef(false);

  useEffect(() => {
    loadData().then((loaded) => {
      setData(loaded);
      hydrated.current = true;
      setReady(true);
    });
  }, []);

  // Persist every change, but never the empty pre-hydration state.
  useEffect(() => {
    if (!hydrated.current) return;
    // The widget reads storage, so redraw it once the save is done.
    void saveData(data).then(() => refreshWidget(data));
  }, [data]);

  const getSubject = useCallback(
    (id: string) => data.subjects.find((subject) => subject.id === id),
    [data.subjects],
  );

  const faultsOf = useCallback(
    (subjectId: string) => faultCount(data.absences, subjectId),
    [data.absences],
  );

  const absencesOf = useCallback(
    (subjectId: string) =>
      data.absences
        .filter((absence) => absence.subjectId === subjectId)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [data.absences],
  );

  const hasAbsenceOn = useCallback(
    (subjectId: string, date: string, meetingStart?: string) =>
      data.absences.some(
        (absence) =>
          absence.subjectId === subjectId &&
          absence.date === date &&
          coversClass(absence, meetingStart),
      ),
    [data.absences],
  );

  const findByCode = useCallback(
    (code: string, exceptId?: string) => findSubjectByCode(data.subjects, code, exceptId),
    [data.subjects],
  );

  // One subject per code. The screens explain why before it gets here; this
  // is the backstop that keeps the data right whatever calls it.
  const addSubject = useCallback(
    (draft: SubjectDraft) => {
      const existing = findSubjectByCode(data.subjects, draft.code);
      if (existing) return existing;

      const subject: Subject = {
        ...draft,
        id: createId(),
        archived: false,
        // Typed by hand, it still belongs to the semester the catalogue is on (or
        // today's, if that is later) — the same one the add-subject guard checks.
        term: draft.term ?? laterTerm(catalogSemester(), termOf()),
        // A colour nobody else has, so the new subject stands out from the rest.
        color: draft.color ?? nextColor(data.subjects.map((existing) => existing.color)),
        createdAt: new Date().toISOString(),
      };
      setData((current) => ({ ...current, subjects: [...current.subjects, subject] }));
      return subject;
    },
    [data.subjects],
  );

  const updateSubject = useCallback((id: string, patch: Partial<SubjectDraft>) => {
    setData((current) => {
      // Renaming onto another subject's code would make two of them: that part
      // of the patch is dropped, the rest still applies.
      const { code, ...rest } = patch;
      const clash = code ? findSubjectByCode(current.subjects, code, id) : undefined;
      const safe = clash ? rest : patch;

      return {
        ...current,
        subjects: current.subjects.map((subject) =>
          subject.id === id ? { ...subject, ...safe } : subject,
        ),
      };
    });
  }, []);

  const removeSubject = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      subjects: current.subjects.filter((subject) => subject.id !== id),
      absences: current.absences.filter((absence) => absence.subjectId !== id),
    }));
  }, []);

  const setArchived = useCallback((id: string, archived: boolean) => {
    setData((current) => {
      // Two running subjects with one code would collide: a closed subject
      // stays closed while its code is in use again (the student repeated it).
      const subject = current.subjects.find((candidate) => candidate.id === id);
      if (subject && !archived && findSubjectByCode(current.subjects, subject.code, id)) {
        return current;
      }
      return {
        ...current,
        subjects: current.subjects.map((candidate) =>
          candidate.id === id
            ? { ...candidate, archived, archivedAt: archived ? todayISO() : undefined }
            : candidate,
        ),
      };
    });
  }, []);

  const archiveSubjects = useCallback((ids: string[]) => {
    if (ids.length === 0) return;
    const closing = new Set(ids);
    const today = todayISO();
    setData((current) => ({
      ...current,
      subjects: current.subjects.map((subject) =>
        closing.has(subject.id) ? { ...subject, archived: true, archivedAt: today } : subject,
      ),
    }));
  }, []);

  // A class can only be missed on a day that has happened, and only once.
  // Checked against the latest state, so two quick taps or a notification answer
  // can't double-count. ISO dates compare as plain text.
  const addAbsence = useCallback((subjectId: string, date = todayISO(), meetingStart?: string) => {
    if (date > todayISO()) return;
    setData((current) => {
      const already = current.absences.some(
        (absence) =>
          absence.subjectId === subjectId &&
          absence.date === date &&
          coversClass(absence, meetingStart),
      );
      if (already) return current;
      return {
        ...current,
        absences: [
          ...current.absences,
          {
            id: createId(),
            subjectId,
            date,
            ...(meetingStart ? { meetingStart } : {}),
            createdAt: new Date().toISOString(),
          },
        ],
      };
    });
  }, []);

  const removeAbsence = useCallback((absenceId: string) => {
    setData((current) => ({
      ...current,
      absences: current.absences.filter((absence) => absence.id !== absenceId),
    }));
  }, []);

  /** Undoing a mark drops the most recent fault recorded for that class and day. */
  const removeAbsenceOn = useCallback((subjectId: string, date: string, meetingStart?: string) => {
    setData((current) => {
      let index = -1;
      for (let i = current.absences.length - 1; i >= 0; i -= 1) {
        const absence = current.absences[i];
        if (
          absence.subjectId === subjectId &&
          absence.date === date &&
          coversClass(absence, meetingStart)
        ) {
          index = i;
          break;
        }
      }
      if (index === -1) return current;
      const absences = [...current.absences];
      absences.splice(index, 1);
      return { ...current, absences };
    });
  }, []);

  const setAbsenceNote = useCallback((absenceId: string, note: string) => {
    const trimmed = note.trim();
    setData((current) => ({
      ...current,
      absences: current.absences.map((absence) =>
        absence.id === absenceId ? { ...absence, note: trimmed || undefined } : absence,
      ),
    }));
  }, []);

  const updateProfile = useCallback((patch: Partial<Profile>) => {
    setData((current) => ({ ...current, profile: { ...current.profile, ...patch } }));
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setData((current) => ({ ...current, settings: { ...current.settings, ...patch } }));
  }, []);

  const replaceAll = useCallback((next: AppData) => {
    setData(next);
  }, []);

  const value = useMemo<SubjectsContextValue>(
    () => ({
      ready,
      subjects: data.subjects,
      absences: data.absences,
      profile: data.profile,
      settings: data.settings,
      getSubject,
      faultsOf,
      absencesOf,
      hasAbsenceOn,
      findSubjectByCode: findByCode,
      addSubject,
      updateSubject,
      removeSubject,
      setArchived,
      archiveSubjects,
      addAbsence,
      removeAbsence,
      removeAbsenceOn,
      setAbsenceNote,
      updateProfile,
      updateSettings,
      replaceAll,
    }),
    [
      ready,
      data,
      getSubject,
      faultsOf,
      absencesOf,
      hasAbsenceOn,
      findByCode,
      addSubject,
      updateSubject,
      removeSubject,
      setArchived,
      archiveSubjects,
      addAbsence,
      removeAbsence,
      removeAbsenceOn,
      setAbsenceNote,
      updateProfile,
      updateSettings,
      replaceAll,
    ],
  );

  return <SubjectsContext.Provider value={value}>{children}</SubjectsContext.Provider>;
}

export function useSubjects(): SubjectsContextValue {
  const context = useContext(SubjectsContext);
  if (!context) throw new Error('useSubjects must be used inside a SubjectsProvider');
  return context;
}
