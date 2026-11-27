import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';

import { NoClassesToday } from '@/components/empty/NoClassesToday';
import { NoSubjectsState } from '@/components/empty/NoSubjectsState';
import { AgendaRow } from '@/components/home/AgendaRow';
import { ClassCard } from '@/components/home/ClassCard';
import { DayStrip } from '@/components/home/DayStrip';
import { HomeHeader } from '@/components/home/HomeHeader';
import { SemesterEndCard } from '@/components/home/SemesterEndCard';
import { UpdateBanner } from '@/components/home/UpdateBanner';
import { useNow } from '@/components/home/useNow';
import { FloatingActionButton } from '@/components/ui/FloatingActionButton';
import { Palette, Spacing } from '@/constants/theme';
import {
  classesOn,
  daysUntil,
  isHappeningNow,
  upcomingDays,
  weekdaysWithClasses,
} from '@/lib/agenda';
import { fromISODate, toISODate, todayISO } from '@/lib/date';
import { faultSlot } from '@/lib/faults';
import type { Weekday } from '@/lib/types';
import { useSubjects } from '@/store/subjects';

/** How a weekday reads after "sem aulas": feminine for the -feira days. */
const DAY_PHRASE = [
  'no domingo',
  'na segunda',
  'na terça',
  'na quarta',
  'na quinta',
  'na sexta',
  'no sábado',
] as const;

export default function HomeScreen() {
  const router = useRouter();
  // Set by "Adicionar matéria" so a new subject lands on the day it meets.
  const { day } = useLocalSearchParams<{ day?: string }>();
  const { ready, subjects, faultsOf, hasAbsenceOn, addAbsence, removeAbsenceOn } = useSubjects();

  const todayKey = todayISO();
  const days = useMemo(() => upcomingDays(fromISODate(todayKey)), [todayKey]);

  // The day being looked at is the student's own tap, unless a new `day`
  // arrived since — then that wins, with no effect needed to sync the two.
  const [selection, setSelection] = useState<{ param?: string; index: number }>({ index: 0 });
  const paramWeekday = day !== undefined && /^[0-6]$/.test(day) ? (Number(day) as Weekday) : null;
  const selectedIndex =
    selection.param === day
      ? selection.index
      : paramWeekday === null
        ? 0
        : daysUntil(paramWeekday, days[0]);
  const select = (index: number) => setSelection({ param: day, index });

  // Swiping the page changes the day: right goes forward, left goes back. The
  // cards have no gesture of their own, so this works anywhere on the screen.
  const changeDay = (step: number) => {
    const target = selectedIndex + step;
    if (target >= 0 && target < days.length) select(target);
  };
  const daySwipe = Gesture.Pan()
    .runOnJS(true)
    .activeOffsetX([-40, 40])
    .failOffsetY([-16, 16])
    .onEnd((event) => {
      if (event.translationX > 60) changeDay(1);
      else if (event.translationX < -60) changeDay(-1);
    });

  const selectedDate = days[selectedIndex];
  const selectedKey = toISODate(selectedDate);
  const isToday = selectedIndex === 0;

  const items = useMemo(
    () =>
      classesOn(subjects, selectedDate.getDay() as Weekday).map((item) => ({
        ...item,
        missed: hasAbsenceOn(item.subject.id, selectedKey, faultSlot(item.subject, item.meeting)),
      })),
    [subjects, selectedDate, selectedKey, hasAbsenceOn],
  );
  const withClasses = useMemo(() => weekdaysWithClasses(subjects), [subjects]);

  // The "AGORA" label follows the clock.
  const now = useNow();

  const openSubject = (id: string) => router.push({ pathname: '/subject/[id]', params: { id } });

  const renderRow = (item: (typeof items)[number], index: number) => {
    const common = {
      subject: item.subject,
      meeting: item.meeting,
      faults: faultsOf(item.subject.id),
      missed: item.missed,
      showTime: false,
      onPress: () => openSubject(item.subject.id),
      // On the card itself, so its shadow fades in with it.
      entering: FadeInDown.delay(index * 60).duration(280),
    };

    return (
      <Animated.View
        key={`${item.subject.id}-${item.meeting.start}`}
        layout={LinearTransition.duration(260)}>
        <AgendaRow
          start={item.meeting.start}
          end={item.meeting.end}
          live={isToday && !item.missed && isHappeningNow(item.meeting, now)}>
          {/* Only today can be marked: the button records a fault for that date. */}
          <ClassCard
            {...common}
            onToggleMissed={
              isToday
                ? () =>
                    item.missed
                      ? removeAbsenceOn(
                          item.subject.id,
                          selectedKey,
                          faultSlot(item.subject, item.meeting),
                        )
                      : addAbsence(
                          item.subject.id,
                          selectedKey,
                          faultSlot(item.subject, item.meeting),
                        )
                : undefined
            }
          />
        </AgendaRow>
      </Animated.View>
    );
  };

  return (
    <View style={styles.screen}>
      <GestureDetector gesture={daySwipe}>
        <View style={styles.screen}>
          <HomeHeader date={selectedDate} isToday={isToday}>
            <DayStrip
              days={days}
              selected={selectedIndex}
              withClasses={withClasses}
              onSelect={select}
            />
          </HomeHeader>

          <ScrollView
            bounces
            alwaysBounceVertical
            overScrollMode="always"
            contentContainerStyle={styles.body}
            showsVerticalScrollIndicator={false}>
            <UpdateBanner />
            <SemesterEndCard />

            {!ready ? null : subjects.length === 0 ? (
              <NoSubjectsState onAdd={() => router.push('/subject/new')} />
            ) : items.length === 0 ? (
              <NoClassesToday isToday={isToday} dayPhrase={DAY_PHRASE[selectedDate.getDay()]} />
            ) : (
              <View style={styles.agenda}>{items.map(renderRow)}</View>
            )}
          </ScrollView>
        </View>
      </GestureDetector>

      {/* With no subjects at all, the empty state already carries the big
          "Adicionar matéria" button — a second one would only repeat it. */}
      {ready && subjects.length > 0 ? (
        <FloatingActionButton
          icon="plus"
          label="Adicionar matéria"
          onPress={() => router.push('/subject/new')}
          style={styles.fab}
        />
      ) : null}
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
    // Room for the FAB (56) plus its 16 dp margin, so the last card clears it.
    paddingBottom: 56 + Spacing.lg * 2,
  },
  agenda: {
    gap: Spacing.md,
  },
  // Material: 16 dp from the right edge and from whatever sits below.
  fab: {
    right: Spacing.lg,
    bottom: Spacing.lg,
  },
});
