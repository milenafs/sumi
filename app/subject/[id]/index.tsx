import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CatalogChangeNote } from '@/components/subject/CatalogChangeNote';
import { FaultHistory } from '@/components/subject/FaultHistory';
import { FaultMeter } from '@/components/subject/FaultMeter';
import { InfoCard, InfoRow } from '@/components/subject/InfoCard';
import { AppText } from '@/components/ui/AppText';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { HeaderAction } from '@/components/ui/HeaderAction';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { TextButton } from '@/components/ui/TextButton';
import { Palette, Spacing, StatusPalette } from '@/constants/theme';
import { inferTurma } from '@/lib/catalog';
import { WEEKDAY_NAMES } from '@/lib/date';
import { formatFaults, statusFor } from '@/lib/faults';
import { subjectTerm, termLabel } from '@/lib/semester';
import { useSubjects } from '@/store/subjects';

export default function SubjectScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    settings,
    getSubject,
    faultsOf,
    absencesOf,
    addAbsence,
    removeAbsence,
    setAbsenceNote,
    removeSubject,
  } = useSubjects();
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const subject = getSubject(id);

  if (!subject) {
    return (
      <View style={styles.screen}>
        <ScreenHeader title="Visualizar Matéria" />
        <View style={styles.missing}>
          <AppText style={styles.missingText}>Matéria não encontrada.</AppText>
        </View>
      </View>
    );
  }

  const faults = faultsOf(subject.id);
  const absences = absencesOf(subject.id);
  const status = statusFor(faults, subject.allowedFaults);

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="Visualizar Matéria"
        action={
          <HeaderAction
            icon="pencil"
            label="Editar matéria"
            onPress={() =>
              router.push({ pathname: '/subject/[id]/edit', params: { id: subject.id } })
            }
          />
        }
      />

      <ScrollView
        bounces
        alwaysBounceVertical
        overScrollMode="always"
        contentContainerStyle={[styles.body, { paddingBottom: 32 + insets.bottom }]}
        showsVerticalScrollIndicator={false}>
        <InfoCard style={styles.titleCard}>
          <View style={[styles.statusDot, { backgroundColor: StatusPalette[status] }]} />
          <View style={styles.titleText}>
            <AppText weight="medium" style={styles.code}>
              {subject.code}
            </AppText>
            <AppText style={styles.name}>{subject.name}</AppText>
          </View>
        </InfoCard>

        <CatalogChangeNote subject={subject} />

        <SectionLabel>INFORMAÇÕES</SectionLabel>
        <InfoCard>
          <InfoRow label="Créditos" value={subject.credits} />
          <InfoRow label="Faltas permitidas" value={formatFaults(subject.allowedFaults)} />
          <InfoRow
            label="Turma"
            value={
              subject.turma ||
              subject.catalog?.turma ||
              // Saved before turmas were kept: the catalogue can usually tell which it was.
              inferTurma({ ...subject, term: subjectTerm(subject) }) ||
              '—'
            }
          />
          <InfoRow label="Semestre" value={termLabel(subjectTerm(subject))} />
          <InfoRow label="Professor" value={subject.professor || '—'} />
        </InfoCard>

        <SectionLabel>HORÁRIOS</SectionLabel>
        <InfoCard>
          {subject.meetings.length === 0 ? (
            <AppText style={styles.empty}>Nenhum horário cadastrado.</AppText>
          ) : (
            subject.meetings.map((meeting, index) => (
              <InfoRow
                key={`${meeting.weekday}-${meeting.start}-${index}`}
                label={WEEKDAY_NAMES[meeting.weekday]}
                noWrap
                value={`${meeting.start}–${meeting.end}${
                  meeting.location ? ` · ${meeting.location}` : ''
                }`}
              />
            ))
          )}
        </InfoCard>

        <SectionLabel>FALTAS</SectionLabel>
        <InfoCard>
          <FaultMeter
            mode={subject.faultMode ?? 'day'}
            faults={faults}
            allowed={subject.allowedFaults}
            meetings={subject.meetings}
            minAttendancePercent={100 - settings.maxFaultPercent}
          />
          <FaultHistory
            absences={absences}
            meetings={subject.meetings}
            perClass={subject.faultMode === 'class'}
            onAdd={(date, meetingStart) => addAbsence(subject.id, date, meetingStart)}
            onRemove={removeAbsence}
            onNote={setAbsenceNote}
          />
        </InfoCard>

        <TextButton
          label="Excluir matéria"
          icon="trash"
          tone="danger"
          onPress={() => setConfirmingDelete(true)}
          style={styles.delete}
        />
      </ScrollView>

      <ConfirmDialog
        visible={confirmingDelete}
        title="Excluir Matéria"
        message={`A matéria ${subject.code} – ${subject.name} e todas as suas faltas serão excluídas.`}
        onCancel={() => setConfirmingDelete(false)}
        onConfirm={() => {
          setConfirmingDelete(false);
          removeSubject(subject.id);
          router.back();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  body: {
    paddingTop: 24,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  titleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  titleText: {
    flex: 1,
    gap: 2,
  },
  code: {
    fontSize: 24,
    lineHeight: 28,
    color: Palette.text,
  },
  name: {
    fontSize: 12,
    color: Palette.textMuted,
  },
  empty: {
    fontSize: 12,
    color: Palette.textMuted,
  },
  delete: {
    marginTop: Spacing.lg,
  },
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  missingText: {
    fontSize: 14,
    color: Palette.textMuted,
  },
});
