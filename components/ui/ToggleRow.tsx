import { StyleSheet, Switch, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Palette, withAlpha } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export type ToggleRowProps = {
  label: string;
  description?: string;
  value: boolean;
  disabled?: boolean;
  onValueChange: (value: boolean) => void;
};

export function ToggleRow({
  label,
  description,
  value,
  disabled = false,
  onValueChange,
}: ToggleRowProps) {
  const theme = useTheme();
  return (
    <View style={[styles.row, disabled && styles.disabled]}>
      <View style={styles.text}>
        <AppText weight="medium" style={styles.label}>
          {label}
        </AppText>
        {description ? <AppText style={styles.description}>{description}</AppText> : null}
      </View>
      <Switch
        value={value}
        disabled={disabled}
        onValueChange={onValueChange}
        trackColor={{ false: Palette.divider, true: withAlpha(theme.brand, 0.5) }}
        thumbColor={value ? theme.brand : Palette.surface}
        ios_backgroundColor={Palette.divider}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
    paddingVertical: 6,
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  label: {
    fontSize: 13,
    color: Palette.text,
  },
  description: {
    fontSize: 11,
    lineHeight: 15,
    color: Palette.textMuted,
  },
});
