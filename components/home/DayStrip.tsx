import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Palette, Type } from '@/constants/theme';
import { WEEKDAY_SHORT } from '@/lib/date';
import type { Weekday } from '@/lib/types';

export type DayStripProps = {
  /** The days to show, starting with today. */
  days: Date[];
  /** Index into `days` of the day being looked at. */
  selected: number;
  /** Weekdays that have at least one class — they get a dot. */
  withClasses: Set<Weekday>;
  onSelect: (index: number) => void;
};

/**
 * The next seven days, as a strip inside the header. It answers "where did my
 * class go?": every day that has a class carries a dot, so a subject that does
 * not meet today is still visibly on the agenda, one tap away.
 */
export function DayStrip({ days, selected, withClasses, onSelect }: DayStripProps) {
  return (
    <View style={styles.strip}>
      {days.map((date, index) => {
        const active = index === selected;
        const weekday = date.getDay() as Weekday;
        const hasClasses = withClasses.has(weekday);

        return (
          <Pressable
            key={date.toISOString()}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${index === 0 ? 'Hoje' : WEEKDAY_SHORT[weekday]}, dia ${date.getDate()}${
              hasClasses ? ', com aulas' : ', sem aulas'
            }`}
            onPress={() => onSelect(index)}
            style={styles.day}>
            <AppText style={[styles.weekday, active && styles.weekdayActive]}>
              {index === 0 ? 'Hoje' : WEEKDAY_SHORT[weekday]}
            </AppText>
            <View style={[styles.number, active && styles.numberActive]}>
              <AppText
                weight="semibold"
                style={[styles.numberLabel, active && styles.numberLabelActive]}>
                {date.getDate()}
              </AppText>
            </View>
            <View style={[styles.dot, hasClasses && (active ? styles.dotActive : styles.dotOn)]} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    marginTop: 14,
  },
  day: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  weekday: {
    ...Type.labelSmall,
    color: Palette.onBrandMuted,
  },
  weekdayActive: {
    color: Palette.onBrand,
  },
  number: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17,
  },
  numberActive: {
    backgroundColor: Palette.onBrand,
  },
  numberLabel: {
    ...Type.titleSmall,
    color: Palette.onBrand,
  },
  numberLabelActive: {
    color: Palette.brandDeep,
  },
  // Always takes up its space, so the strip doesn't jump between days.
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'transparent',
  },
  dotOn: {
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  dotActive: {
    backgroundColor: Palette.onBrand,
  },
});
