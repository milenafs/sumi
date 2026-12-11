import { Image, type ImageSource } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Palette, withAlpha } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export type ChipProps = {
  label: string;
  icon: ImageSource;
  /** Icon and text colour; the background is a soft tint of it. */
  color?: string;
  /** Solid background instead of the tint — used by missed classes. */
  filled?: string;
};

export function Chip({ label, icon, color, filled }: ChipProps) {
  const theme = useTheme();
  const tint = color ?? theme.brand;
  return (
    <View style={[styles.chip, { backgroundColor: filled ?? withAlpha(tint, 0.12) }]}>
      <Image source={icon} style={styles.icon} contentFit="contain" tintColor={filled ? undefined : tint} />
      <AppText
        weight="bold"
        numberOfLines={1}
        style={[styles.label, { color: filled ? Palette.onBrand : tint }]}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    // Shrinks with the row, so a long room name is cut short instead of
    // running under the badge beside it.
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  icon: {
    width: 11,
    height: 11,
  },
  label: {
    flexShrink: 1,
    fontSize: 10,
    lineHeight: 13,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
});
