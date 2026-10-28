import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Palette } from '@/constants/theme';

export type ButtonVariant = 'primary' | 'outline' | 'danger';

export type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  style,
}: ButtonProps) {
  const tint = variant === 'danger' ? Palette.danger : Palette.brand;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'primary'
          ? { backgroundColor: Palette.brandDeep }
          : { borderWidth: 2, borderColor: tint, backgroundColor: 'transparent' },
        (pressed || disabled) && styles.dimmed,
        style,
      ]}>
      <AppText
        weight="semibold"
        style={[styles.label, { color: variant === 'primary' ? Palette.onBrand : tint }]}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 60,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  dimmed: {
    opacity: 0.6,
  },
  label: {
    fontSize: 20,
    textAlign: 'center',
  },
});
