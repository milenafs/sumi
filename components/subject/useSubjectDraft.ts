import { useMemo, useState } from 'react';

import { catalogSemester, offeringFingerprint, type CatalogSubject } from '@/lib/catalog';
import { laterTerm, subjectTerm, termOf } from '@/lib/semester';
import { defaultAllowedFaults, effectiveFaultMode, formatFaults, hasSplitDays } from '@/lib/faults';
import type { CatalogLink, FaultMode, Meeting, Subject } from '@/lib/types';
import { useSubjects } from '@/store/subjects';

export type SubjectDraft = Omit<Subject, 'id' | 'createdAt' | 'archived'>;

/**
 * Everything that is typed when a subject is created or edited, shared by the
 * single-page edit form and the step-by-step "Adicionar matéria" flow.
 */
export function useSubjectDraft(initial?: Subject) {
  const { settings, findSubjectByCode } = useSubjects();
  const [code, setCode] = useState(initial?.code ?? '');
  const [name, setName] = useState(initial?.name ?? '');
  const [credits, setCredits] = useState(initial ? String(initial.credits) : '');
  const [professor, setProfessor] = useState(initial?.professor ?? '');
  const [turma, setTurma] = useState(initial?.turma ?? '');
  const [meetings, setMeetings] = useState<Meeting[]>(initial?.meetings ?? []);
  // How a day with several classes counts. Asked of the student only when it matters.
  const [faultMode, setFaultModeState] = useState<FaultMode | undefined>(initial?.faultMode);
  // Only stop auto-filling once the student types their own limit.
  const [allowedOverride, setAllowedOverride] = useState<string | null>(
    initial ? formatFaults(initial.allowedFaults) : null,
  );

  // The turma it came from, so a later catalogue can say what changed.
  const [catalogLink, setCatalogLink] = useState<CatalogLink | undefined>(initial?.catalog);

  // The semester it belongs to: the catalogue's, or today's if that is later,
  // unless the student says otherwise (a subject planned for the next one).
  const [term, setTermState] = useState(() =>
    initial ? subjectTerm(initial) : laterTerm(catalogSemester(), termOf()),
  );
  const [termChosen, setTermChosen] = useState(false);
  const setTerm = (next: string) => {
    setTermChosen(true);
    setTermState(next);
  };

  /** Picking a subject from the semester's catalogue fills the rest. */
  const applyCatalogSubject = (subject: CatalogSubject) => {
    setCatalogLink({
      semester: catalogSemester(),
      code: subject.code,
      turma: subject.turma,
      seen: offeringFingerprint(subject),
    });
    // A catalogue older than today's semester must not date the subject in the
    // past — and a semester the student picked by hand is theirs to keep.
    if (!termChosen && !initial) setTermState(laterTerm(catalogSemester(), termOf()));
    setCode(subject.code);
    setName(subject.name);
    setCredits(String(subject.credits));
    setProfessor(subject.professor ?? '');
    setTurma(subject.turma ?? '');
    // A turma listed without a schedule must not wipe the one already typed.
    if (subject.meetings.length > 0) {
      setMeetings(subject.meetings.map((meeting) => ({ ...meeting })));
      // Let the suggested limit follow the catalogue's schedule again.
      setAllowedOverride(null);
    }
  };

  const split = hasSplitDays(meetings);
  const effectiveMode = effectiveFaultMode(meetings, faultMode);
  const suggestedAllowed = useMemo(
    () => defaultAllowedFaults(meetings, settings.maxFaultPercent, effectiveMode),
    [meetings, settings.maxFaultPercent, effectiveMode],
  );
  const allowedValue = allowedOverride ?? formatFaults(suggestedAllowed);

  const parsedAllowed = Number(allowedValue.replace(',', '.'));

  // Another subject already using this code — a subject being edited doesn't
  // count against itself.
  const duplicate = findSubjectByCode(code, initial?.id);
  const codeError = duplicate
    ? `Você já tem ${duplicate.code} (${duplicate.name}). Cada matéria só pode ser cadastrada uma vez.`
    : undefined;

  /** Picking how to count lets the suggested limit follow it again. */
  const setFaultMode = (mode: FaultMode) => {
    setFaultModeState(mode);
    setAllowedOverride(null);
  };

  const finalCode = code.trim().toUpperCase();

  const toDraft = (): SubjectDraft => ({
    code: finalCode,
    name: name.trim(),
    credits: Number(credits.replace(',', '.')) || 0,
    professor: professor.trim() || undefined,
    turma: turma.trim().toUpperCase() || undefined,
    meetings,
    allowedFaults: Number.isFinite(parsedAllowed) ? parsedAllowed : suggestedAllowed,
    // Only meaningful when a day has several classes; otherwise both count the same.
    faultMode: split ? faultMode : undefined,
    // A code typed over the picked one is a different subject: drop the link.
    catalog: catalogLink?.code.toUpperCase() === finalCode ? catalogLink : undefined,
    term,
  });

  return {
    maxFaultPercent: settings.maxFaultPercent,
    code,
    setCode,
    name,
    setName,
    credits,
    setCredits,
    professor,
    setProfessor,
    turma,
    setTurma,
    term,
    setTerm,
    meetings,
    setMeetings,
    allowedValue,
    setAllowedOverride,
    /** Some day has more than one class: the student must say how faults count. */
    split,
    faultMode,
    /** How faults actually count for the schedule as it stands. */
    effectiveMode,
    setFaultMode,
    /** The question applies and has not been answered. */
    needsFaultMode: split && faultMode === undefined,
    applyCatalogSubject,
    /** Set when the code belongs to another subject: the message to show. */
    codeError,
    /** A subject needs a code and a name, and the code can't already be taken. */
    isComplete: code.trim().length > 0 && name.trim().length > 0 && !duplicate,
    toDraft,
  };
}
