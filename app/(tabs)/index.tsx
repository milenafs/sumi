import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { HomeHeader } from '@/components/home/HomeHeader';
import { SwipeableClassCard } from '@/components/home/SwipeableClassCard';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { Palette, Spacing } from '@/constants/theme';
import { timeToMinutes, todayISO, weekdayOf } from '@/lib/date';
import type { Meeting, Subject } from '@/lib/types';
import { useSubjects } from '@/store/subjects';

type TodayClass = { subject: Subject; meeting: Meeting; missed: boolean };

export default function HomeScreen() {
  const router = useRouter();
  const { ready, subjects, absences, profile, faultsOf, hasAbsenceOn, addAbsence, removeAbsenceOn } =
    useSubjects();

  const today = new Date();
  const todayKey = todayISO();
  const weekday = weekdayOf(today);

  const classes = useMemo<TodayClass[]>(() => {
    return subjects
      .filter((subject) => !subject.archived)
      .flatMap((subject) =>
        subject.meetings
          .filter((meeting) => meeting.weekday === weekday)
          .map((meeting) => ({
            subject,
            meeting,
            missed: hasAbsenceOn(subject.id, todayKey),
          })),
      )
      .sort((a, b) => timeToMinutes(a.meeting.start) - timeToMinutes(b.meeting.start));
  }, [subjects, weekday, todayKey, hasAbsenceOn]);

  const present = classes.filter((item) => !item.missed);
  const missed = classes.filter((item) => item.missed);

  const renderCard = (item: TodayClass) => (
    <SwipeableClassCard
      key={`${item.subject.id}-${item.meeting.start}`}
      subject={item.subject}
      meeting={item.meeting}
      faults={faultsOf(item.subject.id)}
      missed={item.missed}
      onPress={() => router.push({ pathname: '/subject/[id]', params: { id: item.subject.id } })}
      onMarkMissed={() => addAbsence(item.subject.id, todayKey)}
      onUndoMissed={() => removeAbsenceOn(item.subject.id, todayKey)}
    />
  );

  return (
    <View style={styles.screen}>
      <HomeHeader name={profile.name} totalFaults={absences.length} date={today} />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {!ready ? null : classes.length === 0 ? (
          <View style={styles.empty}>
            <AppText weight="medium" style={styles.emptyTitle}>
              {subjects.length === 0 ? 'Nenhuma matéria cadastrada' : 'Nenhuma aula hoje'}
            </AppText>
            <AppText style={styles.emptyText}>
              {subjects.length === 0
                ? 'Cadastre suas matérias e o horário das aulas para começar a acompanhar as faltas.'
                : 'Aproveite o dia — nenhuma das suas matérias tem aula hoje.'}
            </AppText>
            {subjects.length === 0 ? (
              <Button
                label="Adicionar matéria"
                onPress={() => router.push('/subject/new')}
                style={styles.emptyButton}
              />
            ) : null}
          </View>
        ) : (
          <View style={styles.sections}>
            {present.length > 0 ? (
              <View style={styles.section}>
                <SectionLabel>AULAS COM PRESENÇA</SectionLabel>
                {present.map(renderCard)}
              </View>
            ) : null}

            {missed.length > 0 ? (
              <View style={styles.section}>
                <SectionLabel>AULAS FALTANDO HOJE</SectionLabel>
                {missed.map(renderCard)}
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  body: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  sections: {
    gap: Spacing.xxl,
  },
  section: {
    gap: Spacing.md,
  },
  empty: {
    alignItems: 'center',
    gap: Spacing.sm,
    paddingTop: 64,
    paddingHorizontal: Spacing.lg,
  },
  emptyTitle: {
    fontSize: 18,
    color: Palette.text,
  },
  emptyText: {
    fontSize: 13,
    textAlign: 'center',
    color: Palette.textMuted,
  },
  emptyButton: {
    marginTop: Spacing.lg,
    alignSelf: 'stretch',
  },
});
