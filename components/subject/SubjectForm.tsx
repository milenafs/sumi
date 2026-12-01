import { StyleSheet, View } from 'react-native';

import { CodeField } from '@/components/subject/CodeField';
import { FaultModeQuestion } from '@/components/subject/FaultModeQuestion';
import { MeetingsEditor } from '@/components/subject/MeetingsEditor';
import { SemesterField } from '@/components/subject/SemesterField';
import { useSubjectDraft, type SubjectDraft } from '@/components/subject/useSubjectDraft';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { TextButton } from '@/components/ui/TextButton';
import { Palette, Spacing } from '@/constants/theme';
import { formatFaults } from '@/lib/faults';
import type { Subject } from '@/lib/types';

export type { SubjectDraft };

export type SubjectFormProps = {
  initial?: Subject;
  submitLabel: string;
  onSubmit: (draft: SubjectDraft) => void;
  /** Shown as a quiet link under the main button. */
  onCancel?: () => void;
};

/** The single-page form, used to edit a subject that already exists. */
export function SubjectForm({ initial, submitLabel, onSubmit, onCancel }: SubjectFormProps) {
  const draft = useSubjectDraft(initial);

  return (
    <View style={styles.form}>
      <SectionLabel>INFORMAÇÕES</SectionLabel>

      <CodeField
        value={draft.code}
        onChangeText={draft.setCode}
        onSelect={draft.applyCatalogSubject}
        error={draft.codeError}
      />
      <Field
        label="Nome"
        value={draft.name}
        onChangeText={draft.setName}
        placeholder="Nome da matéria"
      />
      <Field
        label="Créditos"
        value={draft.credits}
        onChangeText={draft.setCredits}
        keyboardType="numeric"
        placeholder="6"
      />
      <Field
        label="Professor"
        value={draft.professor}
        onChangeText={draft.setProfessor}
        placeholder="—"
      />
      <Field
        label="Turma"
        value={draft.turma}
        onChangeText={draft.setTurma}
        autoCapitalize="characters"
        placeholder="—"
      />
      <SemesterField value={draft.term} onChange={draft.setTerm} />

      <View style={styles.section}>
        <SectionLabel>HORÁRIOS</SectionLabel>
        {draft.meetings.length === 0 ? (
          <AppText style={styles.hint}>
            Adicione os dias e horários das aulas para que a matéria apareça na Home.
          </AppText>
        ) : null}
        <MeetingsEditor meetings={draft.meetings} onChange={draft.setMeetings} />
      </View>

      <View style={styles.section}>
        <SectionLabel>LIMITE DE FALTAS</SectionLabel>
        {draft.split ? (
          <FaultModeQuestion
            meetings={draft.meetings}
            value={draft.faultMode}
            onChange={draft.setFaultMode}
          />
        ) : null}
        <Field
          label="Faltas permitidas"
          hint={`${formatFaults(draft.maxFaultPercent)}% das aulas do semestre, calculado a partir dos horários.`}
          value={draft.allowedValue}
          onChangeText={draft.setAllowedOverride}
          keyboardType="numeric"
        />
      </View>

      <Button
        label={submitLabel}
        onPress={() => onSubmit(draft.toDraft())}
        disabled={!draft.isComplete || draft.needsFaultMode}
        style={styles.submit}
      />
      {draft.isComplete ? null : (
        <AppText style={styles.hint}>
          {draft.codeError
            ? 'Troque o código para salvar.'
            : 'Preencha o código e o nome da matéria.'}
        </AppText>
      )}
      {draft.isComplete && draft.needsFaultMode ? (
        <AppText style={styles.hint}>Escolha como contar as faltas para salvar.</AppText>
      ) : null}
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
