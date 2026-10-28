import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { CardShadow, Palette } from '@/constants/theme';

export type StatTileProps = {
  label: string;
  value: string | number;
  /** Tint for the number — defaults to the regular text colour. */
  color?: string;
};

/** One number with its caption, sized to share a row with its siblings. */
export function StatTile({ label, value, color = Palette.text }: StatTileProps) {
  return (
    <View style={styles.tile}>
      <AppText weight="bold" style={[styles.value, { color }]}>
        {String(value)}
      </AppText>
      <AppText style={styles.label}>{label}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: Palette.surface,
    ...CardShadow,
  },
  value: {
    fontSize: 22,
    lineHeight: 26,
  },
  label: {
    fontSize: 10,
    textAlign: 'center',
    color: Palette.textMuted,
  },
});
