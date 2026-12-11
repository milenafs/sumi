import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Palette, Radius, Type } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { WEEKDAY_NAMES, formatDayMonth, formatLongDate, toISODate } from '@/lib/date';

export type HomeHeaderProps = {
  /** The day the agenda is showing. */
  date: Date;
  isToday: boolean;
  /** The strip of days, drawn inside the header. */
  children?: React.ReactNode;
};

export function HomeHeader({ date, isToday, children }: HomeHeaderProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: insets.top + 16, backgroundColor: theme.brand }]}>
      <View style={styles.titleRow}>
        <AppText weight="semibold" style={styles.title}>
          {isToday ? 'Hoje' : WEEKDAY_NAMES[date.getDay()]}
        </AppText>
        {/* The title already says the weekday for any day but today. */}
        <AppText style={styles.date}>
          {isToday ? formatLongDate(date) : formatDayMonth(toISODate(date))}
        </AppText>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    width: '100%',
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomLeftRadius: Radius.header,
    borderBottomRightRadius: Radius.header,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
  },
  title: {
    ...Type.headlineSmall,
    color: Palette.onBrand,
  },
  date: {
    ...Type.bodyMedium,
    color: Palette.onBrandMuted,
  },
});
