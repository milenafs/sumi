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
import { createId, emptyData, loadData, saveData } from '@/lib/storage';
import type { AppData, Absence, Profile, Settings, Subject } from '@/lib/types';

type SubjectDraft = Omit<Subject, 'id' | 'createdAt' | 'archived'>;

type SubjectsContextValue = {
  ready: boolean;
  subjects: Subject[];
  absences: Absence[];
  profile: Profile;
  settings: Settings;
  getSubject: (id: string) => Subject | undefined;
  faultsOf: (subjectId: string) => number;
  absencesOf: (subjectId: string) => Absence[];
  hasAbsenceOn: (subjectId: string, date: string) => boolean;
  addSubject: (draft: SubjectDraft) => Subject;
  updateSubject: (id: string, patch: Partial<SubjectDraft>) => void;
  removeSubject: (id: string) => void;
  setArchived: (id: string, archived: boolean) => void;
  addAbsence: (subjectId: string, date?: string) => void;
  removeAbsence: (absenceId: string) => void;
  removeAbsenceOn: (subjectId: string, date: string) => void;
  setAbsenceNote: (absenceId: string, note: string) => void;
  updateProfile: (patch: Partial<Profile>) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  /** Swaps in an imported backup, replacing everything. */
  replaceAll: (data: AppData) => void;
};

const SubjectsContext = createContext<SubjectsContextValue | null>(null);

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
    void saveData(data);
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
    (subjectId: string, date: string) =>
      data.absences.some(
        (absence) => absence.subjectId === subjectId && absence.date === date,
      ),
    [data.absences],
  );

  const addSubject = useCallback((draft: SubjectDraft) => {
    const subject: Subject = {
      ...draft,
      id: createId(),
      archived: false,
      createdAt: new Date().toISOString(),
    };
    setData((current) => ({ ...current, subjects: [...current.subjects, subject] }));
    return subject;
  }, []);

  const updateSubject = useCallback((id: string, patch: Partial<SubjectDraft>) => {
    setData((current) => ({
      ...current,
      subjects: current.subjects.map((subject) =>
        subject.id === id ? { ...subject, ...patch } : subject,
      ),
    }));
  }, []);

  const removeSubject = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      subjects: current.subjects.filter((subject) => subject.id !== id),
      absences: current.absences.filter((absence) => absence.subjectId !== id),
    }));
  }, []);

  const setArchived = useCallback((id: string, archived: boolean) => {
    setData((current) => ({
      ...current,
      subjects: current.subjects.map((subject) =>
        subject.id === id ? { ...subject, archived } : subject,
      ),
    }));
  }, []);

  const addAbsence = useCallback((subjectId: string, date = todayISO()) => {
    setData((current) => ({
      ...current,
      absences: [
        ...current.absences,
        { id: createId(), subjectId, date, createdAt: new Date().toISOString() },
      ],
    }));
  }, []);

  const removeAbsence = useCallback((absenceId: string) => {
    setData((current) => ({
      ...current,
      absences: current.absences.filter((absence) => absence.id !== absenceId),
    }));
  }, []);

  /** Undoing a swipe drops the most recent fault recorded on that date. */
  const removeAbsenceOn = useCallback((subjectId: string, date: string) => {
    setData((current) => {
      let index = -1;
      for (let i = current.absences.length - 1; i >= 0; i -= 1) {
        const absence = current.absences[i];
        if (absence.subjectId === subjectId && absence.date === date) {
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
      addSubject,
      updateSubject,
      removeSubject,
      setArchived,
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
      addSubject,
      updateSubject,
      removeSubject,
      setArchived,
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
