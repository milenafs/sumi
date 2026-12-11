import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Palette, Radius, StaticCard, StatusPalette, Type, withAlpha } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { WEEKDAY_SHORT, timeToMinutes, weekdayOf } from '@/lib/date';
import { formatFaults, statusFor } from '@/lib/faults';
import { subjectColor } from '@/lib/subjectColors';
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
  const theme = useTheme();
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
            <View style={[styles.dayLabel, isToday && { backgroundColor: theme.brand }]}>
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
                entries.map(({ subject, meeting }, entryIndex) => (
                  <SubjectEntry
                    key={`${subject.id}-${meeting.start}-${entryIndex}`}
                    subject={subject}
                    faults={faultsOf(subject.id)}
                    detail={`${meeting.start}–${meeting.end}${meeting.location ? ` · ${meeting.location}` : ''}`}
                    onPress={() => onSelect(subject)}
                  />
                ))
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
              <SubjectEntry
                key={subject.id}
                subject={subject}
                faults={faultsOf(subject.id)}
                onPress={() => onSelect(subject)}
              />
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}

/**
 * One class on the timetable. The subject's own colour tints the whole entry,
 * so subjects tell apart at a glance; the pill keeps the fault status, whose
 * colours the palette never uses for subjects.
 */
function SubjectEntry({
  subject,
  faults,
  detail,
  onPress,
}: {
  subject: Subject;
  faults: number;
  /** Time and room; left out for a subject with no schedule. */
  detail?: string;
  onPress: () => void;
}) {
  const color = subjectColor(subject);
  const status = statusFor(faults, subject.allowedFaults);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${subject.code}, ${subject.name}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.entry,
        { backgroundColor: withAlpha(color, 0.14) },
        pressed && styles.pressed,
      ]}>
      <View style={[styles.stripe, { backgroundColor: color }]} />
      <View style={styles.entryBody}>
        <View style={styles.entryText}>
          <AppText weight="semibold" numberOfLines={1} style={styles.code}>
            {subject.code}
          </AppText>
          <AppText numberOfLines={1} style={styles.name}>
            {subject.name}
          </AppText>
          {detail ? (
            <AppText numberOfLines={1} style={styles.time}>
              {detail}
            </AppText>
          ) : null}
        </View>
        <View style={[styles.pill, { backgroundColor: withAlpha(StatusPalette[status], 0.18) }]}>
          <AppText weight="bold" style={[styles.pillLabel, { color: StatusPalette[status] }]}>
            {`${faults} / ${formatFaults(subject.allowedFaults)}`}
          </AppText>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    padding: 12,
    borderRadius: 12,
    backgroundColor: Palette.surface,
    ...StaticCard,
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
    borderRadius: Radius.card,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.7,
  },
  stripe: {
    width: 4,
  },
  entryBody: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingLeft: 10,
    paddingRight: 8,
  },
  entryText: {
    flex: 1,
  },
  code: {
    ...Type.labelLarge,
    color: Palette.text,
  },
  name: {
    ...Type.labelSmall,
    letterSpacing: 0,
    color: Palette.text,
  },
  time: {
    ...Type.labelSmall,
    letterSpacing: 0,
    color: Palette.textMuted,
  },
  pill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: Radius.chip,
  },
  pillLabel: {
    fontSize: 10,
    lineHeight: 14,
  },
  unscheduled: {
    gap: 6,
    paddingTop: 8,
    marginTop: 6,
  },
});
