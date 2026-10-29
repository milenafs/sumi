import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Palette, Radius } from '@/constants/theme';
import { formatLongDate } from '@/lib/date';

const ghost = require('@/assets/icons/ghost.svg');

export type HomeHeaderProps = {
  name: string;
  totalFaults: number;
  date: Date;
};

export function HomeHeader({ name, totalFaults, date }: HomeHeaderProps) {
  const insets = useSafeAreaInsets();
  // Just the first name — "Olá, Milena!" reads better than the full one.
  const firstName = name.trim().split(' ')[0];
  const greeting = firstName ? `Olá, ${firstName}!` : 'Olá!';

  return (
    <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
      <View style={styles.row}>
        <AppText style={styles.greeting}>{greeting}</AppText>
        <View style={styles.pill}>
          <Image source={ghost} style={styles.ghost} contentFit="contain" />
          <AppText weight="bold" style={styles.pillText}>
            {`${totalFaults} ${totalFaults === 1 ? 'falta' : 'faltas'}`}
          </AppText>
        </View>
      </View>
      <AppText style={styles.date}>{formatLongDate(date)}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    width: '100%',
    padding: 20,
    backgroundColor: Palette.brand,
    borderBottomLeftRadius: Radius.header,
    borderBottomRightRadius: Radius.header,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  greeting: {
    fontSize: 16,
    color: Palette.onBrandMuted,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: Radius.chip,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  ghost: {
    width: 12,
    height: 12,
  },
  pillText: {
    fontSize: 10,
    lineHeight: 16,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: Palette.onBrandMuted,
  },
  date: {
    fontSize: 24,
    color: Palette.onBrand,
  },
});
