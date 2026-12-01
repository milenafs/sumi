import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { CardShadow, Palette, Radius } from '@/constants/theme';
import { shiftTerm, termLabel } from '@/lib/semester';

type Props = {
  /** "2026/2". */
  value: string;
  onChange: (term: string) => void;
};

/**
 * Which semester a subject belongs to, with an arrow each way. It is filled in
 * on its own; the student steps it for a subject from another semester, such
 * as one planned for the next.
 */
export function SemesterField({ value, onChange }: Props) {
  return (
    <View style={styles.box}>
      <View style={styles.text}>
        <AppText style={styles.label}>Semestre</AppText>
        <AppText style={styles.value}>{termLabel(value)}</AppText>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Semestre anterior"
        hitSlop={8}
        onPress={() => onChange(shiftTerm(value, -1))}
        style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}>
        <IconSymbol name="chevron.right" size={20} color={Palette.muted} style={styles.back} />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Próximo semestre"
        hitSlop={8}
        onPress={() => onChange(shiftTerm(value, 1))}
        style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}>
        <IconSymbol name="chevron.right" size={20} color={Palette.muted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  // Looks like the text fields around it.
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Radius.chip,
    backgroundColor: Palette.surface,
    ...CardShadow,
  },
  text: {
    flex: 1,
  },
  label: {
    fontSize: 10,
    color: Palette.textMuted,
  },
  value: {
    fontSize: 15,
    paddingVertical: 4,
    color: Palette.text,
  },
  arrow: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  back: {
    transform: [{ rotate: '180deg' }],
  },
  pressed: {
    opacity: 0.5,
  },
});
