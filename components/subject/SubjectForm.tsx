import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CodeField } from '@/components/subject/CodeField';
import { MeetingsEditor } from '@/components/subject/MeetingsEditor';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { TextButton } from '@/components/ui/TextButton';
import { Palette, Spacing } from '@/constants/theme';
import type { CatalogSubject } from '@/lib/catalog';
import { defaultAllowedFaults, formatFaults } from '@/lib/faults';
import type { Meeting, Subject } from '@/lib/types';
import { useSubjects } from '@/store/subjects';

export type SubjectDraft = Omit<Subject, 'id' | 'createdAt' | 'archived'>;

export type SubjectFormProps = {
  initial?: Subject;
  submitLabel: string;
  onSubmit: (draft: SubjectDraft) => void;
  /** Shown as a quiet link under the main button. */
  onCancel?: () => void;
};

export function SubjectForm({ initial, submitLabel, onSubmit, onCancel }: SubjectFormProps) {
  const { settings } = useSubjects();
  const [code, setCode] = useState(initial?.code ?? '');
  const [name, setName] = useState(initial?.name ?? '');
  const [credits, setCredits] = useState(initial ? String(initial.credits) : '');
  const [professor, setProfessor] = useState(initial?.professor ?? '');
  const [meetings, setMeetings] = useState<Meeting[]>(initial?.meetings ?? []);
  // Only stop auto-filling once the student types their own limit.
  const [allowedOverride, setAllowedOverride] = useState<string | null>(
    initial ? formatFaults(initial.allowedFaults) : null,
  );

  /** Picking a subject from the semester's catalogue fills the rest of the form. */
  const applyCatalogSubject = (subject: CatalogSubject) => {
    setCode(subject.code);
    setName(subject.name);
    setCredits(String(subject.credits));
    setProfessor(subject.professor ?? '');
    if (subject.meetings?.length) {
      setMeetings(subject.meetings.map((meeting) => ({ ...meeting })));
      // Let the suggested limit follow the catalogue's schedule again.
      setAllowedOverride(null);
    }
  };

  const suggestedAllowed = useMemo(
    () => defaultAllowedFaults(meetings, settings.maxFaultPercent),
    [meetings, settings.maxFaultPercent],
  );
  const allowedValue = allowedOverride ?? formatFaults(suggestedAllowed);
  const canSubmit = code.trim().length > 0 && name.trim().length > 0;

  const handleSubmit = () => {
    const parsedAllowed = Number(allowedValue.replace(',', '.'));
    onSubmit({
      code: code.trim().toUpperCase(),
      name: name.trim(),
      credits: Number(credits.replace(',', '.')) || 0,
      professor: professor.trim() || undefined,
      meetings,
      allowedFaults: Number.isFinite(parsedAllowed) ? parsedAllowed : suggestedAllowed,
    });
  };

  return (
    <View style={styles.form}>
      <SectionLabel>INFORMAÇÕES</SectionLabel>

      <CodeField value={code} onChangeText={setCode} onSelect={applyCatalogSubject} />
      <Field label="Nome" value={name} onChangeText={setName} placeholder="Nome da matéria" />
      <Field
        label="Créditos"
        value={credits}
        onChangeText={setCredits}
        keyboardType="numeric"
        placeholder="6"
      />
      <Field label="Professor" value={professor} onChangeText={setProfessor} placeholder="—" />

      <View style={styles.section}>
        <SectionLabel>HORÁRIOS</SectionLabel>
        {meetings.length === 0 ? (
          <AppText style={styles.hint}>
            Adicione os dias e horários das aulas para que a matéria apareça na Home.
          </AppText>
        ) : null}
        <MeetingsEditor meetings={meetings} onChange={setMeetings} />
      </View>

      <View style={styles.section}>
        <SectionLabel>LIMITE DE FALTAS</SectionLabel>
        <Field
          label="Faltas permitidas"
          hint={`${formatFaults(settings.maxFaultPercent)}% das aulas do semestre, calculado a partir dos horários.`}
          value={allowedValue}
          onChangeText={setAllowedOverride}
          keyboardType="numeric"
        />
      </View>

      <Button
        label={submitLabel}
        onPress={handleSubmit}
        disabled={!canSubmit}
        style={styles.submit}
      />
      {canSubmit ? null : (
        <AppText style={styles.hint}>Preencha o código e o nome da matéria.</AppText>
      )}
      {onCancel ? <TextButton label="Cancelar" tone="muted" onPress={onCancel} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    width: '100%',
    gap: Spacing.md,
  },
  section: {
    width: '100%',
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  hint: {
    fontSize: 12,
    textAlign: 'center',
    color: Palette.textMuted,
  },
  submit: {
    marginTop: Spacing.lg,
  },
});
