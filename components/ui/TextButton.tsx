import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { IconSymbol, type IconSymbolName } from '@/components/ui/IconSymbol';
import { Palette, Type } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export type TextButtonTone = 'brand' | 'danger' | 'muted';

export type TextButtonProps = {
  label: string;
  onPress: () => void;
  icon?: IconSymbolName;
  tone?: TextButtonTone;
  /** Smaller text, icon and padding, for rows with several buttons side by side. */
  compact?: boolean;
  /** Show only the icon; the label is still what a screen reader says. */
  hideLabel?: boolean;
  style?: StyleProp<ViewStyle>;
};

const TONES: Record<Exclude<TextButtonTone, 'brand'>, string> = {
  danger: Palette.danger,
  muted: Palette.textMuted,
};

/**
 * The app's lightweight action: an icon and a label, no box. Used for the
 * secondary actions that shouldn't compete with a screen's main button —
 * "Adicionar horário", "Adicionar matéria", "Excluir matéria".
 */
export function TextButton({
  label,
  onPress,
  icon,
  tone = 'brand',
  compact = false,
  hideLabel = false,
  style,
}: TextButtonProps) {
  const theme = useTheme();
  const color = tone === 'brand' ? theme.brand : TONES[tone];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
      style={({ pressed }) => [
        styles.button,
        compact && styles.buttonCompact,
        pressed && styles.pressed,
        style,
      ]}>
      {icon ? (
        <IconSymbol name={icon} size={hideLabel ? 24 : compact ? 16 : 18} color={color} />
      ) : null}
      {hideLabel ? null : (
        <AppText weight="medium" style={[styles.label, compact && styles.labelCompact, { color }]}>
          {label}
        </AppText>
      )}
    </Pressable>
  );
}

// Material 3 text button: 40 dp tall, 12 dp of padding, an 18 dp icon and a
// 14 sp "Label Large" label.
const styles = StyleSheet.create({
  button: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  buttonCompact: {
    gap: 4,
    paddingHorizontal: 6,
  },
  pressed: {
    opacity: 0.6,
  },
  label: {
    ...Type.labelLarge,
  },
  labelCompact: {
    ...Type.labelMedium,
  },
});
