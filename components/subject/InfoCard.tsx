import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { CardShadow, Palette } from '@/constants/theme';

export function InfoCard({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

/**
 * One label/value pair. Rows are told apart by spacing and weight rather than
 * by rules — a stack of hairlines made the cards look like a table.
 */
export function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <View style={styles.row}>
      <AppText style={styles.label}>{label}</AppText>
      {typeof value === 'string' || typeof value === 'number' ? (
        <AppText weight="medium" style={styles.value}>
          {String(value)}
        </AppText>
      ) : (
        value
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    gap: 4,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: Palette.surface,
    ...CardShadow,
  },
  row: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 5,
  },
  label: {
    fontSize: 12,
    color: Palette.textMuted,
  },
  value: {
    flexShrink: 1,
    fontSize: 12,
    textAlign: 'right',
    color: Palette.text,
  },
});
