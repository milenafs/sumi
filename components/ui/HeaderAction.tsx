import { Pressable, StyleSheet } from 'react-native';

import { IconSymbol, type IconSymbolName } from '@/components/ui/IconSymbol';
import { Palette } from '@/constants/theme';

export type HeaderActionProps = {
  icon: IconSymbolName;
  /** Spoken label — the button shows only the icon. */
  label: string;
  onPress: () => void;
};

/** An icon button for the right corner of a screen header, like an Android app bar action. */
export function HeaderAction({ icon, label, onPress }: HeaderActionProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <IconSymbol name={icon} size={24} color={Palette.onBrand} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  pressed: {
    opacity: 0.6,
  },
});
