import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { Palette, THEMES, type ThemeId } from '@/constants/theme';

export type ThemePickerProps = {
  value: ThemeId;
  onChange: (id: ThemeId) => void;
};

/** One swatch per app colour in a row that scrolls sideways, the one in use ticked. */
export function ThemePicker({ value, onChange }: ThemePickerProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      accessibilityRole="radiogroup">
      {(Object.keys(THEMES) as ThemeId[]).map((id) => {
        const selected = id === value;
        return (
          <Pressable
            key={id}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={THEMES[id].label}
            onPress={() => onChange(id)}
            style={styles.option}>
            <View style={[styles.swatch, { backgroundColor: THEMES[id].brand }]}>
              {selected ? <IconSymbol name="checkmark" size={20} color={Palette.onBrand} /> : null}
            </View>
            <AppText
              weight={selected ? 'semibold' : 'regular'}
              numberOfLines={1}
              style={styles.label}>
              {THEMES[id].label}
            </AppText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    width: '100%',
  },
  // Fixed width: the labels differ in length, the circles stay evenly spaced.
  option: {
    width: 68,
    alignItems: 'center',
    gap: 4,
  },
  swatch: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  label: {
    fontSize: 11,
    color: Palette.text,
  },
});
