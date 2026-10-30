import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Palette, Type } from '@/constants/theme';

/** The red "you are here" line of a calendar, with the time in the gutter. */
export function NowLine({ time }: { time: string }) {
  return (
    <View style={styles.row} accessibilityLabel={`Agora são ${time}`}>
      <AppText weight="semibold" style={styles.time}>
        {time}
      </AppText>
      <View style={styles.dot} />
      <View style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 12,
  },
  time: {
    ...Type.labelSmall,
    width: 44,
    textAlign: 'center',
    color: Palette.danger,
  },
  dot: {
    width: 8,
    height: 8,
    marginLeft: 6,
    borderRadius: 4,
    backgroundColor: Palette.danger,
  },
  line: {
    flex: 1,
    height: 2,
    marginLeft: -2,
    backgroundColor: Palette.danger,
  },
});
