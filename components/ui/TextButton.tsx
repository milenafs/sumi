import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { IconSymbol, type IconSymbolName } from '@/components/ui/IconSymbol';
import { Palette } from '@/constants/theme';

export type TextButtonTone = 'brand' | 'danger' | 'muted';

export type TextButtonProps = {
  label: string;
  onPress: () => void;
  icon?: IconSymbolName;
  tone?: TextButtonTone;
  style?: StyleProp<ViewStyle>;
};

const TONES: Record<TextButtonTone, string> = {
  brand: Palette.brand,
  danger: Palette.danger,
  muted: Palette.textMuted,
};

/**
 * The app's lightweight action: an icon and a label, no box. Used for the
 * secondary actions that shouldn't compete with a screen's main button —
 * "Adicionar horário", "Adicionar matéria", "Excluir matéria".
 */
export function TextButton({ label, onPress, icon, tone = 'brand', style }: TextButtonProps) {
  const color = TONES[tone];

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [styles.button, pressed && styles.pressed, style]}>
      {icon ? <IconSymbol name={icon} size={16} color={color} /> : null}
      <AppText weight="semibold" style={[styles.label, { color }]}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  pressed: {
    opacity: 0.6,
  },
  label: {
    fontSize: 13,
  },
});
