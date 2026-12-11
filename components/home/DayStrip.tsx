import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { AppText } from '@/components/ui/AppText';
import { Palette, Type } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { WEEKDAY_SHORT } from '@/lib/date';
import type { Weekday } from '@/lib/types';

const DOT = 6;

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
  const theme = useTheme();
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
            <AppText
              weight={index === 0 ? 'bold' : 'regular'}
              style={[styles.weekday, (active || index === 0) && styles.weekdayActive]}>
              {index === 0 ? 'Hoje' : WEEKDAY_SHORT[weekday]}
            </AppText>
            <View
              style={[
                styles.number,
                // Today keeps a ring even when another day is selected.
                index === 0 && !active && styles.numberToday,
                active && styles.numberActive,
              ]}>
              <AppText
                weight="semibold"
                style={[styles.numberLabel, active && { color: theme.brandDeep }]}>
                {date.getDate()}
              </AppText>
            </View>
            {/* A drawn circle: a 5dp View with a radius came out square on some phones. */}
            <View style={styles.dot}>
              {hasClasses ? (
                <Svg width={DOT} height={DOT} viewBox={`0 0 ${DOT} ${DOT}`}>
                  <Circle
                    cx={DOT / 2}
                    cy={DOT / 2}
                    r={DOT / 2}
                    fill={active ? Palette.onBrand : 'rgba(255,255,255,0.7)'}
                  />
                </Svg>
              ) : null}
            </View>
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
    // Always has a background, so toggling it only changes the colour. Adding
    // one later can leave the corners square on Android.
    backgroundColor: 'transparent',
    overflow: 'hidden',
    // Always there (transparent), so the ring on today doesn't shift the number.
    borderWidth: 2,
    borderColor: 'transparent',
  },
  numberToday: {
    borderColor: Palette.onBrand,
  },
  numberActive: {
    backgroundColor: Palette.onBrand,
  },
  numberLabel: {
    ...Type.titleSmall,
    color: Palette.onBrand,
  },
  // Always takes up its space, so the strip doesn't jump between days.
  dot: {
    width: DOT,
    height: DOT,
  },
});
