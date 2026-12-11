import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Palette, Type } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export type StepIndicatorProps = {
  /** Zero-based index of the current step. */
  current: number;
  labels: string[];
};

/** "Passo 2 de 4 · Dados", over a bar split into one segment per step. */
export function StepIndicator({ current, labels }: StepIndicatorProps) {
  const theme = useTheme();
  return (
    <View style={styles.wrapper} accessibilityRole="progressbar">
      <View style={styles.bar}>
        {labels.map((label, index) => (
          <View key={label} style={[styles.segment, index <= current && { backgroundColor: theme.brand }]} />
        ))}
      </View>
      <AppText style={styles.caption}>
        {`Passo ${current + 1} de ${labels.length} · `}
        <AppText weight="semibold" style={styles.captionStrong}>
          {labels[current]}
        </AppText>
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 6,
  },
  bar: {
    flexDirection: 'row',
    gap: 4,
  },
  segment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: Palette.divider,
  },
  caption: {
    ...Type.labelMedium,
    color: Palette.textMuted,
  },
  captionStrong: {
    ...Type.labelMedium,
    color: Palette.text,
  },
});
