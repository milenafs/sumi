import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { IconSymbol, type IconSymbolName } from '@/components/ui/IconSymbol';
import { Palette, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export type IconButtonProps = {
  icon: IconSymbolName;
  /** Spoken label — the button shows only the icon. */
  label: string;
  onPress: () => void;
  color?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
};

/** A round, quiet icon button that sits inside the card it acts on. */
export function IconButton({
  icon,
  label,
  onPress,
  color,
  size = 18,
  style,
}: IconButtonProps) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={10}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed, style]}>
      <IconSymbol name={icon} size={size} color={color ?? theme.brand} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.chip,
    backgroundColor: Palette.background,
  },
  pressed: {
    opacity: 0.6,
  },
});
