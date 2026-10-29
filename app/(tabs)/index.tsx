import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  FadeInDown,
  LinearTransition,
} from 'react-native-reanimated';

import { NoClassesToday } from '@/components/empty/NoClassesToday';
import { NoSubjectsState } from '@/components/empty/NoSubjectsState';
import { HomeHeader } from '@/components/home/HomeHeader';
import { SwipeHint } from '@/components/home/SwipeHint';
import { SwipeableClassCard } from '@/components/home/SwipeableClassCard';
import { UpdateBanner } from '@/components/home/UpdateBanner';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { Palette, Spacing } from '@/constants/theme';
import { timeToMinutes, todayISO, weekdayOf } from '@/lib/date';
import type { Meeting, Subject } from '@/lib/types';
import { useSubjects } from '@/store/subjects';

type TodayClass = { subject: Subject; meeting: Meeting; missed: boolean };

export default function HomeScreen() {
  const router = useRouter();
  const {
    ready,
    subjects,
    absences,
    profile,
    settings,
    faultsOf,
    hasAbsenceOn,
    addAbsence,
    removeAbsenceOn,
    updateSettings,
  } = useSubjects();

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
      .sort(
        (a, b) =>
          timeToMinutes(a.meeting.start) - timeToMinutes(b.meeting.start),
      );
  }, [subjects, weekday, todayKey, hasAbsenceOn]);

  const present = classes.filter((item) => !item.missed);
  const missed = classes.filter((item) => item.missed);

  // The tip stays until the swipe has been used once, or dismissed.
  const showHint = ready && !settings.swipeHintSeen && present.length > 0;
  const understood = () => {
    if (!settings.swipeHintSeen) updateSettings({ swipeHintSeen: true });
  };

  const renderCard = (item: TodayClass, index: number, peek = false) => (
    <Animated.View
      key={`${item.subject.id}-${item.meeting.start}`}
      entering={FadeInDown.delay(index * 60).duration(280)}
      layout={LinearTransition.duration(260)}>
      <SwipeableClassCard
        peek={peek}
        subject={item.subject}
        meeting={item.meeting}
        faults={faultsOf(item.subject.id)}
        missed={item.missed}
        onPress={() =>
          router.push({
            pathname: '/subject/[id]',
            params: { id: item.subject.id },
          })
        }
        onMarkMissed={() => {
          understood();
          addAbsence(item.subject.id, todayKey);
        }}
        onUndoMissed={() => {
          understood();
          removeAbsenceOn(item.subject.id, todayKey);
        }}
      />
    </Animated.View>
  );

  return (
    <View style={styles.screen}>
      <HomeHeader
        name={profile.name}
        totalFaults={absences.length}
        date={today}
      />

      <ScrollView
        bounces
        alwaysBounceVertical
        overScrollMode="always"
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}>
        <UpdateBanner />

        {!ready ? null : classes.length === 0 ? (
          subjects.length === 0 ? (
            <NoSubjectsState onAdd={() => router.push('/subject/new')} />
          ) : (
            <NoClassesToday />
          )
        ) : (
          <View style={styles.sections}>
            {present.length > 0 ? (
              <View style={styles.section}>
                <SectionLabel>AULAS DE HOJE</SectionLabel>
                {showHint ? <SwipeHint onDismiss={understood} /> : null}
                {present.map((item, index) =>
                  renderCard(item, index, showHint && index === 0),
                )}
              </View>
            ) : null}

            {missed.length > 0 ? (
              <View style={styles.section}>
                <SectionLabel>FALTEI HOJE</SectionLabel>
                {missed.map((item, index) => renderCard(item, index))}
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
    // Lets an empty state stretch to the full height and centre itself.
    flexGrow: 1,
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  sections: {
    gap: Spacing.xxl,
  },
  section: {
    gap: Spacing.md,
  },
});
