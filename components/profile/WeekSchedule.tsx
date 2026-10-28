import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { CardShadow, Palette, Radius, StatusPalette } from '@/constants/theme';
import { WEEKDAY_SHORT, timeToMinutes, weekdayOf } from '@/lib/date';
import { statusFor } from '@/lib/faults';
import type { Meeting, Subject, Weekday } from '@/lib/types';

export type WeekScheduleProps = {
  subjects: Subject[];
  faultsOf: (subjectId: string) => number;
  onSelect: (subject: Subject) => void;
};

type Entry = { subject: Subject; meeting: Meeting };

/** Monday to Saturday — Sunday only shows up when something is scheduled on it. */
const BASE_DAYS: Weekday[] = [1, 2, 3, 4, 5, 6];

/**
 * The student's week as a timetable: one row per weekday, each class in the
 * order it happens, tinted by how close that subject is to its fault limit.
 */
export function WeekSchedule({ subjects, faultsOf, onSelect }: WeekScheduleProps) {
  const today = weekdayOf(new Date());

  const byDay = new Map<Weekday, Entry[]>();
  for (const subject of subjects) {
    for (const meeting of subject.meetings) {
      const day = byDay.get(meeting.weekday) ?? [];
      day.push({ subject, meeting });
      byDay.set(meeting.weekday, day);
    }
  }
  for (const entries of byDay.values()) {
    entries.sort((a, b) => timeToMinutes(a.meeting.start) - timeToMinutes(b.meeting.start));
  }

  const days = byDay.has(0) ? ([0, ...BASE_DAYS] as Weekday[]) : BASE_DAYS;
  const unscheduled = subjects.filter((subject) => subject.meetings.length === 0);

  return (
    <View style={styles.card}>
      {days.map((day) => {
        const entries = byDay.get(day) ?? [];
        const isToday = day === today;

        return (
          <View key={day} style={styles.dayRow}>
            <View style={[styles.dayLabel, isToday && styles.dayLabelToday]}>
              <AppText
                weight="bold"
                style={[styles.dayLabelText, isToday && styles.dayLabelTextToday]}>
                {WEEKDAY_SHORT[day].toUpperCase()}
              </AppText>
            </View>

            <View style={styles.entries}>
              {entries.length === 0 ? (
                <AppText style={styles.free}>Livre</AppText>
              ) : (
                entries.map(({ subject, meeting }, entryIndex) => {
                  const status = statusFor(faultsOf(subject.id), subject.allowedFaults);
                  return (
                    <Pressable
                      key={`${subject.id}-${meeting.start}-${entryIndex}`}
                      accessibilityRole="button"
                      onPress={() => onSelect(subject)}
                      style={({ pressed }) => [styles.entry, pressed && styles.pressed]}>
                      <View style={[styles.stripe, { backgroundColor: StatusPalette[status] }]} />
                      <View style={styles.entryBody}>
                        <AppText weight="semibold" numberOfLines={1} style={styles.code}>
                          {subject.code}
                        </AppText>
                        <AppText numberOfLines={1} style={styles.time}>
                          {`${meeting.start}–${meeting.end}`}
                          {meeting.location ? ` · ${meeting.location}` : ''}
                        </AppText>
                      </View>
                    </Pressable>
                  );
                })
              )}
            </View>
          </View>
        );
      })}

      {unscheduled.length > 0 ? (
        <View style={styles.unscheduled}>
          <AppText style={styles.free}>Sem horário cadastrado</AppText>
          <View style={styles.entries}>
            {unscheduled.map((subject) => (
              <Pressable
                key={subject.id}
                accessibilityRole="button"
                onPress={() => onSelect(subject)}
                style={({ pressed }) => [styles.entry, pressed && styles.pressed]}>
                <View style={[styles.stripe, { backgroundColor: Palette.muted }]} />
                <View style={styles.entryBody}>
                  <AppText weight="semibold" numberOfLines={1} style={styles.code}>
                    {subject.code}
                  </AppText>
                  <AppText numberOfLines={1} style={styles.time}>
                    {subject.name}
                  </AppText>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    padding: 12,
    borderRadius: 12,
    backgroundColor: Palette.surface,
    ...CardShadow,
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 6,
  },
  dayLabel: {
    width: 36,
    alignItems: 'center',
    paddingVertical: 3,
    borderRadius: Radius.card,
  },
  dayLabelToday: {
    backgroundColor: Palette.brand,
  },
  dayLabelText: {
    fontSize: 10,
    lineHeight: 14,
    color: Palette.textMuted,
  },
  dayLabelTextToday: {
    color: Palette.onBrand,
  },
  entries: {
    flex: 1,
    gap: 6,
  },
  free: {
    fontSize: 11,
    lineHeight: 20,
    color: Palette.muted,
  },
  entry: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 8,
    paddingVertical: 4,
    paddingRight: 6,
    borderRadius: Radius.card,
    backgroundColor: Palette.background,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.7,
  },
  stripe: {
    width: 3,
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
  },
  entryBody: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  code: {
    fontSize: 12,
    color: Palette.text,
  },
  time: {
    fontSize: 10,
    color: Palette.textMuted,
  },
  unscheduled: {
    gap: 6,
    paddingTop: 8,
    marginTop: 6,
  },
});
