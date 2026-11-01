import { useLocalSearchParams, useRouter } from 'expo-router';
import { Fragment, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';

import { NoClassesToday } from '@/components/empty/NoClassesToday';
import { NoSubjectsState } from '@/components/empty/NoSubjectsState';
import { AgendaRow } from '@/components/home/AgendaRow';
import { ClassCard } from '@/components/home/ClassCard';
import { DayStrip } from '@/components/home/DayStrip';
import { HomeHeader } from '@/components/home/HomeHeader';
import { NowLine } from '@/components/home/NowLine';
import { SwipeHint } from '@/components/home/SwipeHint';
import { SwipeableClassCard } from '@/components/home/SwipeableClassCard';
import { UpdateBanner } from '@/components/home/UpdateBanner';
import { useNow } from '@/components/home/useNow';
import { FloatingActionButton } from '@/components/ui/FloatingActionButton';
import { OverflowMenu } from '@/components/ui/OverflowMenu';
import { Palette, Spacing } from '@/constants/theme';
import {
  classesOn,
  daysUntil,
  isHappeningNow,
  nextClass,
  upcomingDays,
  weekdaysWithClasses,
} from '@/lib/agenda';
import {
  WEEKDAY_NAMES,
  fromISODate,
  minutesToTime,
  timeToMinutes,
  toISODate,
  todayISO,
} from '@/lib/date';
import type { Meeting, Weekday } from '@/lib/types';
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
  const {
    ready,
    subjects,
    settings,
    faultsOf,
    hasAbsenceOn,
    addAbsence,
    removeAbsenceOn,
    updateSettings,
  } = useSubjects();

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

  const selectedDate = days[selectedIndex];
  const selectedKey = toISODate(selectedDate);
  const isToday = selectedIndex === 0;

  const items = useMemo(
    () =>
      classesOn(subjects, selectedDate.getDay() as Weekday).map((item) => ({
        ...item,
        missed: hasAbsenceOn(item.subject.id, selectedKey),
      })),
    [subjects, selectedDate, selectedKey, hasAbsenceOn],
  );
  const withClasses = useMemo(() => weekdaysWithClasses(subjects), [subjects]);

  // Only today can be marked: the swipe records a fault for that date.
  const now = useNow();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const nowLabel = minutesToTime(nowMinutes);
  const happening = items.map((item) => isHappeningNow(item.meeting, now));
  const anyHappening = happening.some(Boolean);
  const firstUpcoming = items.findIndex((item) => timeToMinutes(item.meeting.start) > nowMinutes);
  const progressOf = (meeting: Meeting) =>
    (nowMinutes - timeToMinutes(meeting.start)) /
    (timeToMinutes(meeting.end) - timeToMinutes(meeting.start));
  // The tip stays until the swipe has been used once, or dismissed.
  const showHint = ready && isToday && !settings.swipeHintSeen && items.some((i) => !i.missed);
  const understood = () => {
    if (!settings.swipeHintSeen) updateSettings({ swipeHintSeen: true });
  };

  const next = nextClass(subjects, days[0]);

  const openSubject = (id: string) => router.push({ pathname: '/subject/[id]', params: { id } });

  const renderRow = (item: (typeof items)[number], index: number) => {
    const common = {
      subject: item.subject,
      meeting: item.meeting,
      faults: faultsOf(item.subject.id),
      missed: item.missed,
      showTime: false,
      onPress: () => openSubject(item.subject.id),
    };

    return (
      <Animated.View
        key={`${item.subject.id}-${item.meeting.start}`}
        entering={FadeInDown.delay(index * 60).duration(280)}
        layout={LinearTransition.duration(260)}>
        <AgendaRow
          start={item.meeting.start}
          end={item.meeting.end}
          live={isToday && !item.missed && isHappeningNow(item.meeting, now)}
          progress={isToday && happening[index] ? progressOf(item.meeting) : undefined}>
          {isToday ? (
            <SwipeableClassCard
              {...common}
              onMarkMissed={() => {
                understood();
                addAbsence(item.subject.id, selectedKey);
              }}
              onUndoMissed={() => {
                understood();
                removeAbsenceOn(item.subject.id, selectedKey);
              }}
            />
          ) : (
            <ClassCard {...common} />
          )}
        </AgendaRow>
      </Animated.View>
    );
  };

  return (
    <View style={styles.screen}>
      <HomeHeader
        date={selectedDate}
        isToday={isToday}
        action={
          <OverflowMenu
            items={[
              {
                label: 'Configurações',
                icon: 'gearshape',
                onPress: () => router.push('/settings'),
              },
            ]}
          />
        }>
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

        {!ready ? null : subjects.length === 0 ? (
          <NoSubjectsState onAdd={() => router.push('/subject/new')} />
        ) : items.length === 0 ? (
          <NoClassesToday
            isToday={isToday}
            dayPhrase={DAY_PHRASE[selectedDate.getDay()]}
            next={
              next
                ? {
                    text: `Próxima aula: ${WEEKDAY_NAMES[next.meeting.weekday]}, ${next.meeting.start} · ${next.subject.code}`,
                    // Only offered while that day is on the strip.
                    goLabel:
                      next.inDays <= 6 ? `Ver ${WEEKDAY_NAMES[next.meeting.weekday]}` : undefined,
                    onGo: next.inDays <= 6 ? () => select(next.inDays) : undefined,
                  }
                : {
                    text: 'Cadastre os horários das matérias para vê-las na agenda.',
                  }
            }
          />
        ) : (
          <View style={styles.agenda}>
            {showHint ? <SwipeHint onDismiss={understood} /> : null}
            {items.map((item, index) => (
              <Fragment key={`${item.subject.id}-${item.meeting.start}`}>
                {/* Between classes, the line sits before the first one still to come. */}
                {isToday && index === firstUpcoming && !anyHappening ? (
                  <NowLine time={nowLabel} />
                ) : null}
                {renderRow(item, index)}
              </Fragment>
            ))}
            {isToday && firstUpcoming === -1 && !anyHappening ? (
              <NowLine time={nowLabel} />
            ) : null}
          </View>
        )}
      </ScrollView>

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
