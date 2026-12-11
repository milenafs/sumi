import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Palette, Type } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export type ButtonVariant = 'primary' | 'outline' | 'danger';

export type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Material 3 disabled colours: 12% container, 38% label. */
const DISABLED_CONTAINER = 'rgba(30,30,30,0.12)';
const DISABLED_LABEL = 'rgba(30,30,30,0.38)';

/**
 * A Material 3 button: 40 dp tall, pill-shaped, with a 14 sp "Label Large"
 * label. `primary` is the filled button, `outline` the outlined one, and
 * `danger` the filled one in the error colour. The touch target is padded out
 * to the 48 dp Material asks for without making the button itself taller.
 */
export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  style,
}: ButtonProps) {
  const theme = useTheme();
  const tint = variant === 'danger' ? Palette.danger : theme.brand;
  const filled = variant !== 'outline';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={{ top: 4, bottom: 4 }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        filled
          ? {
              backgroundColor: disabled
                ? DISABLED_CONTAINER
                : variant === 'danger'
                  ? Palette.danger
                  : theme.brandDeep,
            }
          : { borderWidth: 1, borderColor: disabled ? DISABLED_CONTAINER : Palette.muted },
        pressed && styles.pressed,
        style,
      ]}>
      <AppText
        weight="medium"
        style={[
          styles.label,
          { color: disabled ? DISABLED_LABEL : filled ? Palette.onBrand : tint },
        ]}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    borderRadius: 20,
  },
  pressed: {
    opacity: 0.85,
  },
  label: {
    ...Type.labelLarge,
    textAlign: 'center',
  },
});
